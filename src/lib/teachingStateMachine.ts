// 教学状态机
// 管理 diagnose → explain → demo → practice → feedback → recap 的状态流转

import { promises as fs } from 'fs';
import path from 'path';

// 教学阶段类型
export type TeachingStep =
  | 'diagnose'   // 诊断：了解用户现状
  | 'explain'    // 讲解：传递核心概念
  | 'demo'       // 示范：展示好坏对比
  | 'practice'   // 实操：用户练习
  | 'feedback'   // 点评：评估并反馈
  | 'recap';     // 总结：外卖卡片

// 技能内容接口
export interface SkillContent {
  skill_id: string;
  domain: string;
  level: number;
  title: string;
  meta: {
    what_user_learns: string;
    NOT_what_it_teaches: string;
    time_estimate: string;
    prerequisite_skills: string[];
  };
  diagnose: {
    opening_question: string;
    follow_up_if_no_example: string;
    assessment_criteria: string[];
  };
  explain: {
    key_idea: string;
    teaching_points: string[];
    max_explain_time: string;
  };
  demo: {
    bad_prompt: string;
    good_prompt: string;
    comparison_note: string;
  };
  practice: {
    instruction: string;
    what_user_does: string;
    what_coach_does: string;
    success_criteria: string[];
  };
  feedback_rubric: {
    dimensions: Array<{
      name: string;
      check: string;
      weight: number;
    }>;
    mastery_threshold: string;
    common_mistakes: string[];
  };
  retry: {
    instruction: string;
    max_retries: number;
  };
  recap: {
    summary_template: string;
    takeaway_card: string;
    next_skill_suggestion: string;
  };
  spaced_review: {
    review_after_days: number[];
    review_task: string;
  };
}

// 教学上下文
export interface TeachingContext {
  skillId: string;
  currentStep: TeachingStep;
  retryCount: number;
  attemptCount: number;
  userPrompt?: string;
  feedbackHistory: Array<{
    dimensions: Array<{ name: string; passed: boolean; feedback: string }>;
    overallPassed: boolean;
  }>;
  startedAt: Date;
  lastActivityAt: Date;
  // AI execution outputs
  lastBadOutput?: string;
  lastGoodOutput?: string;
  userPromptOutput?: string;
  previousPromptOutput?: string; // For retry comparison
}

// 状态转换规则
const STEP_TRANSITIONS: Record<TeachingStep, TeachingStep> = {
  diagnose: 'explain',
  explain: 'demo',
  demo: 'practice',
  practice: 'feedback',
  feedback: 'recap', // 可能会被覆盖为 practice（重试）
  recap: 'recap',    // 终态
};

// 技能内容缓存
const skillContentCache = new Map<string, SkillContent>();

// 加载技能内容
export async function loadSkillContent(skillId: string): Promise<SkillContent | null> {
  // 检查缓存
  if (skillContentCache.has(skillId)) {
    return skillContentCache.get(skillId)!;
  }

  try {
    // 根据技能ID确定文件路径
    const domainMap: Record<string, string> = {
      pb: 'prompting_basics',
      ww: 'work_writing',
      la: 'learning',
      ds: 'data_analysis',
      pp: 'ppt_making',
      ac: 'automation',
    };

    const prefix = skillId.split('_')[0];
    const domain = domainMap[prefix] || 'prompting_basics';

    const filePath = path.join(
      process.cwd(),
      'content',
      'domains',
      domain,
      'skills',
      `${skillId}.json`
    );

    const content = await fs.readFile(filePath, 'utf-8');
    const skillContent = JSON.parse(content) as SkillContent;

    // 缓存
    skillContentCache.set(skillId, skillContent);

    return skillContent;
  } catch (error) {
    console.error(`Failed to load skill content for ${skillId}:`, error);
    return null;
  }
}

// 教学状态机类
export class TeachingStateMachine {
  private contexts = new Map<string, TeachingContext>();

  // 获取或创建教学上下文
  getContext(sessionId: string, skillId: string): TeachingContext {
    const key = `${sessionId}-${skillId}`;

    if (!this.contexts.has(key)) {
      this.contexts.set(key, {
        skillId,
        currentStep: 'diagnose',
        retryCount: 0,
        attemptCount: 0,
        feedbackHistory: [],
        startedAt: new Date(),
        lastActivityAt: new Date(),
      });
    }

    const context = this.contexts.get(key)!;
    context.lastActivityAt = new Date();
    return context;
  }

  // 更新上下文
  updateContext(sessionId: string, context: TeachingContext): void {
    const key = `${sessionId}-${context.skillId}`;
    context.lastActivityAt = new Date();
    this.contexts.set(key, context);
  }

  // 推进到下一阶段
  advanceStep(sessionId: string, skillId: string): TeachingStep {
    const context = this.getContext(sessionId, skillId);
    const nextStep = STEP_TRANSITIONS[context.currentStep];

    if (nextStep !== context.currentStep) {
      context.currentStep = nextStep;
      context.lastActivityAt = new Date();
      this.updateContext(sessionId, context);
    }

    return nextStep;
  }

  // 处理重试
  handleRetry(sessionId: string, skillId: string, maxRetries: number): {
    canRetry: boolean;
    step: TeachingStep;
  } {
    const context = this.getContext(sessionId, skillId);

    if (context.retryCount >= maxRetries) {
      // 达到重试上限，进入总结
      context.currentStep = 'recap';
      this.updateContext(sessionId, context);
      return { canRetry: false, step: 'recap' };
    }

    // 可以重试，返回练习阶段
    context.retryCount++;
    context.currentStep = 'practice';
    this.updateContext(sessionId, context);
    return { canRetry: true, step: 'practice' };
  }

  // 记录反馈
  recordFeedback(
    sessionId: string,
    skillId: string,
    dimensions: Array<{ name: string; passed: boolean; feedback: string }>,
    threshold: string
  ): { passed: boolean; shouldRetry: boolean } {
    const context = this.getContext(sessionId, skillId);

    // 计算通过数量
    const passedCount = dimensions.filter((d) => d.passed).length;

    // 解析阈值（如 "3项中满足2项"）
    const thresholdMatch = threshold.match(/(\d+)项中满足(\d+)项/);
    let required = 2;
    if (thresholdMatch) {
      required = parseInt(thresholdMatch[2]);
    }

    const passed = passedCount >= required;

    // 记录反馈历史
    context.feedbackHistory.push({
      dimensions,
      overallPassed: passed,
    });
    context.attemptCount++;

    this.updateContext(sessionId, context);

    return {
      passed,
      shouldRetry: !passed && context.retryCount < 2,
    };
  }

  // 保存用户提示词
  saveUserPrompt(sessionId: string, skillId: string, prompt: string): void {
    const context = this.getContext(sessionId, skillId);
    context.userPrompt = prompt;
    this.updateContext(sessionId, context);
  }

  // 保存AI执行输出（用于demo步骤）
  saveDemoOutputs(sessionId: string, skillId: string, badOutput: string, goodOutput: string): void {
    const context = this.getContext(sessionId, skillId);
    context.lastBadOutput = badOutput;
    context.lastGoodOutput = goodOutput;
    this.updateContext(sessionId, context);
  }

  // 保存用户提示词执行输出（用于practice步骤）
  saveUserPromptOutput(sessionId: string, skillId: string, output: string): void {
    const context = this.getContext(sessionId, skillId);
    // 保存之前的输出用于重试比较
    if (context.userPromptOutput) {
      context.previousPromptOutput = context.userPromptOutput;
    }
    context.userPromptOutput = output;
    this.updateContext(sessionId, context);
  }

  // 获取AI执行输出
  getDemoOutputs(sessionId: string, skillId: string): { badOutput: string; goodOutput: string } | null {
    const context = this.getContext(sessionId, skillId);
    if (context.lastBadOutput && context.lastGoodOutput) {
      return {
        badOutput: context.lastBadOutput,
        goodOutput: context.lastGoodOutput,
      };
    }
    return null;
  }

  // 获取用户提示词输出
  getUserPromptOutput(sessionId: string, skillId: string): { current: string; previous?: string } | null {
    const context = this.getContext(sessionId, skillId);
    if (context.userPromptOutput) {
      return {
        current: context.userPromptOutput,
        previous: context.previousPromptOutput,
      };
    }
    return null;
  }

  // 清除上下文（技能完成或取消）
  clearContext(sessionId: string, skillId: string): void {
    const key = `${sessionId}-${skillId}`;
    this.contexts.delete(key);
  }

  // 获取状态摘要
  getStatusSummary(sessionId: string, skillId: string): {
    step: TeachingStep;
    progress: number;
    retryCount: number;
    attemptCount: number;
  } {
    const context = this.getContext(sessionId, skillId);

    // 计算进度百分比
    const stepOrder: TeachingStep[] = [
      'diagnose',
      'explain',
      'demo',
      'practice',
      'feedback',
      'recap',
    ];
    const stepIndex = stepOrder.indexOf(context.currentStep);
    const progress = Math.round(((stepIndex + 1) / stepOrder.length) * 100);

    return {
      step: context.currentStep,
      progress,
      retryCount: context.retryCount,
      attemptCount: context.attemptCount,
    };
  }
}

// 单例实例
let stateMachineInstance: TeachingStateMachine | null = null;

export function getTeachingStateMachine(): TeachingStateMachine {
  if (!stateMachineInstance) {
    stateMachineInstance = new TeachingStateMachine();
  }
  return stateMachineInstance;
}

// 步骤中文名称映射
export const STEP_NAMES: Record<TeachingStep, string> = {
  diagnose: '诊断',
  explain: '讲解',
  demo: '示范',
  practice: '实操',
  feedback: '点评',
  recap: '总结',
};

// 步骤描述映射
export const STEP_DESCRIPTIONS: Record<TeachingStep, string> = {
  diagnose: '了解你的现状',
  explain: '学习核心概念',
  demo: '看好坏对比',
  practice: '动手练习',
  feedback: '获得点评',
  recap: '带走要点',
};

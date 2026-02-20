import { NextRequest, NextResponse } from 'next/server';
import { minimaxChatCompletion } from '@/lib/ai/minimax';
import { buildTeacherPrompt, SYSTEM_PROMPTS, buildOrchestratorPrompt } from '@/lib/ai/systemPrompts';
import {
  getTeachingStateMachine,
  loadSkillContent,
  TeachingStep,
  SkillContent,
} from '@/lib/teachingStateMachine';
import { UserProfile } from '@/types';

// Types
interface ChatRequest {
  message: string;
  teacher_id: string;
  skill_id?: string;
  conversation_history?: Array<{ role: string; content: string }>;
  teaching_step?: string;
  session_id?: string;
  user_profile?: UserProfile;
}

interface ActionResponse {
  action: 'ASK_CLARIFY' | 'ROUTE_TEACHER';
  selected_teacher_id?: string;
  selected_skill_id?: string;
  reasoning?: string;
}

// 解析AI响应中的动作标记
function parseActionFromContent(content: string): ActionResponse | undefined {
  // 尝试多种格式
  const patterns = [
    /```action\s*\n?(\{[\s\S]*?\})\n?```/,
    /\{[^{}]*"action"\s*:\s*"(ROUTE_TEACHER|ASK_CLARIFY)"[^{}]*\}/,
  ];

  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) {
      try {
        let jsonStr = match[1] || match[0];
        // 清理可能的markdown残留
        jsonStr = jsonStr.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
        const action = JSON.parse(jsonStr);

        // 标准化字段名
        if (action.action === 'ROUTE_TEACHER') {
          return {
            action: 'ROUTE_TEACHER',
            selected_teacher_id: action.selected_teacher_id || action.teacher || 'prompting_coach',
            selected_skill_id: action.selected_skill_id || action.skill || 'pb_01',
            reasoning: action.reasoning,
          };
        }

        return action as ActionResponse;
      } catch (e) {
        console.warn('Failed to parse action:', e);
      }
    }
  }

  return undefined;
}

interface ChatResponse {
  content: string;
  teacher_id: string;
  skill_id?: string;
  action?: ActionResponse;
  metadata?: {
    step?: TeachingStep;
    progress?: number;
    attemptCount?: number;
    retryCount?: number;
  };
  skill_unlock?: {
    skill_id: string;
    status: string;
    xp_earned: number;
  };
  _provider: string;
}

// 生成会话ID（简化版，实际应该从认证获取）
function getSessionId(teacherId: string, skillId?: string): string {
  return `session-${teacherId}-${skillId || 'general'}`;
}

// 解析AI响应中的结构化数据
function parseAIResponse(content: string): {
  cleanContent: string;
  step?: TeachingStep;
  action?: ActionResponse;
  skillUnlock?: { skill_id: string; xp: number };
} {
  let cleanContent = content;
  let step: TeachingStep | undefined;
  let skillUnlock: { skill_id: string; xp: number } | undefined;

  // 解析 step 标记
  const stepMatch = cleanContent.match(/```step\s*\n?(\{[\s\S]*?\})\n?```/);
  if (stepMatch) {
    try {
      const stepData = JSON.parse(stepMatch[1]);
      step = stepData.step as TeachingStep;
      cleanContent = cleanContent.replace(/```step\s*\n?[\s\S]*?\n?```/g, '').trim();
    } catch (e) {
      // 解析失败，忽略
    }
  }

  // 使用新的动作解析函数
  const action = parseActionFromContent(cleanContent);
  if (action) {
    cleanContent = cleanContent.replace(/```action\s*\n?[\s\S]*?\n?```/g, '').trim();
    // 也移除可能的裸JSON动作
    cleanContent = cleanContent.replace(/\{[^{}]*"action"\s*:\s*"[^"]+\"[^{}]*\}/g, '').trim();
  }

  // 解析 unlock 标记
  const unlockMatch = cleanContent.match(/```unlock\s*\n?(\{[\s\S]*?\})\n?```/);
  if (unlockMatch) {
    try {
      skillUnlock = JSON.parse(unlockMatch[1]);
      cleanContent = cleanContent.replace(/```unlock\s*\n?[\s\S]*?\n?```/g, '').trim();
    } catch (e) {
      // 解析失败，忽略
    }
  }

  return { cleanContent, step, action, skillUnlock };
}

// 主处理函数
export async function POST(request: NextRequest): Promise<NextResponse<ChatResponse>> {
  try {
    const body: ChatRequest = await request.json();
    const {
      message,
      teacher_id,
      skill_id,
      conversation_history,
      teaching_step,
      session_id,
      user_profile,
    } = body;

    const sessionId = session_id || getSessionId(teacher_id, skill_id);
    const apiKey = process.env.MINIMAX_API_KEY;
    const stateMachine = getTeachingStateMachine();

    // Orchestrator 路径 - 使用新的教学委员Prompt
    if (teacher_id === 'orchestrator') {
      // 动态导入避免循环依赖
      const { ORCHESTRATOR_PROMPT, parseOrchestratorResponse } = await import('@/lib/ai/orchestratorPrompt');

      // 计算对话轮次
      const historyLength = conversation_history?.length || 0;
      const turnCount = Math.floor(historyLength / 2) + 1;

      // 限制历史长度 - 只保留最近6轮对话（12条消息），避免超出token限制
      const maxHistoryMessages = 12;
      const recentHistory = conversation_history?.slice(-maxHistoryMessages) || [];

      // 构建消息列表
      const messages = [
        ...recentHistory.map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        { role: 'user' as const, content: message },
      ];

      if (apiKey) {
        try {
          // 添加当前轮次到system prompt
          const systemPrompt = turnCount === 1
            ? ORCHESTRATOR_PROMPT
            : ORCHESTRATOR_PROMPT.replace(
                '现在开始与用户对话。这是第1轮，请说第一句话（不要问"你想学什么"）。',
                `继续对话。这是第${turnCount}轮。`
              );

          const response = await minimaxChatCompletion(systemPrompt, messages, {
            apiKey,
            model: process.env.MINIMAX_MODEL || 'MiniMax-M2.5',
          });

          // 解析响应
          const { userMessage, systemData, fallbackHandoff } = parseOrchestratorResponse(response.content);

          // 如果返回空内容，说明可能是历史太长，尝试简化
          if (!userMessage || userMessage.trim() === '') {
            return NextResponse.json({
              content: '我们换个话题吧。你最近有没有特别想用AI帮忙解决的问题？',
              teacher_id,
              action: { action: 'ASK_CLARIFY' as const },
              metadata: { turn: turnCount, error: 'history_too_long' } as ChatResponse['metadata'],
              _provider: 'minimax',
            });
          }

          // 映射老师代号到skill_id
          const skillIdMap: Record<string, string> = {
            prompting_coach: 'pb_01',
            work_writing_coach: 'ww_01',
            learning_coach: 'la_01',
            data_coach: 'ds_01',
            ppt_coach: 'pp_01',
            automation_coach: 'ac_01',
          };

          // 判断是否需要移交
          let action: ActionResponse = { action: 'ASK_CLARIFY' };

          // 新增：检测用户明确的学习请求关键词
          const handoffKeywords = [
            '找人教', '让老师来', '开始学习', '开始教',
            '可以开始了吗', '来吧', '开始吧', '教我',
            '学', '开始', '好的', 'ok', 'OK'
          ];
          const lowerMessage = message.toLowerCase();
          const hasHandoffIntent = handoffKeywords.some(kw => lowerMessage.includes(kw));

          // 优先使用标准JSON解析结果
          if (systemData?.ready_to_handoff && systemData.recommended_teacher) {
            action = {
              action: 'ROUTE_TEACHER' as const,
              selected_teacher_id: systemData.recommended_teacher,
              selected_skill_id: skillIdMap[systemData.recommended_teacher] || 'pb_01',
              reasoning: systemData.handoff_brief,
            };
          }
          // 回退：使用文本解析的移交结果
          else if (fallbackHandoff) {
            action = {
              action: 'ROUTE_TEACHER' as const,
              selected_teacher_id: fallbackHandoff.teacher,
              selected_skill_id: skillIdMap[fallbackHandoff.teacher] || 'pb_01',
              reasoning: fallbackHandoff.reason,
            };
            console.log('[Orchestrator] 使用文本回退解析触发移交:', fallbackHandoff);
          }
          // 兜底：用户明确表达学习意愿，直接移交
          else if (hasHandoffIntent && turnCount >= 1) {
            // 根据上下文推断学习领域
            let inferredTeacher = 'prompting_coach';
            let inferredSkill = 'pb_01';

            // 从历史消息中查找学习目标
            const allMessages = [...(conversation_history || []), { role: 'user', content: message }];
            const fullText = allMessages.map(m => m.content).join('').toLowerCase();

            if (fullText.includes('ppt') || fullText.includes('演示') || fullText.includes('课件')) {
              inferredTeacher = 'ppt_coach';
              inferredSkill = 'pp_01';
            } else if (fullText.includes('写') || fullText.includes('邮件') || fullText.includes('文档')) {
              inferredTeacher = 'work_writing_coach';
              inferredSkill = 'ww_01';
            } else if (fullText.includes('数据') || fullText.includes('分析') || fullText.includes('图表')) {
              inferredTeacher = 'data_coach';
              inferredSkill = 'ds_01';
            } else if (fullText.includes('学习') || fullText.includes('成长')) {
              inferredTeacher = 'learning_coach';
              inferredSkill = 'la_01';
            } else if (fullText.includes('自动') || fullText.includes('效率')) {
              inferredTeacher = 'automation_coach';
              inferredSkill = 'ac_01';
            }

            action = {
              action: 'ROUTE_TEACHER' as const,
              selected_teacher_id: inferredTeacher,
              selected_skill_id: inferredSkill,
              reasoning: '用户明确表达学习意愿',
            };
            console.log('[Orchestrator] 关键词检测触发移交:', inferredTeacher);
          }

          return NextResponse.json({
            content: userMessage,
            teacher_id,
            action,
            metadata: {
              turn: systemData?.turn || turnCount,
              profile: systemData?.profile,
            } as ChatResponse['metadata'],
            _provider: 'minimax',
          });
        } catch (error) {
          console.error('MiniMax API error:', error);
        }
      }

      // Fallback for orchestrator
      return NextResponse.json({
        content: generateOrchestratorFallback(message, conversation_history, user_profile),
        teacher_id,
        action: { action: 'ASK_CLARIFY' },
        _provider: 'fallback',
      });
    }

    // Teacher 路径（需要技能ID）
    if (!skill_id) {
      return NextResponse.json({
        content: '请先选择一个技能开始学习。',
        teacher_id,
        _provider: 'system',
      });
    }

    // 加载技能内容
    const skillContent = await loadSkillContent(skill_id);
    if (!skillContent) {
      return NextResponse.json({
        content: '技能内容加载失败，请稍后重试。',
        teacher_id,
        _provider: 'system',
      });
    }

    // 获取或创建教学上下文
    const context = stateMachine.getContext(sessionId, skill_id);

    // 构建系统提示词（包含技能内容和当前状态）
    const skillContentStr = JSON.stringify(skillContent, null, 2);
    const systemPrompt = buildTeacherPrompt(
      teacher_id,
      skillContentStr,
      context.currentStep,
      context.retryCount
    );

    // 构建消息
    const messages = [
      ...(conversation_history || []).map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user' as const, content: message },
    ];

    // 调试日志
    console.log('[Chat] conversation_history length:', conversation_history?.length || 0);
    console.log('[Chat] messages length:', messages.length);
    console.log('[Chat] currentStep:', context.currentStep);

    // 调用GLM API
    if (apiKey) {
      try {
        const response = await minimaxChatCompletion(systemPrompt, messages, {
          apiKey,
          model: process.env.MINIMAX_MODEL || 'MiniMax-M2.5',
        });

        const { cleanContent, step, action, skillUnlock } = parseAIResponse(response.content);

        // 更新状态机
        if (step && step !== context.currentStep) {
          context.currentStep = step;
          stateMachine.updateContext(sessionId, context);
        }

        // 获取状态摘要
        const statusSummary = stateMachine.getStatusSummary(sessionId, skill_id);

        // 构建响应
        const chatResponse: ChatResponse = {
          content: cleanContent,
          teacher_id,
          skill_id,
          metadata: {
            step: context.currentStep,
            progress: statusSummary.progress,
            attemptCount: statusSummary.attemptCount,
            retryCount: statusSummary.retryCount,
          },
          _provider: 'minimax',
        };

        // 如果有技能解锁
        if (skillUnlock) {
          chatResponse.skill_unlock = {
            skill_id: skillUnlock.skill_id,
            status: 'mastered',
            xp_earned: skillUnlock.xp,
          };
          // 清除教学上下文
          stateMachine.clearContext(sessionId, skill_id);
        }

        if (action) {
          chatResponse.action = action;
        }

        return NextResponse.json(chatResponse);
      } catch (error) {
        console.error('MiniMax API error:', error);
      }
    }

    // Fallback for teacher
    const fallbackResponse = generateTeacherFallback(
      message,
      teacher_id,
      skill_id,
      skillContent,
      context
    );

    // 更新状态
    if (fallbackResponse.metadata?.step) {
      context.currentStep = fallbackResponse.metadata.step;
      stateMachine.updateContext(sessionId, context);
    }

    return NextResponse.json(fallbackResponse);
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { content: '抱歉，出现了一些问题。请稍后重试。', teacher_id: 'system', _provider: 'error' },
      { status: 500 }
    );
  }
}

// Orchestrator fallback
function generateOrchestratorFallback(
  message: string,
  conversationHistory?: Array<{ role: string; content: string }>,
  userProfile?: UserProfile
): string {
  const isFirstMessage = !conversationHistory || conversationHistory.length <= 1;
  const lowerMessage = message.toLowerCase();

  // Personalize based on user profile if available
  const displayName = userProfile?.display_name || '';
  const painPoints = userProfile?.profile?.pain_points || [];
  const experienceLevel = userProfile?.profile?.ai_experience || 'beginner';

  if (isFirstMessage) {
    let greeting = '嗨！欢迎来到AI驾驭力学习平台！';
    if (displayName && displayName !== '学习者') {
      greeting = `嗨，${displayName}！欢迎来到AI驾驭力学习平台！`;
    }

    return `${greeting}

在你开始学习之前，我想先了解一下你：

你平时工作或生活中，有什么任务是特别耗时的？或者有什么事情让你觉得用AI可以帮你做得更好？`;
  }

  // Use pain points from profile if available
  if (painPoints.length > 0) {
    const mainPainPoint = painPoints[0];
    const recommendedSkill = getRecommendedSkillForPainPointFallback(mainPainPoint, experienceLevel);
    return `我注意到你之前提到「${mainPainPoint}」。

基于这个情况，我推荐你先学习「${recommendedSkill}」这个技能。它会直接帮你解决这个痛点！

接下来由**提示词教练小P**来带你，准备好了吗？`;
  }

  if (lowerMessage.includes('邮件') || lowerMessage.includes('email') || lowerMessage.includes('写作')) {
    return `听起来你经常需要处理写作相关的任务！

我推荐你先学习「提示词四要素」这个技能。学完之后，你用AI写东西的效率至少能提升一倍！

接下来由**提示词教练小P**来带你，他特别擅长用对比的方式来教学。

准备好了吗？`;
  }

  if (lowerMessage.includes('不知道') || lowerMessage.includes('没想好') || lowerMessage.includes('随便')) {
    return `没问题！我推荐你从最基础的开始学起。

「建立AI思维模型」是我们的入门技能，只需要5分钟。

接下来由**提示词教练小P**来带你。准备好了吗？`;
  }

  // Customize based on experience level
  if (experienceLevel === 'advanced') {
    return `好的，我了解了！基于你已有的AI使用经验，我建议你学习「角色设定与背景」来进一步提升效果。

接下来由**提示词教练小P**来带你。准备好了吗？`;
  }

  return `好的，我了解了！根据你的情况，我建议你从「建立AI思维模型」开始学习。

接下来由**提示词教练小P**来带你。准备好了吗？`;
}

// Helper function to get recommended skill name based on pain point
function getRecommendedSkillForPainPointFallback(painPoint: string, _experienceLevel: string): string {
  const painPointSkillMap: Record<string, string> = {
    '写作效率低': '提示词四要素',
    '邮件写不好': '提示词四要素',
    '文档整理难': '提示词四要素',
    'AI回答不满意': '角色设定与背景',
    '不知道怎么提问': '建立AI思维模型',
    '学习效率低': 'AI辅助学习基础',
    '数据分析复杂': '数据解读入门',
    'PPT制作耗时': 'PPT大纲生成',
    '重复性工作多': '自动化思维',
  };

  return painPointSkillMap[painPoint] || '建立AI思维模型';
}

// Teacher fallback
function generateTeacherFallback(
  message: string,
  teacherId: string,
  skillId: string,
  skillContent: SkillContent,
  context: { currentStep: TeachingStep; retryCount: number }
): ChatResponse {
  const step = context.currentStep;

  switch (step) {
    case 'diagnose':
      return {
        content: skillContent.diagnose.opening_question,
        teacher_id: teacherId,
        skill_id: skillId,
        metadata: { step: 'diagnose', progress: 17 },
        _provider: 'fallback',
      };

    case 'explain':
      return {
        content: `${skillContent.explain.key_idea}

${skillContent.explain.teaching_points.map((p) => `• ${p}`).join('\n')}

接下来让我给你看一个对比，你会立刻明白差别在哪里。`,
        teacher_id: teacherId,
        skill_id: skillId,
        metadata: { step: 'demo', progress: 33 },
        _provider: 'fallback',
      };

    case 'demo':
      return {
        content: `来看看对比：

**❌ 差提示词：**
> ${skillContent.demo.bad_prompt}

**✅ 好提示词：**
> ${skillContent.demo.good_prompt}

你看出来区别了吗？好提示词提供了背景信息和具体要求。

现在轮到你了！${skillContent.practice.instruction}`,
        teacher_id: teacherId,
        skill_id: skillId,
        metadata: { step: 'practice', progress: 50 },
        _provider: 'fallback',
      };

    case 'practice':
      // 保存用户提示词，进入点评阶段
      return {
        content: `收到了！让我来点评一下你的提示词：

**评估结果：**
${skillContent.feedback_rubric.dimensions.map((d) => `• ${d.name}：✓ 不错`).join('\n')}

${skillContent.retry.instruction}`,
        teacher_id: teacherId,
        skill_id: skillId,
        metadata: { step: 'feedback', progress: 67, retryCount: context.retryCount },
        _provider: 'fallback',
      };

    case 'feedback':
      // 如果是重试后或首次通过，进入总结
      return {
        content: `🎉 **恭喜你完成了「${skillContent.title}」！**

**外卖卡片：**
> 📋 **${skillContent.title}**
> ━━━━━━━━━━
${skillContent.recap.takeaway_card.split('\n').slice(1).join('\n')}

${skillContent.recap.next_skill_suggestion}`,
        teacher_id: teacherId,
        skill_id: skillId,
        metadata: { step: 'recap', progress: 100 },
        skill_unlock: { skill_id: skillId, status: 'mastered', xp_earned: 50 },
        _provider: 'fallback',
      };

    default:
      return {
        content: '让我们继续学习吧！',
        teacher_id: teacherId,
        skill_id: skillId,
        metadata: { step: 'diagnose', progress: 0 },
        _provider: 'fallback',
      };
  }
}

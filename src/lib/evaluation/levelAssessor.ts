// ============================================
// 用户水平评估器
// User Level Assessor
// ============================================

export type UserLevel = 0 | 1 | 2 | 3 | 4;

export interface LevelDescription {
  level: UserLevel;
  name: string;
  description: string;
  characteristics: string[];
  recommendedApproach: string;
}

export interface AssessmentResult {
  level: UserLevel;
  confidence: number;
  dimensions: {
    expressionClarity: number;      // 表达清晰度 0-100
    taskComplexity: number;         // 任务复杂度 0-100
    promptTechnique: number;        // Prompt技巧 0-100
    domainKnowledge: number;        // 领域知识 0-100
    iterationAbility: number;       // 迭代能力 0-100
  };
  evidence: string[];
  recommendations: string[];
}

// 水平描述
export const LEVEL_DESCRIPTIONS: Record<UserLevel, LevelDescription> = {
  0: {
    level: 0,
    name: '完全新手',
    description: '从未或极少使用AI工具，对AI的能力和局限性缺乏了解',
    characteristics: [
      '不知道如何开始与AI对话',
      '对AI能做什么没有概念',
      '可能对AI有不切实际的期望',
      '表达问题时缺乏具体细节',
    ],
    recommendedApproach: '耐心引导，从最基础的概念开始，多给例子，避免术语',
  },
  1: {
    level: 1,
    name: '好奇者',
    description: '偶尔使用AI，但缺乏系统的方法，常凭感觉提问',
    characteristics: [
      '有过使用AI的经历但不成系统',
      '提问方式比较随机',
      '对结果的好坏缺乏判断力',
      '不知道如何改进prompt',
    ],
    recommendedApproach: '建立基础框架，介绍prompt基本结构，鼓励多尝试',
  },
  2: {
    level: 2,
    name: '入门者',
    description: '对AI有基本了解，能独立完成简单任务',
    characteristics: [
      '了解基本的prompt结构',
      '能完成简单的写作、问答任务',
      '有一定的迭代意识',
      '但在复杂任务上仍有困难',
    ],
    recommendedApproach: '提升prompt技巧，学习角色设定、上下文等进阶方法',
  },
  3: {
    level: 3,
    name: '进阶者',
    description: '能独立完成较复杂任务，对AI有较好把控',
    characteristics: [
      '能清晰表达复杂需求',
      '熟练使用多种prompt技巧',
      '能判断和优化AI输出',
      '有自己的prompt模板库',
    ],
    recommendedApproach: '探索高级技巧，鼓励创新，介绍自动化和工作流',
  },
  4: {
    level: 4,
    name: '精通者',
    description: '高级用户，能优化和创新，善于引导AI完成复杂项目',
    characteristics: [
      '深厚的prompt工程经验',
      '能设计和优化AI工作流',
      '了解AI的局限性并能巧妙规避',
      '能教别人如何使用AI',
    ],
    recommendedApproach: '分享高级技巧，讨论AI前沿，鼓励输出和教学',
  },
};

// ============================================
// 评估维度配置
// ============================================

interface DimensionConfig {
  weight: number;
  indicators: {
    positive: string[];
    negative: string[];
    neutral: string[];
  };
}

const DIMENSION_CONFIGS: Record<keyof AssessmentResult['dimensions'], DimensionConfig> = {
  expressionClarity: {
    weight: 0.25,
    indicators: {
      positive: ['具体', '明确', '详细', '包含', '关于', '场景', '背景', '要求'],
      negative: ['随便', '帮我', '那个', '这样', '什么的', '都可以'],
      neutral: ['想', '要', '需要'],
    },
  },

  taskComplexity: {
    weight: 0.20,
    indicators: {
      positive: ['分析', '比较', '评估', '总结', '写一篇', '制作', '创建', '设计', '规划'],
      negative: ['写', '问', '告诉我'],
      neutral: ['处理', '做'],
    },
  },

  promptTechnique: {
    weight: 0.25,
    indicators: {
      positive: ['角色', '假设', '如果', '例如', '包括', '要求', '注意', '步骤', '请先', '然后'],
      negative: [],
      neutral: ['帮我', '给我'],
    },
  },

  domainKnowledge: {
    weight: 0.15,
    indicators: {
      positive: ['数据', '分析', '报告', '邮件', '代码', 'Python', 'Excel', 'PPT'],
      negative: [],
      neutral: ['东西', '事情', '任务'],
    },
  },

  iterationAbility: {
    weight: 0.15,
    indicators: {
      positive: ['不对', '不是', '再', '修改', '调整', '补充', '还要', '另外'],
      negative: ['好的', '可以', '谢谢'],
      neutral: ['再', '还有'],
    },
  },
};

// ============================================
// 评估函数
// ============================================

export function assessUserLevel(
  messages: Array<{ role: string; content: string; timestamp?: Date }>,
  profileData?: {
    aiExperience?: string;
    completedSkills?: number;
    totalPrompts?: number;
  }
): AssessmentResult {
  // 如果有档案数据，优先使用
  if (profileData?.aiExperience) {
    const expLevel = experienceToLevel(profileData.aiExperience);
    if (expLevel !== null) {
      return {
        level: expLevel,
        confidence: 0.9,
        dimensions: estimateDimensionsFromExperience(expLevel),
        evidence: ['基于用户档案中的经验等级'],
        recommendations: [LEVEL_DESCRIPTIONS[expLevel].recommendedApproach],
      };
    }
  }

  // 分析对话历史
  const userMessages = messages.filter(m => m.role === 'user');

  if (userMessages.length === 0) {
    // 无对话历史，返回默认评估
    return {
      level: 0,
      confidence: 0.3,
      dimensions: {
        expressionClarity: 50,
        taskComplexity: 30,
        promptTechnique: 20,
        domainKnowledge: 30,
        iterationAbility: 20,
      },
      evidence: ['暂无对话历史，基于初始假设'],
      recommendations: ['从基础开始，逐步了解用户水平'],
    };
  }

  // 计算各维度得分
  const dimensions = calculateDimensions(userMessages);
  const overallScore = calculateOverallScore(dimensions);
  const level = scoreToLevel(overallScore);
  const confidence = calculateConfidence(userMessages.length, dimensions);

  // 生成证据和建议
  const evidence = generateEvidence(userMessages, dimensions);
  const recommendations = generateRecommendations(level, dimensions);

  return {
    level,
    confidence,
    dimensions,
    evidence,
    recommendations,
  };
}

// ============================================
// 辅助函数
// ============================================

function experienceToLevel(experience: string): UserLevel | null {
  const map: Record<string, UserLevel> = {
    'beginner': 0,
    'intermediate': 2,
    'advanced': 4,
    'none': 0,
    'tried': 1,
    'regular': 3,
  };
  return map[experience] ?? null;
}

function estimateDimensionsFromExperience(level: UserLevel): AssessmentResult['dimensions'] {
  const base = level * 20;
  return {
    expressionClarity: Math.min(100, base + 30),
    taskComplexity: Math.min(100, base + 20),
    promptTechnique: Math.min(100, base + 10),
    domainKnowledge: Math.min(100, base + 25),
    iterationAbility: Math.min(100, base + 15),
  };
}

function calculateDimensions(
  messages: Array<{ role: string; content: string }>
): AssessmentResult['dimensions'] {
  const dimensions: AssessmentResult['dimensions'] = {
    expressionClarity: 0,
    taskComplexity: 0,
    promptTechnique: 0,
    domainKnowledge: 0,
    iterationAbility: 0,
  };

  for (const message of messages) {
    const content = message.content.toLowerCase();

    for (const [dimName, config] of Object.entries(DIMENSION_CONFIGS)) {
      const dim = dimName as keyof typeof dimensions;

      // 计算正面指标
      for (const indicator of config.indicators.positive) {
        if (content.includes(indicator)) {
          dimensions[dim] += 10;
        }
      }

      // 计算负面指标
      for (const indicator of config.indicators.negative) {
        if (content.includes(indicator)) {
          dimensions[dim] -= 5;
        }
      }
    }
  }

  // 归一化到0-100
  const maxPossible = messages.length * 30; // 假设每个消息最多贡献30分
  for (const dim of Object.keys(dimensions) as Array<keyof typeof dimensions>) {
    dimensions[dim] = Math.max(0, Math.min(100, (dimensions[dim] / maxPossible) * 100));
  }

  return dimensions;
}

function calculateOverallScore(dimensions: AssessmentResult['dimensions']): number {
  let total = 0;
  for (const [dim, config] of Object.entries(DIMENSION_CONFIGS)) {
    total += dimensions[dim as keyof typeof dimensions] * config.weight;
  }
  return total;
}

function scoreToLevel(score: number): UserLevel {
  if (score < 20) return 0;
  if (score < 40) return 1;
  if (score < 60) return 2;
  if (score < 80) return 3;
  return 4;
}

function calculateConfidence(
  messageCount: number,
  dimensions: AssessmentResult['dimensions']
): number {
  // 消息越多，置信度越高
  const countFactor = Math.min(0.5, messageCount / 20);

  // 维度分数差异越小，置信度越高
  const values = Object.values(dimensions);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length;
  const varianceFactor = Math.max(0, 0.5 - variance / 1000);

  return Math.min(0.95, 0.3 + countFactor + varianceFactor);
}

function generateEvidence(
  messages: Array<{ content: string }>,
  dimensions: AssessmentResult['dimensions']
): string[] {
  const evidence: string[] = [];

  if (dimensions.expressionClarity > 60) {
    evidence.push('用户表达清晰，能提供具体背景和需求');
  } else if (dimensions.expressionClarity < 30) {
    evidence.push('用户表达较为模糊，需要进一步引导');
  }

  if (dimensions.taskComplexity > 50) {
    evidence.push('用户尝试完成较复杂的任务');
  }

  if (dimensions.promptTechnique > 50) {
    evidence.push('用户使用了进阶的prompt技巧');
  }

  if (dimensions.iterationAbility > 40) {
    evidence.push('用户有迭代改进的意识');
  }

  evidence.push(`分析了 ${messages.length} 条对话历史`);

  return evidence;
}

function generateRecommendations(
  level: UserLevel,
  dimensions: AssessmentResult['dimensions']
): string[] {
  const recommendations = [LEVEL_DESCRIPTIONS[level].recommendedApproach];

  // 根据维度添加针对性建议
  if (dimensions.expressionClarity < 40) {
    recommendations.push('建议用户使用"背景+任务+要求"的结构化表达方式');
  }

  if (dimensions.promptTechnique < 30) {
    recommendations.push('可以介绍一些基础prompt技巧，如角色设定、Few-shot等');
  }

  if (dimensions.iterationAbility < 20) {
    recommendations.push('引导用户学会通过多轮对话迭代优化结果');
  }

  return recommendations;
}

// ============================================
// 渐进式评估
// ============================================

export function updateLevelAssessment(
  currentAssessment: AssessmentResult,
  newMessage: { role: string; content: string }
): AssessmentResult {
  if (newMessage.role !== 'user') {
    return currentAssessment;
  }

  // 简单更新：混合新旧评估结果
  const newAssessment = assessUserLevel([
    { role: 'user', content: newMessage.content },
  ]);

  // 加权平均
  const oldWeight = currentAssessment.confidence;
  const newWeight = newAssessment.confidence * 0.5;

  const combinedConfidence = Math.min(0.95, oldWeight + newWeight);

  const combinedDimensions: AssessmentResult['dimensions'] = {
    expressionClarity: Math.round(
      (currentAssessment.dimensions.expressionClarity * oldWeight +
        newAssessment.dimensions.expressionClarity * newWeight) /
        (oldWeight + newWeight)
    ),
    taskComplexity: Math.round(
      (currentAssessment.dimensions.taskComplexity * oldWeight +
        newAssessment.dimensions.taskComplexity * newWeight) /
        (oldWeight + newWeight)
    ),
    promptTechnique: Math.round(
      (currentAssessment.dimensions.promptTechnique * oldWeight +
        newAssessment.dimensions.promptTechnique * newWeight) /
        (oldWeight + newWeight)
    ),
    domainKnowledge: Math.round(
      (currentAssessment.dimensions.domainKnowledge * oldWeight +
        newAssessment.dimensions.domainKnowledge * newWeight) /
        (oldWeight + newWeight)
    ),
    iterationAbility: Math.round(
      (currentAssessment.dimensions.iterationAbility * oldWeight +
        newAssessment.dimensions.iterationAbility * newWeight) /
        (oldWeight + newWeight)
    ),
  };

  const overallScore = calculateOverallScore(combinedDimensions);
  const level = scoreToLevel(overallScore);

  return {
    level,
    confidence: combinedConfidence,
    dimensions: combinedDimensions,
    evidence: [...currentAssessment.evidence, ...newAssessment.evidence].slice(0, 5),
    recommendations: newAssessment.recommendations,
  };
}

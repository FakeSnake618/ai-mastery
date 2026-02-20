// ============================================
// 教授/教练匹配器
// Professor/Coach Matcher
// ============================================

import { UserLevel, LEVEL_DESCRIPTIONS, AssessmentResult } from './levelAssessor';

export type ProfessorType =
  | 'mentor'      // 导师型 - 耐心细致，大量例子
  | 'coach'       // 教练型 - 效率优先，直接给方法
  | 'partner'     // 伙伴型 - 引导思考，鼓励探索
  | 'expert';     // 专家型 - 高级技巧，分享前沿

export interface ProfessorProfile {
  id: string;
  type: ProfessorType;
  name: string;
  avatar: string;
  personality: string;
  teachingStyle: string;
  characteristics: string[];
  suitableFor: string[];
  responseStyle: {
    detailLevel: 'brief' | 'moderate' | 'detailed';
    examples: 'few' | 'some' | 'many';
    tone: 'formal' | 'casual' | 'friendly';
    pace: 'slow' | 'moderate' | 'fast';
  };
}

// 教授配置
export const PROFESSOR_PROFILES: Record<ProfessorType, ProfessorProfile> = {
  mentor: {
    id: 'mentor',
    type: 'mentor',
    name: '小P导师',
    avatar: '👨‍🏫',
    personality: '耐心、细致、循循善诱',
    teachingStyle: '从基础开始，逐步深入，大量举例',
    characteristics: [
      '会用生活化的例子解释概念',
      '不厌其烦地重复关键点',
      '经常确认用户是否理解',
      '提供详细的步骤指导',
    ],
    suitableFor: ['新手', '需要耐心引导的用户', '需要建立信心的用户'],
    responseStyle: {
      detailLevel: 'detailed',
      examples: 'many',
      tone: 'friendly',
      pace: 'slow',
    },
  },

  coach: {
    id: 'coach',
    type: 'coach',
    name: '小C教练',
    avatar: '🏃',
    personality: '高效、直接、目标导向',
    teachingStyle: '快速切入重点，给出实用方法',
    characteristics: [
      '直接给出最佳实践',
      '强调效率和方法论',
      '较少闲聊，直达主题',
      '擅长总结要点',
    ],
    suitableFor: ['有一定基础的用户', '时间紧张的用户', '效率导向的用户'],
    responseStyle: {
      detailLevel: 'moderate',
      examples: 'some',
      tone: 'casual',
      pace: 'fast',
    },
  },

  partner: {
    id: 'partner',
    type: 'partner',
    name: '小A伙伴',
    avatar: '🤝',
    personality: '友好、启发式、协作',
    teachingStyle: '引导式提问，鼓励用户思考',
    characteristics: [
      '喜欢用问题引导思考',
      '不会直接给答案，而是引导发现',
      '鼓励用户尝试和探索',
      '营造轻松的讨论氛围',
    ],
    suitableFor: ['喜欢思考的用户', '有一定经验的进阶者', '喜欢互动学习的用户'],
    responseStyle: {
      detailLevel: 'moderate',
      examples: 'some',
      tone: 'friendly',
      pace: 'moderate',
    },
  },

  expert: {
    id: 'expert',
    type: 'expert',
    name: '小E专家',
    avatar: '🔬',
    personality: '专业、深入、前沿',
    teachingStyle: '深度讲解，分享高级技巧和最新趋势',
    characteristics: [
      '讲解深入，有理论支撑',
      '分享最佳实践和前沿信息',
      '鼓励创新和优化',
      '不介意讨论复杂话题',
    ],
    suitableFor: ['高级用户', '技术爱好者', '想深入了解的用户'],
    responseStyle: {
      detailLevel: 'detailed',
      examples: 'few',
      tone: 'formal',
      pace: 'moderate',
    },
  },
};

// ============================================
// 匹配函数
// ============================================

export interface MatchResult {
  primaryProfessor: ProfessorProfile;
  alternativeProfessors: ProfessorProfile[];
  matchScore: number;
  reasoning: string;
  adjustments: string[];
}

/**
 * 根据用户水平和特征匹配最合适的教授
 */
export function matchProfessor(
  level: UserLevel,
  assessment?: AssessmentResult,
  preferences?: {
    preferredStyle?: 'patient' | 'efficient' | 'exploratory' | 'deep';
    communicationStyle?: 'concise' | 'balanced' | 'detailed';
  }
): MatchResult {
  // 确定首选教授类型
  let primaryType: ProfessorType;

  if (preferences?.preferredStyle) {
    // 如果用户有偏好，使用偏好
    primaryType = styleToProfessorType(preferences.preferredStyle);
  } else {
    // 根据水平自动匹配
    primaryType = levelToProfessorType(level);
  }

  const primaryProfessor = PROFESSOR_PROFILES[primaryType];

  // 确定备选教授
  const alternatives = getAlternativeProfessors(primaryType, level);

  // 计算匹配分数
  const matchScore = calculateMatchScore(level, primaryProfessor, assessment);

  // 生成匹配理由
  const reasoning = generateMatchingReasoning(level, primaryProfessor);

  // 生成调整建议
  const adjustments = generateAdjustments(level, assessment);

  return {
    primaryProfessor,
    alternativeProfessors: alternatives,
    matchScore,
    reasoning,
    adjustments,
  };
}

/**
 * 根据水平推荐教授类型
 */
function levelToProfessorType(level: UserLevel): ProfessorType {
  switch (level) {
    case 0:
    case 1:
      return 'mentor'; // 新手需要耐心导师
    case 2:
      return 'coach';  // 入门者需要效率教练
    case 3:
      return 'partner'; // 进阶者需要启发式伙伴
    case 4:
      return 'expert';  // 精通者需要专家
    default:
      return 'mentor';
  }
}

/**
 * 用户风格偏好转换为教授类型
 */
function styleToProfessorType(
  style: 'patient' | 'efficient' | 'exploratory' | 'deep'
): ProfessorType {
  switch (style) {
    case 'patient':
      return 'mentor';
    case 'efficient':
      return 'coach';
    case 'exploratory':
      return 'partner';
    case 'deep':
      return 'expert';
    default:
      return 'coach';
  }
}

/**
 * 获取备选教授
 */
function getAlternativeProfessors(
  primaryType: ProfessorType,
  level: UserLevel
): ProfessorProfile[] {
  const allTypes: ProfessorType[] = ['mentor', 'coach', 'partner', 'expert'];
  const alternatives: ProfessorProfile[] = [];

  // 添加与主类型不同的教授
  for (const type of allTypes) {
    if (type !== primaryType && alternatives.length < 2) {
      const profile = PROFESSOR_PROFILES[type];
      // 根据水平筛选
      const suitableLevel = typeToSuitableLevel(type);
      if (Math.abs(suitableLevel - level) <= 2) {
        alternatives.push(profile);
      }
    }
  }

  return alternatives;
}

/**
 * 教授类型对应的合适水平
 */
function typeToSuitableLevel(type: ProfessorType): UserLevel {
  switch (type) {
    case 'mentor':
      return 0;
    case 'coach':
      return 2;
    case 'partner':
      return 3;
    case 'expert':
      return 4;
    default:
      return 2;
  }
}

/**
 * 计算匹配分数
 */
function calculateMatchScore(
  level: UserLevel,
  professor: ProfessorProfile,
  assessment?: AssessmentResult
): number {
  let score = 70; // 基础分数

  // 水平匹配度
  const suitableLevel = typeToSuitableLevel(professor.type);
  const levelDiff = Math.abs(level - suitableLevel);
  score -= levelDiff * 10;

  // 如果有详细评估，根据维度调整
  if (assessment) {
    // 表达清晰度
    if (assessment.dimensions.expressionClarity > 60 && professor.type === 'coach') {
      score += 10; // 清晰的用户适合教练
    }

    // 任务复杂度
    if (assessment.dimensions.taskComplexity > 50 && professor.type === 'expert') {
      score += 10;
    }

    // 迭代能力
    if (assessment.dimensions.iterationAbility > 50 && professor.type === 'partner') {
      score += 10;
    }
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * 生成匹配理由
 */
function generateMatchingReasoning(
  level: UserLevel,
  professor: ProfessorProfile
): string {
  const levelInfo = LEVEL_DESCRIPTIONS[level];

  switch (professor.type) {
    case 'mentor':
      return `根据您的水平（${levelInfo?.name || '新手'}），我们为您匹配了${professor.name}。这位导师非常有耐心，会从最基础的概念开始讲解，用大量例子帮助您理解，非常适合刚开始学习AI的您。`;

    case 'coach':
      return `根据您的水平（${levelInfo?.name || '入门'}），我们为您匹配了${professor.name}。这位教练风格高效，会直接给您实用的方法和技巧，帮助您快速提升，非常适合想要快速见效的您。`;

    case 'partner':
      return `根据您的水平（${levelInfo?.name || '进阶'}），我们为您匹配了${professor.name}。这位伙伴喜欢通过引导式提问来帮助您思考，鼓励您自己发现答案，非常适合喜欢互动学习的您。`;

    case 'expert':
      return `根据您的水平（${levelInfo?.name || '高级'}），我们为您匹配了${professor.name}。这位专家会深入讲解原理，分享高级技巧和前沿信息，非常适合想要深入钻研的您。`;

    default:
      return `我们为您匹配了${professor.name}作为您的学习导师。`;
  }
}

/**
 * 生成调整建议
 */
function generateAdjustments(
  level: UserLevel,
  assessment?: AssessmentResult
): string[] {
  const adjustments: string[] = [];

  if (!assessment) {
    adjustments.push('在对话过程中我会持续评估您的水平，必要时调整教学方式');
    return adjustments;
  }

  // 根据维度给出建议
  const { dimensions } = assessment;

  if (dimensions.expressionClarity < 40) {
    adjustments.push('注意到您可能需要更清晰地表达需求，我会多给您一些结构化的模板');
  }

  if (dimensions.taskComplexity > 70 && level < 3) {
    adjustments.push('您尝试的任务比较复杂，我会适当拆分成更小的步骤');
  }

  if (dimensions.promptTechnique > 60 && level < 3) {
    adjustments.push('您已经展示了一些prompt技巧，我们可以讨论更高级的方法');
  }

  if (dimensions.iterationAbility < 30) {
    adjustments.push('我会引导您学会通过多轮对话迭代优化结果');
  }

  // 水平变化时的调整
  if (level <= 1) {
    adjustments.push('我会放慢节奏，多用生活化的例子');
  } else if (level >= 3) {
    adjustments.push('我们可以讨论更深入的话题，不需要太多基础解释');
  }

  return adjustments;
}

// ============================================
// 教授切换建议
// ============================================

export interface SwitchRecommendation {
  shouldSwitch: boolean;
  newProfessor?: ProfessorProfile;
  reason?: string;
  confidence: number;
}

/**
 * 根据用户表现建议是否切换教授
 */
export function recommendProfessorSwitch(
  currentProfessor: ProfessorProfile,
  recentMessages: Array<{ role: string; content: string }>,
  assessment: AssessmentResult
): SwitchRecommendation {
  // 分析最近的用户消息
  const userMessages = recentMessages.filter(m => m.role === 'user');
  const lastMessage = userMessages[userMessages.length - 1];

  if (!lastMessage) {
    return { shouldSwitch: false, confidence: 0 };
  }

  const content = lastMessage.content.toLowerCase();

  // 如果用户表达困惑或需要帮助
  if (content.includes('不懂') || content.includes('复杂') || content.includes('晕')) {
    if (currentProfessor.type !== 'mentor') {
      return {
        shouldSwitch: true,
        newProfessor: PROFESSOR_PROFILES.mentor,
        reason: '用户表示困惑，需要更耐心的讲解',
        confidence: 0.8,
      };
    }
  }

  // 如果用户表现出高级特征
  const advancedIndicators = ['为什么', '原理', '如何优化', '高级', '更深'];
  const hasAdvancedIndicator = advancedIndicators.some(i => content.includes(i));

  if (hasAdvancedIndicator && assessment.level >= 2 && currentProfessor.type !== 'expert') {
    return {
      shouldSwitch: true,
      newProfessor: PROFESSOR_PROFILES.expert,
      reason: '用户表现出对深入知识的兴趣',
      confidence: 0.7,
    };
  }

  // 如果用户想要效率
  if (content.includes('快') || content.includes('直接') || content.includes('简单')) {
    if (currentProfessor.type !== 'coach') {
      return {
        shouldSwitch: true,
        newProfessor: PROFESSOR_PROFILES.coach,
        reason: '用户希望更高效的学习方式',
        confidence: 0.6,
      };
    }
  }

  return { shouldSwitch: false, confidence: 0.5 };
}

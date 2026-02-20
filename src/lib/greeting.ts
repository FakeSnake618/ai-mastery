// ============================================
// 智能问候生成器
// Smart Greeting Generator
// ============================================

/**
 * 生成基于时间的智能问候语
 */
export function generateTimeBasedGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 6) {
    return '夜深了';
  } else if (hour < 12) {
    return '早上好';
  } else if (hour < 14) {
    return '中午好';
  } else if (hour < 18) {
    return '下午好';
  } else if (hour < 22) {
    return '晚上好';
  } else {
    return '夜深了';
  }
}

/**
 * 生成完整的问候消息
 */
export function generateGreeting(
  userName?: string,
  isReturning: boolean = false,
  lastSessionDays?: number
): string {
  const timeGreeting = generateTimeBasedGreeting();
  const displayName = userName || '学习者';

  if (!isReturning) {
    // 首次访问
    return `${timeGreeting}！欢迎来到AI驾驭力！我是你的AI学习助手。`;
  }

  // 回访用户
  const nameGreeting = displayName !== '学习者'
    ? `，${displayName}`
    : '';

  if (lastSessionDays !== undefined && lastSessionDays > 0) {
    if (lastSessionDays === 1) {
      return `${timeGreeting}${nameGreeting}！昨天你学了不少，今天我们继续！`;
    } else if (lastSessionDays < 7) {
      return `${timeGreeting}${nameGreeting}！你离开 ${lastSessionDays} 天了，我们继续之前的学习吧！`;
    } else {
      return `${timeGreeting}${nameGreeting}！欢迎回来！我们从基础开始吧。`;
    }
  }

  return `${timeGreeting}${nameGreeting}！欢迎回来！`;
}

/**
 * 生成欢迎追问消息
 */
export function generateProbingQuestions(context?: {
  userName?: string;
  interests?: string[];
  painPoints?: string[];
}): string[] {
  const questions = [
    '你平时工作或生活中，有什么任务特别耗时？',
    '有什么事情是你觉得用AI可以帮你做得更好的？',
    '你主要想用AI来做什么？比如写东西、做图，还是整理资料？',
  ];

  // 根据已知信息个性化问题
  if (context?.painPoints && context.painPoints.length > 0) {
    const base = context.painPoints[0];
    questions.unshift(`之前你提到过${base}，现在还是这样吗？`);
  }

  return questions;
}

/**
 * 生成首次对话的引导消息
 */
export function generateFirstTurnGreeting(
  userName?: string,
  timeGreeting?: string
): string {
  const greeting = timeGreeting || generateTimeBasedGreeting();
  const displayName = userName || '';

  const prefix = displayName ? `${greeting}，${displayName}！` : `${greeting}！`;

  return `${prefix}欢迎来到AI驾驭力！

我是你的AI学习助手，会根据你的情况推荐最适合的学习内容。

在我们开始之前，我想先了解一下你：
${generateProbingQuestions()[0]}`;
}

/**
 * 生成追问消息（当用户信息不足时）
 */
export function generateFollowUpGreeting(
  previousContext: {
    mentionedDomains?: string[];
    mentionedPainPoints?: string[];
    experienceLevel?: string;
  },
  turnCount: number
): string {
  const { mentionedDomains, mentionedPainPoints } = previousContext;

  // 根据已经收集的信息生成追问
  if (turnCount === 1) {
    if (mentionedDomains && mentionedDomains.length > 0) {
      const domain = mentionedDomains[0];
      return `好的，你提到想用AI来${domain === 'work_writing' ? '处理工作文档' : domain === 'ppt_making' ? '制作PPT' : domain === 'data_analysis' ? '做数据分析' : '学习'}。`;
    }
    return '好的，我了解了！';
  }

  if (turnCount === 2) {
    if (mentionedPainPoints && mentionedPainPoints.length > 0) {
      return `听起来${mentionedPainPoints[0]}确实很困扰你。让我来帮你找找解决方案！`;
    }
    return '明白了！让我根据你的情况来推荐适合的课程。';
  }

  return '感谢你的分享！让我们开始学习吧！';
}

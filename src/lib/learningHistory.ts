// 学习历史记录系统

export interface LearningSession {
  id: string;
  skillId: string;
  domain: string;
  startedAt: string;
  completedAt?: string;
  status: 'started' | 'completed' | 'abandoned';
  xpEarned: number;
  stepsCompleted: string[];
  userPrompts: string[];
  aiFeedback?: string;
  rating?: number;
  feedback?: string;
  feedbackTags?: string[];
}

export interface DailyStats {
  date: string;
  sessionsStarted: number;
  sessionsCompleted: number;
  xpEarned: number;
  timeSpent: number; // minutes
  skillsPracticed: string[];
}

export interface LearningHistory {
  sessions: LearningSession[];
  dailyStats: DailyStats[];
  totalSessions: number;
  totalTimeSpent: number;
  averageSessionTime: number;
}

const HISTORY_STORAGE_KEY = 'learning_history';
const DAILY_STATS_KEY = 'daily_stats';

// 生成唯一ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// 获取今日日期字符串
export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

// 加载学习历史
export function loadLearningHistory(): LearningHistory {
  if (typeof window === 'undefined') {
    return { sessions: [], dailyStats: [], totalSessions: 0, totalTimeSpent: 0, averageSessionTime: 0 };
  }

  const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
  const sessions: LearningSession[] = stored ? JSON.parse(stored) : [];

  const dailyStatsStored = localStorage.getItem(DAILY_STATS_KEY);
  const dailyStats: DailyStats[] = dailyStatsStored ? JSON.parse(dailyStatsStored) : [];

  const totalSessions = sessions.length;
  const totalTimeSpent = sessions.reduce((sum, s) => {
    if (s.completedAt && s.startedAt) {
      return sum + (new Date(s.completedAt).getTime() - new Date(s.startedAt).getTime()) / 60000;
    }
    return sum;
  }, 0);
  const averageSessionTime = totalSessions > 0 ? totalTimeSpent / totalSessions : 0;

  return { sessions, dailyStats, totalSessions, totalTimeSpent, averageSessionTime };
}

// 保存学习历史
function saveLearningHistory(history: LearningHistory): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.sessions));
  localStorage.setItem(DAILY_STATS_KEY, JSON.stringify(history.dailyStats));
}

// 开始学习会话
export function startLearningSession(skillId: string, domain: string): LearningSession {
  const session: LearningSession = {
    id: generateId(),
    skillId,
    domain,
    startedAt: new Date().toISOString(),
    status: 'started',
    xpEarned: 0,
    stepsCompleted: [],
    userPrompts: [],
  };

  const history = loadLearningHistory();
  history.sessions.push(session);

  // 更新每日统计
  updateDailyStats(getTodayString(), 'start', skillId);

  saveLearningHistory(history);

  return session;
}

// 完成学习会话
export function completeLearningSession(
  sessionId: string,
  xpEarned: number,
  aiFeedback?: string
): void {
  const history = loadLearningHistory();
  const session = history.sessions.find(s => s.id === sessionId);

  if (session) {
    session.completedAt = new Date().toISOString();
    session.status = 'completed';
    session.xpEarned = xpEarned;
    session.aiFeedback = aiFeedback;

    // 更新每日统计
    updateDailyStats(getTodayString(), 'complete', session.skillId, xpEarned);

    saveLearningHistory(history);
  }
}

// 放弃学习会话
export function abandonLearningSession(sessionId: string): void {
  const history = loadLearningHistory();
  const session = history.sessions.find(s => s.id === sessionId);

  if (session) {
    session.completedAt = new Date().toISOString();
    session.status = 'abandoned';
    saveLearningHistory(history);
  }
}

// 记录步骤完成
export function recordStepCompleted(sessionId: string, step: string): void {
  const history = loadLearningHistory();
  const session = history.sessions.find(s => s.id === sessionId);

  if (session && !session.stepsCompleted.includes(step)) {
    session.stepsCompleted.push(step);
    saveLearningHistory(history);
  }
}

// 记录用户提示词
export function recordUserPrompt(sessionId: string, prompt: string): void {
  const history = loadLearningHistory();
  const session = history.sessions.find(s => s.id === sessionId);

  if (session) {
    session.userPrompts.push(prompt);
    saveLearningHistory(history);
  }
}

// 更新每日统计
function updateDailyStats(
  date: string,
  action: 'start' | 'complete',
  skillId: string,
  xpEarned: number = 0
): void {
  const history = loadLearningHistory();
  let dailyStat = history.dailyStats.find(s => s.date === date);

  if (!dailyStat) {
    dailyStat = {
      date,
      sessionsStarted: 0,
      sessionsCompleted: 0,
      xpEarned: 0,
      timeSpent: 0,
      skillsPracticed: [],
    };
    history.dailyStats.push(dailyStat);
  }

  if (action === 'start') {
    dailyStat.sessionsStarted++;
    if (!dailyStat.skillsPracticed.includes(skillId)) {
      dailyStat.skillsPracticed.push(skillId);
    }
  } else {
    dailyStat.sessionsCompleted++;
    dailyStat.xpEarned += xpEarned;
  }

  // 只保留最近30天的统计
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  history.dailyStats = history.dailyStats.filter(s =>
    new Date(s.date) >= thirtyDaysAgo
  );

  saveLearningHistory(history);
}

// 获取最近N天的学习数据
export function getRecentLearningData(days: number = 7): DailyStats[] {
  const history = loadLearningHistory();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return history.dailyStats
    .filter(s => new Date(s.date) >= startDate)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

// 获取学习热力图数据（用于显示学习活跃度）
export function getHeatmapData(years: number = 1): { date: string; count: number }[] {
  const history = loadLearningHistory();
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - years);

  // 创建日期映射
  const dateMap = new Map<string, number>();
  history.dailyStats.forEach(stat => {
    if (new Date(stat.date) >= startDate) {
      dateMap.set(stat.date, stat.sessionsCompleted);
    }
  });

  // 生成所有日期的数据
  const result: { date: string; count: number }[] = [];
  const current = new Date(startDate);
  while (current <= new Date()) {
    const dateStr = current.toISOString().split('T')[0];
    result.push({
      date: dateStr,
      count: dateMap.get(dateStr) || 0,
    });
    current.setDate(current.getDate() + 1);
  }

  return result;
}

// 获取学习统计摘要
export function getLearningSummary(): {
  totalSkills: number;
  totalTimeMinutes: number;
  averageTimePerSkill: number;
  currentStreak: number;
  longestStreak: number;
  mostPracticedDomain: string;
} {
  const history = loadLearningHistory();

  // 计算连续学习天数
  const sortedStats = [...history.dailyStats]
    .filter(s => s.sessionsCompleted > 0)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedStats.length; i++) {
    const statDate = new Date(sortedStats[i].date);
    statDate.setHours(0, 0, 0, 0);

    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);

    if (statDate.getTime() === expectedDate.getTime()) {
      tempStreak++;
      if (i === 0) currentStreak = tempStreak;
    } else {
      break;
    }
  }

  longestStreak = Math.max(tempStreak, history.dailyStats.reduce((max, s) => {
    return Math.max(max, s.sessionsCompleted > 0 ? 1 : 0);
  }, 0));

  // 找出最常练习的领域
  const domainCounts = new Map<string, number>();
  history.sessions.forEach(s => {
    domainCounts.set(s.domain, (domainCounts.get(s.domain) || 0) + 1);
  });

  let mostPracticedDomain = '';
  let maxCount = 0;
  domainCounts.forEach((count, domain) => {
    if (count > maxCount) {
      maxCount = count;
      mostPracticedDomain = domain;
    }
  });

  const completedSessions = history.sessions.filter(s => s.status === 'completed');
  const totalSkills = completedSessions.length;
  const totalTimeMinutes = history.totalTimeSpent;
  const averageTimePerSkill = totalSkills > 0 ? totalTimeMinutes / totalSkills : 0;

  return {
    totalSkills,
    totalTimeMinutes: Math.round(totalTimeMinutes),
    averageTimePerSkill: Math.round(averageTimePerSkill),
    currentStreak,
    longestStreak,
    mostPracticedDomain,
  };
}

// 导出学习数据（用于备份）
export function exportLearningData(): string {
  const history = loadLearningHistory();
  return JSON.stringify(history, null, 2);
}

// 导入学习数据（用于恢复）
export function importLearningData(jsonData: string): boolean {
  try {
    const data = JSON.parse(jsonData) as LearningHistory;
    if (data.sessions && data.dailyStats) {
      saveLearningHistory(data);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// 记录评分
export function recordRating(
  sessionId: string,
  rating: number,
  feedback?: string,
  feedbackTags?: string[]
): void {
  const history = loadLearningHistory();
  const session = history.sessions.find(s => s.id === sessionId);

  if (session) {
    session.rating = rating;
    if (feedback) session.feedback = feedback;
    if (feedbackTags) session.feedbackTags = feedbackTags;
    saveLearningHistory(history);
  }
}

// 获取平均评分
export function getAverageRating(): number {
  const history = loadLearningHistory();
  const ratedSessions = history.sessions.filter(s => s.rating !== undefined && s.rating > 0);

  if (ratedSessions.length === 0) return 0;

  const totalRating = ratedSessions.reduce((sum, s) => sum + (s.rating || 0), 0);
  return totalRating / ratedSessions.length;
}

// 获取评分分布
export function getRatingDistribution(): Record<number, number> {
  const history = loadLearningHistory();
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  history.sessions.forEach(session => {
    if (session.rating && session.rating >= 1 && session.rating <= 5) {
      distribution[session.rating]++;
    }
  });

  return distribution;
}

// 获取反馈标签统计
export function getFeedbackTagStats(): Record<string, number> {
  const history = loadLearningHistory();
  const tagStats: Record<string, number> = {};

  history.sessions.forEach(session => {
    if (session.feedbackTags) {
      session.feedbackTags.forEach(tag => {
        tagStats[tag] = (tagStats[tag] || 0) + 1;
      });
    }
  });

  return tagStats;
}

// 获取带评分的会话列表
export function getRatedSessions(): Array<{
  sessionId: string;
  skillId: string;
  domain: string;
  rating: number;
  feedback?: string;
  feedbackTags?: string[];
  completedAt?: string;
}> {
  const history = loadLearningHistory();

  return history.sessions
    .filter(s => s.rating !== undefined && s.rating > 0)
    .map(s => ({
      sessionId: s.id,
      skillId: s.skillId,
      domain: s.domain,
      rating: s.rating!,
      feedback: s.feedback,
      feedbackTags: s.feedbackTags,
      completedAt: s.completedAt,
    }));
}

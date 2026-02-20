// Success Metrics Tracking System
// Privacy-friendly metrics collection for product improvement

export interface MetricEvent {
  id: string;
  type: MetricType;
  timestamp: string;
  value: number;
  metadata?: Record<string, unknown>;
  sessionId?: string;
  skillId?: string;
  domain?: string;
}

export type MetricType =
  | 'skill_start'
  | 'skill_complete'
  | 'session_duration'
  | 'return_visit'
  | 'prompt_attempt'
  | 'xp_earned'
  | 'rating_submitted'
  | 'feedback_submitted';

export interface SkillCompletionMetric {
  skillId: string;
  domain: string;
  isFirstSkill: boolean;
  completedAt: string;
  durationMinutes: number;
  xpEarned: number;
  attemptCount: number;
}

export interface RetentionMetric {
  userId: string;
  firstVisitDate: string;
  returnDates: string[];
  day1Retention: boolean;
  day3Retention: boolean;
  day7Retention: boolean;
}

export interface PromptQualityMetric {
  sessionId: string;
  skillId: string;
  firstAttemptScore: number;
  lastAttemptScore: number;
  improvementPercentage: number;
  attemptCount: number;
}

export interface AggregatedMetrics {
  // First Skill Completion Rate
  firstSkillCompletionRate: {
    total: number;
    completed: number;
    rate: number;
  };

  // Average Learning Duration (minutes per skill)
  averageLearningDuration: number;

  // Day N Retention
  retention: {
    day1: number;
    day3: number;
    day7: number;
  };

  // Prompt Quality Improvement
  promptQualityImprovement: {
    averageFirstScore: number;
    averageLastScore: number;
    averageImprovement: number;
  };

  // XP Per Session
  xpPerSession: number;

  // Skills Per Week
  skillsPerWeek: number;

  // Rating Distribution
  ratingDistribution: Record<number, number>;

  // Time Period
  period: {
    start: string;
    end: string;
  };
}

// Generate unique ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Get anonymous user ID (stored locally, no PII)
export function getAnonymousUserId(): string {
  if (typeof window === 'undefined') return '';

  let userId = localStorage.getItem('anonymous_user_id');
  if (!userId) {
    userId = `user_${generateId()}`;
    localStorage.setItem('anonymous_user_id', userId);
  }
  return userId;
}

// Calculate first skill completion rate
export function calculateFirstSkillCompletionRate(
  sessions: Array<{ isFirstSkill: boolean; completed: boolean }>
): { total: number; completed: number; rate: number } {
  const firstSkillSessions = sessions.filter(s => s.isFirstSkill);
  const total = firstSkillSessions.length;
  const completed = firstSkillSessions.filter(s => s.completed).length;
  const rate = total > 0 ? (completed / total) * 100 : 0;

  return { total, completed, rate };
}

// Calculate average learning duration
export function calculateAverageLearningDuration(
  sessions: Array<{ durationMinutes: number; completed: boolean }>
): number {
  const completedSessions = sessions.filter(s => s.completed && s.durationMinutes > 0);
  if (completedSessions.length === 0) return 0;

  const totalDuration = completedSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  return totalDuration / completedSessions.length;
}

// Calculate retention metrics
export function calculateRetentionMetrics(
  userVisits: Array<{ userId: string; firstVisitDate: string; returnDates: string[] }>
): { day1: number; day3: number; day7: number } {
  if (userVisits.length === 0) return { day1: 0, day3: 0, day7: 0 };

  let day1Count = 0;
  let day3Count = 0;
  let day7Count = 0;

  userVisits.forEach(user => {
    const firstVisit = new Date(user.firstVisitDate);
    firstVisit.setHours(0, 0, 0, 0);

    const returnDays = user.returnDates.map(d => {
      const date = new Date(d);
      date.setHours(0, 0, 0, 0);
      return Math.floor((date.getTime() - firstVisit.getTime()) / (1000 * 60 * 60 * 24));
    });

    if (returnDays.some(d => d >= 1 && d <= 2)) day1Count++;
    if (returnDays.some(d => d >= 3 && d <= 4)) day3Count++;
    if (returnDays.some(d => d >= 7 && d <= 8)) day7Count++;
  });

  return {
    day1: (day1Count / userVisits.length) * 100,
    day3: (day3Count / userVisits.length) * 100,
    day7: (day7Count / userVisits.length) * 100,
  };
}

// Calculate prompt quality improvement
export function calculatePromptQualityImprovement(
  promptMetrics: Array<{ firstScore: number; lastScore: number }>
): { averageFirstScore: number; averageLastScore: number; averageImprovement: number } {
  if (promptMetrics.length === 0) {
    return { averageFirstScore: 0, averageLastScore: 0, averageImprovement: 0 };
  }

  const totalFirst = promptMetrics.reduce((sum, m) => sum + m.firstScore, 0);
  const totalLast = promptMetrics.reduce((sum, m) => sum + m.lastScore, 0);

  const averageFirstScore = totalFirst / promptMetrics.length;
  const averageLastScore = totalLast / promptMetrics.length;

  const improvements = promptMetrics.map(m => {
    if (m.firstScore === 0) return 0;
    return ((m.lastScore - m.firstScore) / m.firstScore) * 100;
  });
  const averageImprovement = improvements.reduce((sum, i) => sum + i, 0) / improvements.length;

  return { averageFirstScore, averageLastScore, averageImprovement };
}

// Calculate XP per session
export function calculateXPPerSession(
  sessions: Array<{ xpEarned: number; completed: boolean }>
): number {
  const completedSessions = sessions.filter(s => s.completed);
  if (completedSessions.length === 0) return 0;

  const totalXP = completedSessions.reduce((sum, s) => sum + s.xpEarned, 0);
  return totalXP / completedSessions.length;
}

// Calculate skills per week
export function calculateSkillsPerWeek(
  sessions: Array<{ completedAt: string; completed: boolean }>,
  weeksToAnalyze: number = 4
): number {
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - (weeksToAnalyze * 7));

  const recentSessions = sessions.filter(s => {
    if (!s.completed || !s.completedAt) return false;
    return new Date(s.completedAt) >= startDate;
  });

  return recentSessions.length / weeksToAnalyze;
}

// Calculate rating distribution
export function calculateRatingDistribution(
  ratings: Array<{ rating: number }>
): Record<number, number> {
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  ratings.forEach(r => {
    if (r.rating >= 1 && r.rating <= 5) {
      distribution[r.rating]++;
    }
  });

  return distribution;
}

// Get all metrics aggregated
export function getAggregatedMetrics(
  sessions: Array<{
    skillId: string;
    domain: string;
    isFirstSkill: boolean;
    completed: boolean;
    completedAt?: string;
    durationMinutes: number;
    xpEarned: number;
    rating?: number;
    firstPromptScore?: number;
    lastPromptScore?: number;
  }>,
  userVisits: Array<{ userId: string; firstVisitDate: string; returnDates: string[] }>,
  startDate: Date,
  endDate: Date
): AggregatedMetrics {
  const filteredSessions = sessions.filter(s => {
    const sessionDate = s.completedAt ? new Date(s.completedAt) : new Date();
    return sessionDate >= startDate && sessionDate <= endDate;
  });

  const firstSkillCompletionRate = calculateFirstSkillCompletionRate(
    filteredSessions.map(s => ({ isFirstSkill: s.isFirstSkill, completed: s.completed }))
  );

  const averageLearningDuration = calculateAverageLearningDuration(
    filteredSessions.map(s => ({ durationMinutes: s.durationMinutes, completed: s.completed }))
  );

  const retention = calculateRetentionMetrics(userVisits);

  const promptQualityMetrics = filteredSessions
    .filter(s => s.firstPromptScore !== undefined && s.lastPromptScore !== undefined)
    .map(s => ({
      firstScore: s.firstPromptScore!,
      lastScore: s.lastPromptScore!,
    }));

  const promptQualityImprovement = calculatePromptQualityImprovement(promptQualityMetrics);

  const xpPerSession = calculateXPPerSession(
    filteredSessions.map(s => ({ xpEarned: s.xpEarned, completed: s.completed }))
  );

  const skillsPerWeek = calculateSkillsPerWeek(
    filteredSessions.map(s => ({ completedAt: s.completedAt || '', completed: s.completed }))
  );

  const ratingDistribution = calculateRatingDistribution(
    filteredSessions.filter(s => s.rating !== undefined).map(s => ({ rating: s.rating! }))
  );

  return {
    firstSkillCompletionRate,
    averageLearningDuration,
    retention,
    promptQualityImprovement,
    xpPerSession,
    skillsPerWeek,
    ratingDistribution,
    period: {
      start: startDate.toISOString(),
      end: endDate.toISOString(),
    },
  };
}

// Format metric value for display
export function formatMetricValue(value: number, type: 'percentage' | 'minutes' | 'number'): string {
  switch (type) {
    case 'percentage':
      return `${value.toFixed(1)}%`;
    case 'minutes':
      return `${value.toFixed(1)}min`;
    case 'number':
      return value.toFixed(1);
    default:
      return value.toString();
  }
}

// Get metric description
export function getMetricDescription(metricKey: keyof AggregatedMetrics): string {
  const descriptions: Record<keyof AggregatedMetrics, string> = {
    firstSkillCompletionRate: 'Percentage of users who complete their first skill',
    averageLearningDuration: 'Average time spent per skill (in minutes)',
    retention: 'Return rate on day 1, 3, and 7 after first visit',
    promptQualityImprovement: 'Average improvement in prompt quality from first to last attempt',
    xpPerSession: 'Average XP earned per completed session',
    skillsPerWeek: 'Average number of skills completed per week',
    ratingDistribution: 'Distribution of user ratings (1-5 stars)',
    period: 'Time period for these metrics',
  };

  return descriptions[metricKey] || '';
}

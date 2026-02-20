// Adaptive Learning System
// Tracks user performance and adjusts difficulty/content recommendations

// ============================================
// Types and Interfaces
// ============================================

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type LearningStyle = 'visual' | 'auditory' | 'kinesthetic' | 'reading';

export interface PerformanceMetrics {
  accuracyRate: number; // 0-100 percentage
  averageResponseTime: number; // in seconds
  completionRate: number; // 0-100 percentage
  hintUsageRate: number; // 0-100 percentage
  totalAttempts: number;
  successfulAttempts: number;
  averageRetries: number;
  lastUpdated: Date;
}

export interface SkillPerformance {
  skillId: string;
  domain: string;
  difficulty: DifficultyLevel;
  metrics: PerformanceMetrics;
  learningStyleScores: Record<LearningStyle, number>;
  detectedStyle: LearningStyle | null;
  sessions: SessionRecord[];
  recommendations: string[];
  lastUpdated: Date;
}

export interface SessionRecord {
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  teachingStep: string;
  responseQuality: number; // 0-100
  timeSpent: number; // seconds
  hintsUsed: number;
  retryCount: number;
  completed: boolean;
}

export interface AdaptiveRecommendation {
  type: 'difficulty_up' | 'difficulty_down' | 'style_change' | 'practice_more' | 'review' | 'continue';
  reason: string;
  suggestedDifficulty?: DifficultyLevel;
  suggestedContent?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface LearningPreferences {
  preferredStyle: LearningStyle | null;
  preferredStyleConfidence: number;
  preferredDifficulty: DifficultyLevel;
  sessionLength: 'short' | 'medium' | 'long';
  hintPreference: 'always' | 'when_stuck' | 'never';
}

// ============================================
// Constants and Configuration
// ============================================

const DIFFICULTY_THRESHOLDS = {
  // Accuracy thresholds for difficulty adjustment
  suggestHarder: 80, // > 80% accuracy suggests harder content
  suggestEasier: 50, // < 50% accuracy suggests easier content

  // Response time thresholds (in seconds)
  fastResponse: 30,
  slowResponse: 120,

  // Hint usage thresholds
  lowHintUsage: 20,
  highHintUsage: 60,

  // Minimum attempts before making recommendations
  minAttemptsForRecommendation: 3,
};

const LEARNING_STYLE_INDICATORS: Record<LearningStyle, {
  keywords: string[];
  behaviors: string[];
  contentPreferences: string[];
}> = {
  visual: {
    keywords: ['show', 'see', 'look', 'diagram', 'chart', 'visual', 'image', 'graph'],
    behaviors: ['prefers_demos', 'likes_comparisons', 'requests_examples'],
    contentPreferences: ['bad_good_comparison', 'charts', 'diagrams'],
  },
  auditory: {
    keywords: ['hear', 'listen', 'speak', 'explain', 'tell', 'discuss'],
    behaviors: ['uses_voice', 'asks_for_verbal', 'prefers_conversation'],
    contentPreferences: ['verbal_explanations', 'discussions', 'voice_interaction'],
  },
  kinesthetic: {
    keywords: ['try', 'do', 'practice', 'hands-on', 'build', 'create', 'experiment'],
    behaviors: ['skips_theory', 'wants_practice', 'hands_on'],
    contentPreferences: ['practice_exercises', 'interactive_demos', 'code_sandbox'],
  },
  reading: {
    keywords: ['read', 'text', 'article', 'document', 'detailed', 'comprehensive'],
    behaviors: ['reads_carefully', 'wants_details', 'takes_notes'],
    contentPreferences: ['detailed_explanations', 'takeaway_cards', 'documentation'],
  },
};

// ============================================
// Performance Tracking Functions
// ============================================

export function createEmptyMetrics(): PerformanceMetrics {
  return {
    accuracyRate: 0,
    averageResponseTime: 0,
    completionRate: 0,
    hintUsageRate: 0,
    totalAttempts: 0,
    successfulAttempts: 0,
    averageRetries: 0,
    lastUpdated: new Date(),
  };
}

export function createEmptySkillPerformance(skillId: string, domain: string): SkillPerformance {
  return {
    skillId,
    domain,
    difficulty: 'beginner',
    metrics: createEmptyMetrics(),
    learningStyleScores: {
      visual: 0,
      auditory: 0,
      kinesthetic: 0,
      reading: 0,
    },
    detectedStyle: null,
    sessions: [],
    recommendations: [],
    lastUpdated: new Date(),
  };
}

export function recordSession(
  skillPerformance: SkillPerformance,
  session: SessionRecord
): SkillPerformance {
  const updatedSessions = [...skillPerformance.sessions, session];
  const metrics = calculateMetrics(updatedSessions);

  return {
    ...skillPerformance,
    sessions: updatedSessions,
    metrics,
    lastUpdated: new Date(),
  };
}

export function calculateMetrics(sessions: SessionRecord[]): PerformanceMetrics {
  if (sessions.length === 0) {
    return createEmptyMetrics();
  }

  const totalAttempts = sessions.length;
  const successfulAttempts = sessions.filter(s => s.completed && s.responseQuality >= 70).length;
  const totalRetries = sessions.reduce((sum, s) => sum + s.retryCount, 0);
  const totalTime = sessions.reduce((sum, s) => sum + s.timeSpent, 0);
  const totalHints = sessions.reduce((sum, s) => sum + s.hintsUsed, 0);
  const completedSessions = sessions.filter(s => s.completed).length;

  return {
    accuracyRate: totalAttempts > 0 ? (successfulAttempts / totalAttempts) * 100 : 0,
    averageResponseTime: totalAttempts > 0 ? totalTime / totalAttempts : 0,
    completionRate: totalAttempts > 0 ? (completedSessions / totalAttempts) * 100 : 0,
    hintUsageRate: totalAttempts > 0 ? (totalHints / totalAttempts) * 100 : 0,
    totalAttempts,
    successfulAttempts,
    averageRetries: totalAttempts > 0 ? totalRetries / totalAttempts : 0,
    lastUpdated: new Date(),
  };
}

// ============================================
// Difficulty Adjustment Algorithm
// ============================================

export function calculateRecommendedDifficulty(
  metrics: PerformanceMetrics,
  currentDifficulty: DifficultyLevel
): AdaptiveRecommendation {
  const { accuracyRate, averageResponseTime, hintUsageRate, totalAttempts } = metrics;

  // Need minimum attempts before making recommendations
  if (totalAttempts < DIFFICULTY_THRESHOLDS.minAttemptsForRecommendation) {
    return {
      type: 'continue',
      reason: 'Need more data points to make accurate recommendations',
      priority: 'low',
    };
  }

  // High accuracy - suggest harder content
  if (accuracyRate > DIFFICULTY_THRESHOLDS.suggestHarder) {
    if (currentDifficulty === 'beginner') {
      return {
        type: 'difficulty_up',
        reason: `Accuracy rate of ${accuracyRate.toFixed(1)}% suggests readiness for intermediate content`,
        suggestedDifficulty: 'intermediate',
        priority: 'high',
      };
    }
    if (currentDifficulty === 'intermediate') {
      return {
        type: 'difficulty_up',
        reason: `Accuracy rate of ${accuracyRate.toFixed(1)}% suggests readiness for advanced content`,
        suggestedDifficulty: 'advanced',
        priority: 'high',
      };
    }
    // Already at advanced - suggest exploring new skills
    return {
      type: 'continue',
      reason: 'Excellent performance! Consider exploring new skills or domains',
      priority: 'low',
    };
  }

  // Low accuracy - suggest easier content
  if (accuracyRate < DIFFICULTY_THRESHOLDS.suggestEasier) {
    if (currentDifficulty === 'advanced') {
      return {
        type: 'difficulty_down',
        reason: `Accuracy rate of ${accuracyRate.toFixed(1)}% suggests intermediate content may be more appropriate`,
        suggestedDifficulty: 'intermediate',
        priority: 'high',
      };
    }
    if (currentDifficulty === 'intermediate') {
      return {
        type: 'difficulty_down',
        reason: `Accuracy rate of ${accuracyRate.toFixed(1)}% suggests beginner content may help build foundations`,
        suggestedDifficulty: 'beginner',
        priority: 'high',
      };
    }
    // Already at beginner - suggest more practice
    return {
      type: 'practice_more',
      reason: 'Additional practice recommended to strengthen foundations',
      suggestedContent: 'review_basics',
      priority: 'medium',
    };
  }

  // Moderate accuracy - check other factors
  if (hintUsageRate > DIFFICULTY_THRESHOLDS.highHintUsage) {
    return {
      type: 'review',
      reason: 'High hint usage suggests concepts may need reinforcement',
      suggestedContent: 'concept_review',
      priority: 'medium',
    };
  }

  if (averageResponseTime > DIFFICULTY_THRESHOLDS.slowResponse) {
    return {
      type: 'practice_more',
      reason: 'Response times suggest concepts may need more practice',
      priority: 'low',
    };
  }

  return {
    type: 'continue',
    reason: 'Performance is on track. Keep up the good work!',
    priority: 'low',
  };
}

// ============================================
// Learning Style Detection
// ============================================

export function detectLearningStyle(
  sessions: SessionRecord[],
  userInteractions: UserInteraction[]
): { style: LearningStyle; confidence: number } {
  const styleScores: Record<LearningStyle, number> = {
    visual: 0,
    auditory: 0,
    kinesthetic: 0,
    reading: 0,
  };

  // Analyze user interactions for style indicators
  for (const interaction of userInteractions) {
    const text = interaction.content.toLowerCase();

    for (const [style, indicators] of Object.entries(LEARNING_STYLE_INDICATORS)) {
      // Check for keyword matches
      const keywordMatches = indicators.keywords.filter(kw => text.includes(kw)).length;
      styleScores[style as LearningStyle] += keywordMatches * 2;

      // Check for behavior matches
      const behaviorMatches = indicators.behaviors.filter(b =>
        interaction.behaviors?.includes(b)
      ).length;
      styleScores[style as LearningStyle] += behaviorMatches * 3;
    }
  }

  // Analyze session patterns
  const completedWithVisuals = sessions.filter(s =>
    s.completed && s.timeSpent < 60 // Quick completion with visual aids
  ).length;
  styleScores.visual += completedWithVisuals;

  const practiceSessions = sessions.filter(s =>
    s.teachingStep === 'practice' && s.completed
  ).length;
  styleScores.kinesthetic += practiceSessions * 2;

  // Find dominant style
  let maxScore = 0;
  let dominantStyle: LearningStyle = 'visual';
  let totalScore = 0;

  for (const [style, score] of Object.entries(styleScores)) {
    totalScore += score;
    if (score > maxScore) {
      maxScore = score;
      dominantStyle = style as LearningStyle;
    }
  }

  const confidence = totalScore > 0 ? (maxScore / totalScore) * 100 : 0;

  return { style: dominantStyle, confidence };
}

export interface UserInteraction {
  id: string;
  content: string;
  type: 'message' | 'hint_request' | 'voice' | 'code';
  behaviors?: string[];
  timestamp: Date;
}

// ============================================
// Content Adaptation Suggestions
// ============================================

export function getContentAdaptation(
  style: LearningStyle,
  skillId: string
): ContentAdaptation {
  const baseAdaptation: ContentAdaptation = {
    style,
    preferredFormats: [],
    suggestedApproach: '',
    examplePreference: '',
  };

  switch (style) {
    case 'visual':
      return {
        ...baseAdaptation,
        preferredFormats: ['bad_good_comparison', 'charts', 'diagrams', 'visual_examples'],
        suggestedApproach: 'Use visual comparisons and diagrams to explain concepts',
        examplePreference: 'Show before/after examples and visual demonstrations',
      };
    case 'auditory':
      return {
        ...baseAdaptation,
        preferredFormats: ['verbal_explanations', 'voice_interaction', 'discussions'],
        suggestedApproach: 'Explain concepts verbally and encourage discussion',
        examplePreference: 'Use voice features and conversational explanations',
      };
    case 'kinesthetic':
      return {
        ...baseAdaptation,
        preferredFormats: ['practice_exercises', 'interactive_demos', 'code_sandbox'],
        suggestedApproach: 'Focus on hands-on practice and interactive exercises',
        examplePreference: 'Jump to practice quickly with real examples to try',
      };
    case 'reading':
      return {
        ...baseAdaptation,
        preferredFormats: ['detailed_explanations', 'takeaway_cards', 'documentation'],
        suggestedApproach: 'Provide comprehensive written explanations',
        examplePreference: 'Include detailed written guides and reference materials',
      };
    default:
      return baseAdaptation;
  }
}

export interface ContentAdaptation {
  style: LearningStyle;
  preferredFormats: string[];
  suggestedApproach: string;
  examplePreference: string;
}

// ============================================
// Performance Analysis Utilities
// ============================================

export function analyzePerformanceTrend(
  sessions: SessionRecord[]
): 'improving' | 'declining' | 'stable' {
  if (sessions.length < 3) {
    return 'stable';
  }

  // Get last 5 sessions for trend analysis
  const recentSessions = sessions.slice(-5);
  const olderSessions = sessions.slice(-10, -5);

  if (olderSessions.length === 0) {
    return 'stable';
  }

  const recentAvg = recentSessions.reduce((sum, s) => sum + s.responseQuality, 0) / recentSessions.length;
  const olderAvg = olderSessions.reduce((sum, s) => sum + s.responseQuality, 0) / olderSessions.length;

  const difference = recentAvg - olderAvg;

  if (difference > 10) return 'improving';
  if (difference < -10) return 'declining';
  return 'stable';
}

export function getPerformanceSummary(metrics: PerformanceMetrics): PerformanceSummary {
  const strengths: string[] = [];
  const improvements: string[] = [];

  // Analyze accuracy
  if (metrics.accuracyRate >= 80) {
    strengths.push('High accuracy in responses');
  } else if (metrics.accuracyRate < 50) {
    improvements.push('Focus on accuracy improvement');
  }

  // Analyze response time
  if (metrics.averageResponseTime < DIFFICULTY_THRESHOLDS.fastResponse) {
    strengths.push('Quick response time');
  } else if (metrics.averageResponseTime > DIFFICULTY_THRESHOLDS.slowResponse) {
    improvements.push('Work on response efficiency');
  }

  // Analyze hint usage
  if (metrics.hintUsageRate < DIFFICULTY_THRESHOLDS.lowHintUsage) {
    strengths.push('Strong independent problem-solving');
  } else if (metrics.hintUsageRate > DIFFICULTY_THRESHOLDS.highHintUsage) {
    improvements.push('Practice more without hints');
  }

  // Analyze completion
  if (metrics.completionRate >= 90) {
    strengths.push('Excellent task completion');
  } else if (metrics.completionRate < 70) {
    improvements.push('Focus on completing exercises');
  }

  return {
    overallScore: calculateOverallScore(metrics),
    strengths,
    improvements,
    trend: 'stable', // Will be set by caller with actual trend
  };
}

export interface PerformanceSummary {
  overallScore: number;
  strengths: string[];
  improvements: string[];
  trend: 'improving' | 'declining' | 'stable';
}

export function calculateOverallScore(metrics: PerformanceMetrics): number {
  const weights = {
    accuracy: 0.4,
    completion: 0.25,
    timeEfficiency: 0.15,
    hintUsage: 0.2,
  };

  // Time efficiency score (faster = better, capped at 100)
  const timeScore = Math.min(100, (DIFFICULTY_THRESHOLDS.slowResponse / Math.max(1, metrics.averageResponseTime)) * 50);

  // Hint usage score (fewer hints = better)
  const hintScore = Math.max(0, 100 - metrics.hintUsageRate);

  const overallScore =
    metrics.accuracyRate * weights.accuracy +
    metrics.completionRate * weights.completion +
    timeScore * weights.timeEfficiency +
    hintScore * weights.hintUsage;

  return Math.round(overallScore);
}

// ============================================
// Recommendation Generator
// ============================================

export function generateRecommendations(
  skillPerformance: SkillPerformance,
  userInteractions: UserInteraction[]
): AdaptiveRecommendation[] {
  const recommendations: AdaptiveRecommendation[] = [];

  // Difficulty recommendation
  const difficultyRec = calculateRecommendedDifficulty(
    skillPerformance.metrics,
    skillPerformance.difficulty
  );
  recommendations.push(difficultyRec);

  // Style-based recommendations
  if (skillPerformance.detectedStyle) {
    const adaptation = getContentAdaptation(skillPerformance.detectedStyle, skillPerformance.skillId);
    recommendations.push({
      type: 'style_change',
      reason: `Based on your learning patterns, we recommend ${adaptation.suggestedApproach}`,
      suggestedContent: adaptation.preferredFormats[0],
      priority: 'medium',
    });
  }

  // Practice recommendations based on trend
  const trend = analyzePerformanceTrend(skillPerformance.sessions);
  if (trend === 'declining') {
    recommendations.push({
      type: 'review',
      reason: 'Recent performance suggests a review of core concepts would help',
      suggestedContent: 'concept_review',
      priority: 'high',
    });
  }

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return recommendations;
}

// ============================================
// Adaptive Learning Manager Class
// ============================================

export class AdaptiveLearningManager {
  private skillPerformances: Map<string, SkillPerformance> = new Map();
  private userInteractions: UserInteraction[] = [];
  private preferences: LearningPreferences;

  constructor() {
    this.preferences = {
      preferredStyle: null,
      preferredStyleConfidence: 0,
      preferredDifficulty: 'beginner',
      sessionLength: 'medium',
      hintPreference: 'when_stuck',
    };
  }

  // Record a learning session
  recordSession(skillId: string, domain: string, session: SessionRecord): void {
    let performance = this.skillPerformances.get(skillId);
    if (!performance) {
      performance = createEmptySkillPerformance(skillId, domain);
    }
    performance = recordSession(performance, session);
    performance = this.updateDetectedStyle(performance);
    this.skillPerformances.set(skillId, performance);
  }

  // Record a user interaction
  recordInteraction(interaction: UserInteraction): void {
    this.userInteractions.push(interaction);

    // Limit stored interactions
    if (this.userInteractions.length > 100) {
      this.userInteractions = this.userInteractions.slice(-100);
    }

    // Update detected style for all active skills
    this.skillPerformances.forEach((performance, skillId) => {
      performance = this.updateDetectedStyle(performance);
      this.skillPerformances.set(skillId, performance);
    });
  }

  // Update detected learning style
  private updateDetectedStyle(performance: SkillPerformance): SkillPerformance {
    const { style, confidence } = detectLearningStyle(
      performance.sessions,
      this.userInteractions
    );

    performance.detectedStyle = style;
    performance.learningStyleScores = {
      ...performance.learningStyleScores,
      [style]: performance.learningStyleScores[style] + confidence / 100,
    };

    // Update global preferences if confidence is high
    if (confidence > 50 && confidence > this.preferences.preferredStyleConfidence) {
      this.preferences.preferredStyle = style;
      this.preferences.preferredStyleConfidence = confidence;
    }

    return performance;
  }

  // Get performance for a skill
  getSkillPerformance(skillId: string): SkillPerformance | undefined {
    return this.skillPerformances.get(skillId);
  }

  // Get all performances
  getAllPerformances(): SkillPerformance[] {
    return Array.from(this.skillPerformances.values());
  }

  // Get recommendations for a skill
  getRecommendations(skillId: string): AdaptiveRecommendation[] {
    const performance = this.skillPerformances.get(skillId);
    if (!performance) {
      return [{
        type: 'continue',
        reason: 'Start learning to receive personalized recommendations',
        priority: 'low',
      }];
    }
    return generateRecommendations(performance, this.userInteractions);
  }

  // Get user preferences
  getPreferences(): LearningPreferences {
    return { ...this.preferences };
  }

  // Update preferences
  updatePreferences(updates: Partial<LearningPreferences>): void {
    this.preferences = { ...this.preferences, ...updates };
  }

  // Get overall performance summary
  getOverallSummary(): PerformanceSummary {
    const allMetrics = Array.from(this.skillPerformances.values())
      .map(p => p.metrics);

    if (allMetrics.length === 0) {
      return {
        overallScore: 0,
        strengths: ['Start your learning journey!'],
        improvements: [],
        trend: 'stable',
      };
    }

    const totalAttempts = allMetrics.reduce((sum, m) => sum + m.totalAttempts, 0);
    const avgAccuracy = allMetrics.reduce((sum, m) => sum + m.accuracyRate, 0) / allMetrics.length;
    const avgCompletion = allMetrics.reduce((sum, m) => sum + m.completionRate, 0) / allMetrics.length;
    const avgTime = allMetrics.reduce((sum, m) => sum + m.averageResponseTime, 0) / allMetrics.length;
    const avgHints = allMetrics.reduce((sum, m) => sum + m.hintUsageRate, 0) / allMetrics.length;

    const combinedMetrics: PerformanceMetrics = {
      accuracyRate: avgAccuracy,
      averageResponseTime: avgTime,
      completionRate: avgCompletion,
      hintUsageRate: avgHints,
      totalAttempts,
      successfulAttempts: allMetrics.reduce((sum, m) => sum + m.successfulAttempts, 0),
      averageRetries: allMetrics.reduce((sum, m) => sum + m.averageRetries, 0) / allMetrics.length,
      lastUpdated: new Date(),
    };

    const summary = getPerformanceSummary(combinedMetrics);

    // Calculate trend from all sessions
    const allSessions = Array.from(this.skillPerformances.values())
      .flatMap(p => p.sessions);
    summary.trend = analyzePerformanceTrend(allSessions);

    return summary;
  }

  // Serialize for storage
  serialize(): string {
    return JSON.stringify({
      skillPerformances: Array.from(this.skillPerformances.entries()),
      userInteractions: this.userInteractions.slice(-50),
      preferences: this.preferences,
    });
  }

  // Deserialize from storage
  static deserialize(data: string): AdaptiveLearningManager {
    const manager = new AdaptiveLearningManager();
    try {
      const parsed = JSON.parse(data);
      manager.skillPerformances = new Map(parsed.skillPerformances || []);
      manager.userInteractions = parsed.userInteractions || [];
      manager.preferences = parsed.preferences || manager.preferences;
    } catch (e) {
      console.error('Failed to deserialize AdaptiveLearningManager:', e);
    }
    return manager;
  }
}

// Export singleton instance
export const adaptiveLearningManager = new AdaptiveLearningManager();

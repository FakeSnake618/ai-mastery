'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  DifficultyLevel,
  LearningStyle,
  PerformanceMetrics,
  AdaptiveRecommendation,
  LearningPreferences,
  SkillPerformance,
  AdaptiveLearningManager,
  adaptiveLearningManager,
  calculateOverallScore,
  analyzePerformanceTrend,
  getPerformanceSummary,
  PerformanceSummary,
} from '@/lib/adaptiveLearning';
import { useAppStore } from '@/lib/store';

interface AdaptiveLearningPanelProps {
  onClose: () => void;
  skillId?: string;
}

// Style icons and labels
const LEARNING_STYLE_INFO: Record<LearningStyle, { icon: string; label: string; color: string; description: string }> = {
  visual: {
    icon: '👁️',
    label: 'Visual Learner',
    color: 'text-blue-500',
    description: 'You learn best through diagrams, charts, and visual comparisons',
  },
  auditory: {
    icon: '👂',
    label: 'Auditory Learner',
    color: 'text-purple-500',
    description: 'You learn best through verbal explanations and discussions',
  },
  kinesthetic: {
    icon: '🤲',
    label: 'Kinesthetic Learner',
    color: 'text-green-500',
    description: 'You learn best through hands-on practice and interactive exercises',
  },
  reading: {
    icon: '📖',
    label: 'Reading/Writing Learner',
    color: 'text-orange-500',
    description: 'You learn best through detailed text and written materials',
  },
};

// Difficulty level info
const DIFFICULTY_INFO: Record<DifficultyLevel, { icon: string; label: string; color: string; bgClass: string }> = {
  beginner: {
    icon: '🌱',
    label: 'Beginner',
    color: 'text-green-600',
    bgClass: 'bg-green-100',
  },
  intermediate: {
    icon: '🌿',
    label: 'Intermediate',
    color: 'text-yellow-600',
    bgClass: 'bg-yellow-100',
  },
  advanced: {
    icon: '🌳',
    label: 'Advanced',
    color: 'text-red-600',
    bgClass: 'bg-red-100',
  },
};

export default function AdaptiveLearningPanel({ onClose, skillId }: AdaptiveLearningPanelProps) {
  const { user, currentSkillId } = useAppStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'recommendations' | 'settings'>('overview');
  const [skillPerformances, setSkillPerformances] = useState<SkillPerformance[]>([]);
  const [preferences, setPreferences] = useState<LearningPreferences | null>(null);
  const [overallSummary, setOverallSummary] = useState<PerformanceSummary | null>(null);
  const [recommendations, setRecommendations] = useState<AdaptiveRecommendation[]>([]);

  const targetSkillId = skillId || currentSkillId;

  // Load data from adaptive learning manager
  useEffect(() => {
    const loadData = () => {
      // Load from localStorage
      const stored = localStorage.getItem('adaptive_learning_data');
      if (stored) {
        try {
          const manager = AdaptiveLearningManager.deserialize(stored);
          setSkillPerformances(manager.getAllPerformances());
          setPreferences(manager.getPreferences());
          setOverallSummary(manager.getOverallSummary());

          if (targetSkillId) {
            setRecommendations(manager.getRecommendations(targetSkillId));
          }
        } catch (e) {
          console.error('Failed to load adaptive learning data:', e);
        }
      }
    };

    loadData();

    // Listen for storage changes
    const handleStorageChange = () => loadData();
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [targetSkillId]);

  // Calculate current skill performance
  const currentSkillPerformance = useMemo(() => {
    if (!targetSkillId) return null;
    return skillPerformances.find(p => p.skillId === targetSkillId);
  }, [skillPerformances, targetSkillId]);

  // Get current difficulty level based on experience
  const currentDifficulty: DifficultyLevel = useMemo(() => {
    return user.profile.ai_experience || 'beginner';
  }, [user.profile.ai_experience]);

  // Handle preference update
  const handleUpdatePreference = (key: keyof LearningPreferences, value: unknown) => {
    const stored = localStorage.getItem('adaptive_learning_data');
    if (stored) {
      const manager = AdaptiveLearningManager.deserialize(stored);
      manager.updatePreferences({ [key]: value });
      localStorage.setItem('adaptive_learning_data', manager.serialize());
      setPreferences(manager.getPreferences());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🧠</span>
            <div>
              <h2 className="font-bold text-white text-lg">Adaptive Learning System</h2>
              <p className="text-white/80 text-sm">Personalized learning recommendations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'metrics', label: 'Metrics', icon: '📈' },
            { id: 'recommendations', label: 'Recommendations', icon: '💡' },
            { id: 'settings', label: 'Settings', icon: '⚙️' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-indigo-600 bg-white border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6" style={{ maxHeight: 'calc(90vh - 180px)' }}>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Current Difficulty Level */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span>🎯</span> Current Difficulty Level
                </h3>
                <div className="flex items-center gap-4">
                  <div className={`px-6 py-4 rounded-xl ${DIFFICULTY_INFO[currentDifficulty].bgClass}`}>
                    <div className="text-3xl mb-1">{DIFFICULTY_INFO[currentDifficulty].icon}</div>
                    <div className={`font-bold ${DIFFICULTY_INFO[currentDifficulty].color}`}>
                      {DIFFICULTY_INFO[currentDifficulty].label}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-600 mb-2">Difficulty Progression</div>
                    <div className="flex gap-2">
                      {(['beginner', 'intermediate', 'advanced'] as DifficultyLevel[]).map((level, idx) => (
                        <div
                          key={level}
                          className={`flex-1 h-2 rounded-full ${
                            idx <= ['beginner', 'intermediate', 'advanced'].indexOf(currentDifficulty)
                              ? 'bg-indigo-500'
                              : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Beginner</span>
                      <span>Intermediate</span>
                      <span>Advanced</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Learning Style Detection */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span>🎨</span> Detected Learning Style
                </h3>
                {preferences?.preferredStyle ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="text-4xl">
                        {LEARNING_STYLE_INFO[preferences.preferredStyle].icon}
                      </div>
                      <div>
                        <div className={`font-bold text-lg ${LEARNING_STYLE_INFO[preferences.preferredStyle].color}`}>
                          {LEARNING_STYLE_INFO[preferences.preferredStyle].label}
                        </div>
                        <div className="text-sm text-gray-600">
                          {LEARNING_STYLE_INFO[preferences.preferredStyle].description}
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Detection Confidence</span>
                        <span className="font-medium">{preferences.preferredStyleConfidence.toFixed(0)}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 transition-all duration-500"
                          style={{ width: `${preferences.preferredStyleConfidence}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-4xl mb-2">🔍</div>
                    <p>Continue learning to detect your preferred learning style</p>
                  </div>
                )}
              </div>

              {/* Overall Performance Summary */}
              {overallSummary && (
                <div className="bg-white rounded-2xl border border-gray-200 p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span>📈</span> Overall Performance
                  </h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-indigo-600">{overallSummary.overallScore}</div>
                      <div className="text-sm text-gray-600">Overall Score</div>
                    </div>
                    <div className="text-center">
                      <div className={`text-4xl ${
                        overallSummary.trend === 'improving' ? 'text-green-500' :
                        overallSummary.trend === 'declining' ? 'text-red-500' : 'text-gray-500'
                      }`}>
                        {overallSummary.trend === 'improving' ? '📈' :
                         overallSummary.trend === 'declining' ? '📉' : '➡️'}
                      </div>
                      <div className="text-sm text-gray-600 capitalize">{overallSummary.trend}</div>
                    </div>
                  </div>
                  {overallSummary.strengths.length > 0 && (
                    <div className="mb-3">
                      <div className="text-sm font-medium text-green-700 mb-1">Strengths</div>
                      <ul className="text-sm text-green-600 space-y-1">
                        {overallSummary.strengths.map((s, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span>✓</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {overallSummary.improvements.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-amber-700 mb-1">Areas for Improvement</div>
                      <ul className="text-sm text-amber-600 space-y-1">
                        {overallSummary.improvements.map((s, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span>→</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Metrics Tab */}
          {activeTab === 'metrics' && (
            <div className="space-y-6">
              {currentSkillPerformance ? (
                <>
                  {/* Performance Metrics for Current Skill */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <span>📊</span> Performance Metrics - {currentSkillPerformance.skillId}
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <MetricCard
                        label="Accuracy Rate"
                        value={`${currentSkillPerformance.metrics.accuracyRate.toFixed(1)}%`}
                        icon="🎯"
                        color="blue"
                        progress={currentSkillPerformance.metrics.accuracyRate}
                      />
                      <MetricCard
                        label="Completion Rate"
                        value={`${currentSkillPerformance.metrics.completionRate.toFixed(1)}%`}
                        icon="✅"
                        color="green"
                        progress={currentSkillPerformance.metrics.completionRate}
                      />
                      <MetricCard
                        label="Avg Response Time"
                        value={`${currentSkillPerformance.metrics.averageResponseTime.toFixed(0)}s`}
                        icon="⏱️"
                        color="purple"
                      />
                      <MetricCard
                        label="Hint Usage"
                        value={`${currentSkillPerformance.metrics.hintUsageRate.toFixed(1)}%`}
                        icon="💡"
                        color="amber"
                        progress={100 - currentSkillPerformance.metrics.hintUsageRate}
                        progressLabel="Independence"
                      />
                    </div>
                  </div>

                  {/* Session Statistics */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <span>📝</span> Session Statistics
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-gray-50 rounded-xl">
                        <div className="text-2xl font-bold text-gray-800">
                          {currentSkillPerformance.metrics.totalAttempts}
                        </div>
                        <div className="text-sm text-gray-600">Total Attempts</div>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-xl">
                        <div className="text-2xl font-bold text-green-600">
                          {currentSkillPerformance.metrics.successfulAttempts}
                        </div>
                        <div className="text-sm text-gray-600">Successful</div>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-xl">
                        <div className="text-2xl font-bold text-amber-600">
                          {currentSkillPerformance.metrics.averageRetries.toFixed(1)}
                        </div>
                        <div className="text-sm text-gray-600">Avg Retries</div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <div className="text-5xl mb-4">📊</div>
                  <p className="text-lg font-medium">No skill selected</p>
                  <p className="text-sm">Select a skill to view detailed metrics</p>
                </div>
              )}

              {/* All Skills Performance */}
              {skillPerformances.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-200 p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span>📚</span> All Skills Performance
                  </h3>
                  <div className="space-y-3">
                    {skillPerformances.map((perf) => (
                      <div
                        key={perf.skillId}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            DIFFICULTY_INFO[perf.difficulty].bgClass
                          } ${DIFFICULTY_INFO[perf.difficulty].color}`}>
                            {perf.difficulty}
                          </span>
                          <span className="font-medium">{perf.skillId}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-sm text-gray-600">
                            <span className="font-medium text-indigo-600">
                              {perf.metrics.accuracyRate.toFixed(0)}%
                            </span>
                            {' '}accuracy
                          </div>
                          <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-500"
                              style={{ width: `${perf.metrics.accuracyRate}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recommendations Tab */}
          {activeTab === 'recommendations' && (
            <div className="space-y-6">
              {recommendations.length > 0 ? (
                <>
                  {/* Recommendations List */}
                  <div className="space-y-4">
                    {recommendations.map((rec, idx) => (
                      <div
                        key={idx}
                        className={`bg-white rounded-xl border p-4 ${
                          rec.priority === 'high' ? 'border-red-200 bg-red-50' :
                          rec.priority === 'medium' ? 'border-amber-200 bg-amber-50' :
                          'border-gray-200'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`text-2xl ${
                            rec.type === 'difficulty_up' ? '📈' :
                            rec.type === 'difficulty_down' ? '📉' :
                            rec.type === 'style_change' ? '🎨' :
                            rec.type === 'practice_more' ? '💪' :
                            rec.type === 'review' ? '🔄' : '✅'
                          }`}>
                            {rec.type === 'difficulty_up' ? '📈' :
                             rec.type === 'difficulty_down' ? '📉' :
                             rec.type === 'style_change' ? '🎨' :
                             rec.type === 'practice_more' ? '💪' :
                             rec.type === 'review' ? '🔄' : '✅'}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-gray-800 capitalize">
                                {rec.type.replace('_', ' ')}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                rec.priority === 'high' ? 'bg-red-100 text-red-700' :
                                rec.priority === 'medium' ? 'bg-amber-100 text-amber-700' :
                                'bg-gray-100 text-gray-600'
                              }`}>
                                {rec.priority}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600">{rec.reason}</p>
                            {rec.suggestedDifficulty && (
                              <div className="mt-2 text-sm">
                                <span className="text-gray-500">Suggested level: </span>
                                <span className={`font-medium ${DIFFICULTY_INFO[rec.suggestedDifficulty].color}`}>
                                  {DIFFICULTY_INFO[rec.suggestedDifficulty].label}
                                </span>
                              </div>
                            )}
                            {rec.suggestedContent && (
                              <div className="mt-2 text-sm">
                                <span className="text-gray-500">Suggested content: </span>
                                <span className="font-medium text-indigo-600">{rec.suggestedContent}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Next Steps */}
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-200">
                    <h3 className="font-semibold text-indigo-800 mb-3 flex items-center gap-2">
                      <span>🚀</span> Recommended Next Steps
                    </h3>
                    <ul className="space-y-2">
                      {recommendations
                        .filter(r => r.priority === 'high')
                        .slice(0, 3)
                        .map((rec, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm text-indigo-700">
                            <span className="w-6 h-6 rounded-full bg-indigo-200 flex items-center justify-center text-xs font-medium">
                              {idx + 1}
                            </span>
                            {rec.reason}
                          </li>
                        ))}
                      {recommendations.filter(r => r.priority === 'high').length === 0 && (
                        <li className="text-sm text-indigo-700">
                          Keep up the great work! Continue with your current learning path.
                        </li>
                      )}
                    </ul>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <div className="text-5xl mb-4">💡</div>
                  <p className="text-lg font-medium">No recommendations yet</p>
                  <p className="text-sm">Complete more learning sessions to get personalized recommendations</p>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Learning Preferences */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span>⚙️</span> Learning Preferences
                </h3>
                <div className="space-y-4">
                  {/* Session Length */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preferred Session Length
                    </label>
                    <div className="flex gap-2">
                      {(['short', 'medium', 'long'] as const).map((length) => (
                        <button
                          key={length}
                          onClick={() => handleUpdatePreference('sessionLength', length)}
                          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            preferences?.sessionLength === length
                              ? 'bg-indigo-500 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {length === 'short' ? '⏱️ Short (5-10 min)' :
                           length === 'medium' ? '⏰ Medium (15-20 min)' :
                           '📚 Long (30+ min)'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hint Preference */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hint Preference
                    </label>
                    <div className="flex gap-2">
                      {([
                        { value: 'always', label: 'Always Show', icon: '💡' },
                        { value: 'when_stuck', label: 'When Stuck', icon: '🤔' },
                        { value: 'never', label: 'Never', icon: '🚫' },
                      ] as const).map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleUpdatePreference('hintPreference', option.value)}
                          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            preferences?.hintPreference === option.value
                              ? 'bg-indigo-500 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {option.icon} {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual Style Override */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Learning Style Override
                    </label>
                    <select
                      value={preferences?.preferredStyle || ''}
                      onChange={(e) => handleUpdatePreference('preferredStyle', e.target.value as LearningStyle)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="">Auto-detect</option>
                      {Object.entries(LEARNING_STYLE_INFO).map(([key, info]) => (
                        <option key={key} value={key}>
                          {info.icon} {info.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Manual Difficulty Override */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Difficulty Level Override
                    </label>
                    <select
                      value={preferences?.preferredDifficulty || currentDifficulty}
                      onChange={(e) => handleUpdatePreference('preferredDifficulty', e.target.value as DifficultyLevel)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      {Object.entries(DIFFICULTY_INFO).map(([key, info]) => (
                        <option key={key} value={key}>
                          {info.icon} {info.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Reset Data */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span>🗑️</span> Data Management
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Reset your adaptive learning data to start fresh. This will clear all performance metrics and recommendations.
                </p>
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to reset all adaptive learning data?')) {
                      localStorage.removeItem('adaptive_learning_data');
                      setSkillPerformances([]);
                      setPreferences(null);
                      setOverallSummary(null);
                      setRecommendations([]);
                    }
                  }}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium"
                >
                  Reset Learning Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Metric Card Component
interface MetricCardProps {
  label: string;
  value: string;
  icon: string;
  color: 'blue' | 'green' | 'purple' | 'amber';
  progress?: number;
  progressLabel?: string;
}

function MetricCard({ label, value, icon, color, progress, progressLabel }: MetricCardProps) {
  const colorClasses = {
    blue: 'text-blue-600 bg-blue-50',
    green: 'text-green-600 bg-green-50',
    purple: 'text-purple-600 bg-purple-50',
    amber: 'text-amber-600 bg-amber-50',
  };

  const progressColorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    amber: 'bg-amber-500',
  };

  return (
    <div className={`p-4 rounded-xl ${colorClasses[color]}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{icon}</span>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {progress !== undefined && (
        <div className="mt-2">
          <div className="flex justify-between text-xs mb-1">
            <span>{progressLabel || label}</span>
            <span>{progress.toFixed(0)}%</span>
          </div>
          <div className="w-full h-1.5 bg-white/50 rounded-full overflow-hidden">
            <div
              className={`h-full ${progressColorClasses[color]} transition-all duration-500`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

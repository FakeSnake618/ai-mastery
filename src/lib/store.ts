import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import {
  UserProfile,
  ChatMessage,
  SkillStatus,
  TeachingStep,
} from '@/types';
import { SkillRecommendation, recommendNextSkill, RecommendationContext } from './skillRecommendation';
import { checkNewAchievements, AchievementStats, ACHIEVEMENTS } from './achievements';
import { addSkillToReview } from './spacedReview';
import {
  AdaptiveLearningManager,
  SessionRecord,
  UserInteraction,
  SkillPerformance,
  DifficultyLevel,
  LearningStyle,
  LearningPreferences,
  AdaptiveRecommendation,
} from './adaptiveLearning';

interface AppState {
  // User
  user: UserProfile;
  setUser: (user: UserProfile) => void;
  updateProfile: (profile: Partial<UserProfile['profile']>) => void;
  updateSkillStatus: (domain: string, skillId: string, status: SkillStatus) => void;
  addXP: (amount: number) => void;
  incrementPractice: () => void;
  updateStreak: () => void;
  checkDailyStreak: () => void;
  hasCompletedOnboarding: () => boolean;
  completeOnboarding: (profile: Partial<UserProfile['profile']>) => void;
  checkAndUnlockAchievements: () => string[]; // 返回新解锁的成就ID列表
  updateInferredProfile: (insights: { interests?: string[]; goals?: string[]; domains?: string[] }) => void;
  getRecommendedSkills: () => SkillRecommendation | null;
  incrementSessionCount: () => void;

  // Chat
  messages: ChatMessage[];
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;

  // Current Session
  currentTeacherId: string;
  setCurrentTeacher: (teacherId: string) => void;
  currentSkillId: string | null;
  setCurrentSkill: (skillId: string | null) => void;
  teachingStep: TeachingStep;
  setTeachingStep: (step: TeachingStep) => void;

  // UI State
  isTyping: boolean;
  setIsTyping: (typing: boolean) => void;
  showSkillTree: boolean;
  setShowSkillTree: (show: boolean) => void;
  showTeacherTransition: boolean;
  setShowTeacherTransition: (show: boolean) => void;
  pendingTeacherSwitch: { teacherId: string; skillId: string } | null;
  setPendingTeacherSwitch: (switch_data: { teacherId: string; skillId: string } | null) => void;

  // Adaptive Learning
  adaptiveLearningManager: AdaptiveLearningManager;
  recordAdaptiveSession: (skillId: string, domain: string, session: SessionRecord) => void;
  recordUserInteraction: (interaction: UserInteraction) => void;
  getSkillPerformance: (skillId: string) => SkillPerformance | undefined;
  getAllSkillPerformances: () => SkillPerformance[];
  getAdaptiveRecommendations: (skillId: string) => AdaptiveRecommendation[];
  getLearningPreferences: () => LearningPreferences;
  updateLearningPreferences: (preferences: Partial<LearningPreferences>) => void;
  getRecommendedDifficulty: (skillId: string) => DifficultyLevel;
}

const defaultUser: UserProfile = {
  user_id: uuidv4(),
  display_name: '学习者',
  profile: {
    occupation: '',
    ai_experience: 'beginner',
    learning_style: 'hands_on',
    communication_style: 'concise',
    pain_points: [],
    available_time: '15min',
    personality_tags: [],
    // Extended profile fields
    inferred_interests: [],
    learning_goals: [],
    preferred_domains: [],
  },
  progress: {
    // 每个域的第一个技能默认解锁 (in_progress 状态)
    prompting_basics: { pb_01: 'in_progress' },
    work_writing: { ww_01: 'locked' },
    learning: { la_01: 'locked' },
    data_analysis: { ds_01: 'locked' },
    ppt_making: { pp_01: 'locked' },
    automation: { ac_01: 'locked' },
  },
  stats: {
    total_skills_mastered: 0,
    total_practice_count: 0,
    streak_days: 0,
    xp: 0,
    session_count: 0,
    last_session_date: null,
  },
  achievements: [],
};

// 技能前置依赖关系
export const SKILL_PREREQUISITES: Record<string, string[]> = {
  // prompting_basics
  pb_01: [],                          // 建立AI思维模型 - 无前置
  pb_02: ['pb_01'],                   // 提示词四要素
  pb_03: ['pb_02'],                   // 角色设定与背景
  pb_04: ['pb_02'],                   // 约束与输出格式
  pb_05: ['pb_03', 'pb_04'],          // Few-shot示例
  pb_06: ['pb_05'],                   // 迭代式对话
  pb_07: ['pb_05'],                   // 自检清单/Rubric
  pb_08: ['pb_06'],                   // 事实核查意识
  pb_09: ['pb_06'],                   // 隐私与脱敏
  pb_10: ['pb_07', 'pb_08'],          // 工具化工作流
  pb_11: ['pb_08'],                   // 长文处理
  pb_12: ['pb_10', 'pb_11'],          // 个人提示词库

  // work_writing_ai
  ww_01: [],                          // 用AI理清表达
  ww_02: ['ww_01'],
  ww_03: ['ww_02'],
  ww_04: ['ww_02'],
  ww_05: ['ww_03', 'ww_04'],
  ww_06: ['ww_05'],
  ww_07: ['ww_05'],
  ww_08: ['ww_06'],
  ww_09: ['ww_06'],
  ww_10: ['ww_07', 'ww_08'],
  ww_11: ['ww_09'],
  ww_12: ['ww_10', 'ww_11'],

  // learning_with_ai
  la_01: [],
  la_02: ['la_01'],
  la_03: ['la_02'],
  la_04: ['la_02'],
  la_05: ['la_03', 'la_04'],
  la_06: ['la_05'],
  la_07: ['la_05'],
  la_08: ['la_06'],
  la_09: ['la_06'],
  la_10: ['la_07', 'la_08'],
  la_11: ['la_09'],
  la_12: ['la_10', 'la_11'],

  // data_ai
  ds_01: [],
  ds_02: ['ds_01'],
  ds_03: ['ds_02'],
  ds_04: ['ds_02'],
  ds_05: ['ds_03', 'ds_04'],
  ds_06: ['ds_05'],
  ds_07: ['ds_05'],
  ds_08: ['ds_06'],
  ds_09: ['ds_06'],
  ds_10: ['ds_07', 'ds_08'],
  ds_11: ['ds_09'],
  ds_12: ['ds_10', 'ds_11'],

  // ppt_ai
  pp_01: [],
  pp_02: ['pp_01'],
  pp_03: ['pp_02'],
  pp_04: ['pp_02'],
  pp_05: ['pp_03', 'pp_04'],
  pp_06: ['pp_05'],
  pp_07: ['pp_05'],
  pp_08: ['pp_06'],
  pp_09: ['pp_06'],
  pp_10: ['pp_07', 'pp_08'],
  pp_11: ['pp_09'],
  pp_12: ['pp_10', 'pp_11'],

  // automation_ai
  ac_01: [],
  ac_02: ['ac_01'],
  ac_03: ['ac_02'],
  ac_04: ['ac_02'],
  ac_05: ['ac_03', 'ac_04'],
  ac_06: ['ac_05'],
  ac_07: ['ac_05'],
  ac_08: ['ac_06'],
  ac_09: ['ac_06'],
  ac_10: ['ac_07', 'ac_08'],
  ac_11: ['ac_09'],
  ac_12: ['ac_10', 'ac_11'],
};

// 检查技能是否可以解锁
export function canUnlockSkill(
  skillId: string,
  progress: Record<string, Record<string, SkillStatus>>
): boolean {
  const prerequisites = SKILL_PREREQUISITES[skillId] || [];

  // 如果没有前置依赖，可以解锁
  if (prerequisites.length === 0) {
    return true;
  }

  // 检查所有前置技能是否已掌握
  for (const prereq of prerequisites) {
    const domain = Object.keys(progress).find((d) =>
      d.includes(skillId.split('_')[0]) || progress[d][prereq]
    );
    if (!domain) continue;

    const status = progress[domain]?.[prereq];
    if (status !== 'mastered') {
      return false;
    }
  }

  return true;
}

// 获取技能状态
export function getSkillStatus(
  skillId: string,
  progress: Record<string, Record<string, SkillStatus>>
): SkillStatus {
  // 查找技能所在域
  for (const domain of Object.values(progress)) {
    if (domain[skillId]) {
      return domain[skillId];
    }
  }

  // 默认锁定，但检查是否可以解锁
  if (canUnlockSkill(skillId, progress)) {
    return 'locked'; // 可解锁但仍需用户点击
  }

  return 'locked';
}

// Helper function to load adaptive learning manager from storage
function loadAdaptiveLearningManager(): AdaptiveLearningManager {
  if (typeof window === 'undefined') {
    return new AdaptiveLearningManager();
  }
  const stored = localStorage.getItem('adaptive_learning_data');
  if (stored) {
    return AdaptiveLearningManager.deserialize(stored);
  }
  return new AdaptiveLearningManager();
}

// Helper function to save adaptive learning manager to storage
function saveAdaptiveLearningManager(manager: AdaptiveLearningManager): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('adaptive_learning_data', manager.serialize());
  }
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User
      user: defaultUser,
      setUser: (user) => set({ user }),
      updateProfile: (profile) =>
        set((state) => ({
          user: {
            ...state.user,
            profile: { ...state.user.profile, ...profile },
          },
        })),
      updateSkillStatus: (domain, skillId, status) =>
        set((state) => {
          const newProgress = { ...state.user.progress };
          if (!newProgress[domain]) {
            newProgress[domain] = {};
          }
          newProgress[domain][skillId] = status;

          // Add to review system when mastered
          if (status === 'mastered') {
            // Use setTimeout to avoid blocking
            setTimeout(() => {
              addSkillToReview(skillId, domain);
            }, 0);
          }

          const masteredCount = Object.values(newProgress)
            .flatMap((domain) => Object.values(domain))
            .filter((s) => s === 'mastered').length;

          return {
            user: {
              ...state.user,
              progress: newProgress,
              stats: {
                ...state.user.stats,
                total_skills_mastered: masteredCount,
              },
            },
          };
        }),
      addXP: (amount) =>
        set((state) => ({
          user: {
            ...state.user,
            stats: {
              ...state.user.stats,
              xp: state.user.stats.xp + amount,
            },
          },
        })),
      incrementPractice: () =>
        set((state) => ({
          user: {
            ...state.user,
            stats: {
              ...state.user.stats,
              total_practice_count: state.user.stats.total_practice_count + 1,
            },
          },
        })),
      updateStreak: () =>
        set((state) => ({
          user: {
            ...state.user,
            stats: {
              ...state.user.stats,
              streak_days: state.user.stats.streak_days + 1,
            },
          },
        })),

      checkDailyStreak: () => {
        const state = get();
        const today = new Date().toDateString();
        const lastVisit = localStorage.getItem('last_visit_date');

        if (lastVisit !== today) {
          // 新的一天
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);

          if (lastVisit === yesterday.toDateString()) {
            // 连续访问，增加streak
            set((state) => ({
              user: {
                ...state.user,
                stats: {
                  ...state.user.stats,
                  streak_days: state.user.stats.streak_days + 1,
                },
              },
            }));
          } else if (lastVisit) {
            // 中断了，重置streak
            set((state) => ({
              user: {
                ...state.user,
                stats: {
                  ...state.user.stats,
                  streak_days: 1,
                },
              },
            }));
          } else {
            // 首次访问
            set((state) => ({
              user: {
                ...state.user,
                stats: {
                  ...state.user.stats,
                  streak_days: 1,
                },
              },
            }));
          }

          localStorage.setItem('last_visit_date', today);
        }
      },

      hasCompletedOnboarding: () => {
        const state = get();
        return state.user.profile.pain_points !== undefined &&
               state.user.profile.pain_points.length >= 0 &&
               state.user.profile.ai_experience !== 'beginner';
      },

      completeOnboarding: (profile) =>
        set((state) => ({
          user: {
            ...state.user,
            profile: { ...state.user.profile, ...profile },
          },
        })),

      checkAndUnlockAchievements: () => {
        const state = get();
        const user = state.user;

        // 构建成就统计数据
        const domainProgress: Record<string, number> = {};
        for (const [domain, skills] of Object.entries(user.progress)) {
          domainProgress[domain] = Object.values(skills).filter(
            (s) => s === 'mastered'
          ).length;
        }

        const stats: AchievementStats = {
          totalSkillsMastered: user.stats.total_skills_mastered,
          streakDays: user.stats.streak_days,
          totalPracticeCount: user.stats.total_practice_count,
          xp: user.stats.xp,
          domainProgress,
          skillsByDomain: {},
        };

        // 检查新成就
        const newAchievements = checkNewAchievements(
          stats,
          user.achievements || []
        );

        if (newAchievements.length > 0) {
          const newIds = newAchievements.map((a) => a.id);
          const totalXpReward = newAchievements.reduce(
            (sum, a) => sum + a.xpReward,
            0
          );

          set((state) => ({
            user: {
              ...state.user,
              achievements: [...(state.user.achievements || []), ...newIds],
              stats: {
                ...state.user.stats,
                xp: state.user.stats.xp + totalXpReward,
              },
            },
          }));

          return newIds;
        }

        return [];
      },

      updateInferredProfile: (insights) =>
        set((state) => {
          const updatedProfile = { ...state.user.profile };

          if (insights.interests) {
            const existingInterests = updatedProfile.inferred_interests || [];
            updatedProfile.inferred_interests = [
              ...new Set([...existingInterests, ...insights.interests]),
            ];
          }

          if (insights.goals) {
            const existingGoals = updatedProfile.learning_goals || [];
            updatedProfile.learning_goals = [
              ...new Set([...existingGoals, ...insights.goals]),
            ];
          }

          if (insights.domains) {
            const existingDomains = updatedProfile.preferred_domains || [];
            updatedProfile.preferred_domains = [
              ...new Set([...existingDomains, ...insights.domains]),
            ];
          }

          return {
            user: {
              ...state.user,
              profile: updatedProfile,
            },
          };
        }),

      getRecommendedSkills: () => {
        const state = get();
        const user = state.user;
        const adaptiveManager = state.adaptiveLearningManager;

        const context: RecommendationContext = {
          userProfile: user,
          currentProgress: user.progress,
          skillPerformances: adaptiveManager.getAllPerformances(),
          learningPreferences: adaptiveManager.getPreferences(),
          conversationHistory: state.messages.map(m => ({
            role: m.role,
            content: m.content,
          })),
        };

        return recommendNextSkill(context);
      },

      incrementSessionCount: () =>
        set((state) => ({
          user: {
            ...state.user,
            stats: {
              ...state.user.stats,
              session_count: (state.user.stats.session_count || 0) + 1,
              last_session_date: new Date().toISOString(),
            },
          },
        })),

      // Chat
      messages: [],
      addMessage: (message) =>
        set((state) => ({
          messages: [
            ...state.messages,
            {
              ...message,
              id: uuidv4(),
              timestamp: new Date(),
            },
          ],
        })),
      clearMessages: () => set({ messages: [] }),

      // Current Session
      currentTeacherId: 'orchestrator',
      setCurrentTeacher: (teacherId) => set({ currentTeacherId: teacherId }),
      currentSkillId: null,
      setCurrentSkill: (skillId) => set({ currentSkillId: skillId }),
      teachingStep: 'diagnose',
      setTeachingStep: (step) => set({ teachingStep: step }),

      // UI State
      isTyping: false,
      setIsTyping: (typing) => set({ isTyping: typing }),
      showSkillTree: false,
      setShowSkillTree: (show) => set({ showSkillTree: show }),
      showTeacherTransition: false,
      setShowTeacherTransition: (show) => set({ showTeacherTransition: show }),
      pendingTeacherSwitch: null,
      setPendingTeacherSwitch: (switch_data) => set({ pendingTeacherSwitch: switch_data }),

      // Adaptive Learning
      adaptiveLearningManager: loadAdaptiveLearningManager(),

      recordAdaptiveSession: (skillId: string, domain: string, session: SessionRecord) => {
        const state = get();
        const manager = state.adaptiveLearningManager;
        manager.recordSession(skillId, domain, session);
        saveAdaptiveLearningManager(manager);
        set({ adaptiveLearningManager: manager });
      },

      recordUserInteraction: (interaction: UserInteraction) => {
        const state = get();
        const manager = state.adaptiveLearningManager;
        manager.recordInteraction(interaction);
        saveAdaptiveLearningManager(manager);
        set({ adaptiveLearningManager: manager });
      },

      getSkillPerformance: (skillId: string) => {
        return get().adaptiveLearningManager.getSkillPerformance(skillId);
      },

      getAllSkillPerformances: () => {
        return get().adaptiveLearningManager.getAllPerformances();
      },

      getAdaptiveRecommendations: (skillId: string) => {
        return get().adaptiveLearningManager.getRecommendations(skillId);
      },

      getLearningPreferences: () => {
        return get().adaptiveLearningManager.getPreferences();
      },

      updateLearningPreferences: (preferences: Partial<LearningPreferences>) => {
        const state = get();
        const manager = state.adaptiveLearningManager;
        manager.updatePreferences(preferences);
        saveAdaptiveLearningManager(manager);
        set({ adaptiveLearningManager: manager });
      },

      getRecommendedDifficulty: (skillId: string): DifficultyLevel => {
        const state = get();
        const performance = state.adaptiveLearningManager.getSkillPerformance(skillId);
        if (!performance) {
          // Fall back to user's profile setting
          return state.user.profile.ai_experience || 'beginner';
        }

        const recommendations = state.adaptiveLearningManager.getRecommendations(skillId);
        const difficultyRec = recommendations.find(
          r => r.type === 'difficulty_up' || r.type === 'difficulty_down'
        );

        if (difficultyRec?.suggestedDifficulty) {
          return difficultyRec.suggestedDifficulty;
        }

        return performance.difficulty;
      },
    }),
    {
      name: 'ai-mastery-storage',
      partialize: (state) => ({
        user: state.user,
        messages: state.messages.slice(-50), // Keep last 50 messages
      }),
    }
  )
);

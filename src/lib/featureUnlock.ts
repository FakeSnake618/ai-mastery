'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type FeatureName =
  | 'chat'           // 对话功能
  | 'progress'       // 进度显示
  | 'skill_tree'     // 技能树
  | 'achievements'   // 成就系统
  | 'cards'          // 知识卡片
  | 'community'      // 社区功能
  | 'charts'        // 图表生成
  | 'ppt'           // PPT生成
  | 'review'         // 复习功能
  | 'settings';      // 设置

interface FeatureUnlock {
  name: FeatureName;
  unlocked: boolean;
  unlockCondition: string;
  unlockedAt?: Date;
}

// 功能解锁条件配置
export const FEATURE_UNLOCK_CONFIG: Record<FeatureName, {
  condition: (state: FeatureUnlockState) => boolean;
  hint: string;
}> = {
  chat: {
    condition: () => true, // 始终解锁
    hint: '开始对话即解锁',
  },
  progress: {
    condition: (state) => state.conversationCount >= 1,
    hint: '完成首次对话后显示',
  },
  skill_tree: {
    condition: (state) => state.skillsMastered >= 1,
    hint: '掌握第一个技能后解锁',
  },
  achievements: {
    condition: (state) => state.streakDays >= 3 || state.achievementsCount >= 1,
    hint: '连续学习3天或获得第一个成就',
  },
  cards: {
    condition: (state) => state.skillsCompleted >= 3,
    hint: '完成3个技能后解锁',
  },
  community: {
    condition: (state) => state.cardsShared >= 1,
    hint: '分享第一个知识卡片后解锁',
  },
  charts: {
    condition: (state) => state.promptsCreated >= 5,
    hint: '创建5个提示词后解锁',
  },
  ppt: {
    condition: (state) => state.skillsCompleted >= 5,
    hint: '完成5个技能后解锁',
  },
  review: {
    condition: (state) => state.reviewItemsCount >= 1,
    hint: '有待复习的技能时解锁',
  },
  settings: {
    condition: () => true, // 始终解锁，但隐藏
    hint: '点击菜单访问',
  },
};

interface FeatureUnlockState {
  // 用户行为数据
  conversationCount: number;
  skillsMastered: number;
  skillsCompleted: number;
  streakDays: number;
  achievementsCount: number;
  cardsShared: number;
  promptsCreated: number;
  reviewItemsCount: number;

  // 已解锁的功能
  unlockedFeatures: Set<FeatureName>;

  // Actions
  incrementConversation: () => void;
  incrementSkillsMastered: () => void;
  incrementSkillsCompleted: () => void;
  setStreakDays: (days: number) => void;
  incrementAchievements: () => void;
  incrementCardsShared: () => void;
  incrementPromptsCreated: () => void;
  setReviewItemsCount: (count: number) => void;

  // 检查并解锁功能
  checkUnlocks: () => void;

  // 查询功能是否解锁
  isUnlocked: (feature: FeatureName) => boolean;

  // 获取解锁进度
  getUnlockProgress: (feature: FeatureName) => number;
}

export const useFeatureUnlock = create<FeatureUnlockState>()(
  persist(
    (set, get) => ({
      // 初始状态
      conversationCount: 0,
      skillsMastered: 0,
      skillsCompleted: 0,
      streakDays: 0,
      achievementsCount: 0,
      cardsShared: 0,
      promptsCreated: 0,
      reviewItemsCount: 0,
      unlockedFeatures: new Set<FeatureName>(['chat']),

      // Actions
      incrementConversation: () => {
        set((state) => ({ conversationCount: state.conversationCount + 1 }));
        get().checkUnlocks();
      },

      incrementSkillsMastered: () => {
        set((state) => ({ skillsMastered: state.skillsMastered + 1 }));
        get().checkUnlocks();
      },

      incrementSkillsCompleted: () => {
        set((state) => ({ skillsCompleted: state.skillsCompleted + 1 }));
        get().checkUnlocks();
      },

      setStreakDays: (days: number) => {
        set({ streakDays: days });
        get().checkUnlocks();
      },

      incrementAchievements: () => {
        set((state) => ({ achievementsCount: state.achievementsCount + 1 }));
        get().checkUnlocks();
      },

      incrementCardsShared: () => {
        set((state) => ({ cardsShared: state.cardsShared + 1 }));
        get().checkUnlocks();
      },

      incrementPromptsCreated: () => {
        set((state) => ({ promptsCreated: state.promptsCreated + 1 }));
        get().checkUnlocks();
      },

      setReviewItemsCount: (count: number) => {
        set({ reviewItemsCount: count });
        get().checkUnlocks();
      },

      checkUnlocks: () => {
        const state = get();
        const newUnlocks = new Set(state.unlockedFeatures);

        for (const [feature, config] of Object.entries(FEATURE_UNLOCK_CONFIG)) {
          if (!newUnlocks.has(feature as FeatureName) && config.condition(state)) {
            newUnlocks.add(feature as FeatureName);
            console.log(`[FeatureUnlock] ${feature} unlocked!`);
          }
        }

        if (newUnlocks.size !== state.unlockedFeatures.size) {
          set({ unlockedFeatures: newUnlocks });
        }
      },

      isUnlocked: (feature: FeatureName) => {
        return get().unlockedFeatures.has(feature);
      },

      getUnlockProgress: (feature: FeatureName) => {
        const state = get();
        const config = FEATURE_UNLOCK_CONFIG[feature];

        // 简化进度计算
        if (feature === 'chat') return 100;
        if (feature === 'progress') return Math.min(100, (state.conversationCount / 1) * 100);
        if (feature === 'skill_tree') return Math.min(100, (state.skillsMastered / 1) * 100);
        if (feature === 'achievements') return Math.min(100, Math.max(
          (state.streakDays / 3) * 100,
          (state.achievementsCount / 1) * 100
        ));
        if (feature === 'cards') return Math.min(100, (state.skillsCompleted / 3) * 100);
        if (feature === 'community') return Math.min(100, (state.cardsShared / 1) * 100);
        if (feature === 'charts') return Math.min(100, (state.promptsCreated / 5) * 100);
        if (feature === 'ppt') return Math.min(100, (state.skillsCompleted / 5) * 100);
        if (feature === 'review') return state.reviewItemsCount > 0 ? 100 : 0;
        if (feature === 'settings') return 100;

        return 0;
      },
    }),
    {
      name: 'feature-unlock-storage',
      partialize: (state) => ({
        conversationCount: state.conversationCount,
        skillsMastered: state.skillsMastered,
        skillsCompleted: state.skillsCompleted,
        streakDays: state.streakDays,
        achievementsCount: state.achievementsCount,
        cardsShared: state.cardsShared,
        promptsCreated: state.promptsCreated,
        reviewItemsCount: state.reviewItemsCount,
        unlockedFeatures: Array.from(state.unlockedFeatures),
      }),
      merge: (persisted: unknown, current) => {
        const persistedState = persisted as Partial<FeatureUnlockState> | undefined;
        return {
          ...current,
          ...persistedState,
          unlockedFeatures: new Set(persistedState?.unlockedFeatures || ['chat']),
        };
      },
    }
  )
);

// 辅助函数：快速检查功能是否解锁
export function isFeatureUnlocked(feature: FeatureName): boolean {
  return useFeatureUnlock.getState().isUnlocked(feature);
}

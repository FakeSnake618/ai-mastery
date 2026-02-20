// 成就系统定义

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'learning' | 'streak' | 'skills' | 'special';
  condition: (stats: AchievementStats) => boolean;
  xpReward: number;
}

export interface AchievementStats {
  totalSkillsMastered: number;
  streakDays: number;
  totalPracticeCount: number;
  xp: number;
  domainProgress: Record<string, number>; // domain -> mastered count
  skillsByDomain: Record<string, string[]>; // domain -> skill ids mastered
}

export const ACHIEVEMENTS: Achievement[] = [
  // 学习里程碑
  {
    id: 'first_skill',
    name: '第一步',
    description: '完成你的第一个技能',
    icon: '🌱',
    category: 'learning',
    condition: (stats) => stats.totalSkillsMastered >= 1,
    xpReward: 10,
  },
  {
    id: 'five_skills',
    name: '初窥门径',
    description: '掌握5个技能',
    icon: '🌿',
    category: 'learning',
    condition: (stats) => stats.totalSkillsMastered >= 5,
    xpReward: 25,
  },
  {
    id: 'ten_skills',
    name: '渐入佳境',
    description: '掌握10个技能',
    icon: '🌳',
    category: 'learning',
    condition: (stats) => stats.totalSkillsMastered >= 10,
    xpReward: 50,
  },
  {
    id: 'twenty_skills',
    name: '学有所成',
    description: '掌握20个技能',
    icon: '🏆',
    category: 'learning',
    condition: (stats) => stats.totalSkillsMastered >= 20,
    xpReward: 100,
  },
  {
    id: 'all_skills',
    name: 'AI驾驭大师',
    description: '掌握全部72个技能',
    icon: '👑',
    category: 'learning',
    condition: (stats) => stats.totalSkillsMastered >= 72,
    xpReward: 500,
  },

  // 连续学习
  {
    id: 'streak_3',
    name: '三连击',
    description: '连续学习3天',
    icon: '🔥',
    category: 'streak',
    condition: (stats) => stats.streakDays >= 3,
    xpReward: 15,
  },
  {
    id: 'streak_7',
    name: '周冠军',
    description: '连续学习7天',
    icon: '⭐',
    category: 'streak',
    condition: (stats) => stats.streakDays >= 7,
    xpReward: 30,
  },
  {
    id: 'streak_30',
    name: '月度达人',
    description: '连续学习30天',
    icon: '💫',
    category: 'streak',
    condition: (stats) => stats.streakDays >= 30,
    xpReward: 100,
  },
  {
    id: 'streak_100',
    name: '百日传奇',
    description: '连续学习100天',
    icon: '🌟',
    category: 'streak',
    condition: (stats) => stats.streakDays >= 100,
    xpReward: 300,
  },

  // 领域专精
  {
    id: 'domain_prompting',
    name: '提示词专家',
    description: '完成提示词基础领域全部技能',
    icon: '🎯',
    category: 'skills',
    condition: (stats) => (stats.domainProgress['prompting_basics'] || 0) >= 12,
    xpReward: 100,
  },
  {
    id: 'domain_writing',
    name: '职场写作高手',
    description: '完成职场写作领域全部技能',
    icon: '✍️',
    category: 'skills',
    condition: (stats) => (stats.domainProgress['work_writing_ai'] || 0) >= 12,
    xpReward: 100,
  },
  {
    id: 'domain_learning',
    name: '学习方法大师',
    description: '完成学习方法领域全部技能',
    icon: '📚',
    category: 'skills',
    condition: (stats) => (stats.domainProgress['learning_with_ai'] || 0) >= 12,
    xpReward: 100,
  },
  {
    id: 'domain_data',
    name: '数据分析达人',
    description: '完成数据分析领域全部技能',
    icon: '📊',
    category: 'skills',
    condition: (stats) => (stats.domainProgress['data_ai'] || 0) >= 12,
    xpReward: 100,
  },
  {
    id: 'domain_ppt',
    name: '演示高手',
    description: '完成演示表达领域全部技能',
    icon: '📽️',
    category: 'skills',
    condition: (stats) => (stats.domainProgress['ppt_ai'] || 0) >= 12,
    xpReward: 100,
  },
  {
    id: 'domain_automation',
    name: '自动化大师',
    description: '完成自动化领域全部技能',
    icon: '🤖',
    category: 'skills',
    condition: (stats) => (stats.domainProgress['automation_ai'] || 0) >= 12,
    xpReward: 100,
  },

  // 练习达人
  {
    id: 'practice_10',
    name: '勤学苦练',
    description: '完成10次练习',
    icon: '💪',
    category: 'learning',
    condition: (stats) => stats.totalPracticeCount >= 10,
    xpReward: 20,
  },
  {
    id: 'practice_50',
    name: '练习达人',
    description: '完成50次练习',
    icon: '🏅',
    category: 'learning',
    condition: (stats) => stats.totalPracticeCount >= 50,
    xpReward: 50,
  },
  {
    id: 'practice_100',
    name: '百练成钢',
    description: '完成100次练习',
    icon: '🎖️',
    category: 'learning',
    condition: (stats) => stats.totalPracticeCount >= 100,
    xpReward: 100,
  },

  // 特殊成就
  {
    id: 'early_bird',
    name: '早起鸟儿',
    description: '在早上6-8点完成学习',
    icon: '🌅',
    category: 'special',
    condition: () => {
      const hour = new Date().getHours();
      return hour >= 6 && hour < 8;
    },
    xpReward: 10,
  },
  {
    id: 'night_owl',
    name: '夜猫子',
    description: '在晚上22-24点完成学习',
    icon: '🦉',
    category: 'special',
    condition: () => {
      const hour = new Date().getHours();
      return hour >= 22 && hour < 24;
    },
    xpReward: 10,
  },
];

// 检查新成就
export function checkNewAchievements(
  stats: AchievementStats,
  unlockedIds: string[]
): Achievement[] {
  return ACHIEVEMENTS.filter(
    (achievement) =>
      !unlockedIds.includes(achievement.id) &&
      achievement.condition(stats)
  );
}

// 获取成就进度
export function getAchievementProgress(
  achievement: Achievement,
  stats: AchievementStats
): { current: number; target: number; description: string } | null {
  // 简单的进度计算
  if (achievement.id.startsWith('first_skill') || achievement.id.startsWith('five_skills') ||
      achievement.id.startsWith('ten_skills') || achievement.id.startsWith('twenty_skills') ||
      achievement.id.startsWith('all_skills')) {
    const targets: Record<string, number> = {
      first_skill: 1,
      five_skills: 5,
      ten_skills: 10,
      twenty_skills: 20,
      all_skills: 72,
    };
    return {
      current: stats.totalSkillsMastered,
      target: targets[achievement.id] || 1,
      description: `已掌握 ${stats.totalSkillsMastered} 个技能`,
    };
  }

  if (achievement.id.startsWith('streak_')) {
    const targets: Record<string, number> = {
      streak_3: 3,
      streak_7: 7,
      streak_30: 30,
      streak_100: 100,
    };
    return {
      current: stats.streakDays,
      target: targets[achievement.id] || 1,
      description: `已连续学习 ${stats.streakDays} 天`,
    };
  }

  if (achievement.id.startsWith('practice_')) {
    const targets: Record<string, number> = {
      practice_10: 10,
      practice_50: 50,
      practice_100: 100,
    };
    return {
      current: stats.totalPracticeCount,
      target: targets[achievement.id] || 1,
      description: `已完成 ${stats.totalPracticeCount} 次练习`,
    };
  }

  return null;
}

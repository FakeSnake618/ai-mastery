// ============================================
// 游戏化系统
// Gamification System
// ============================================

// 等级配置
export const LEVELS = [
  { level: 1, name: 'AI新手', minXp: 0, icon: '🌱' },
  { level: 2, name: 'AI学徒', minXp: 100, icon: '📚' },
  { level: 3, name: 'AI助手', minXp: 300, icon: '💡' },
  { level: 4, name: 'AI达人', minXp: 600, icon: '⚡' },
  { level: 5, name: 'AI大师', minXp: 1000, icon: '🎯' },
  { level: 6, name: 'AI专家', minXp: 2000, icon: '🏆' },
  { level: 7, name: 'AI导师', minXp: 5000, icon: '👑' },
  { level: 8, name: 'AI传奇', minXp: 10000, icon: '⭐' },
];

// XP奖励配置
export const XP_REWARDS = {
  complete_skill: 50,        // 完成技能
  first_skill: 20,           // 首次完成技能奖励
  daily_streak: 10,           // 每日连续学习
  perfect_practice: 5,        // 完美练习
  finish_lesson: 15,         // 完成课程
};

// 成就定义
export const ACHIEVEMENTS = [
  { id: 'first_skill', name: '初窥门径', desc: '完成第一个技能', icon: '🎯', xp: 20 },
  { id: 'streak_3', name: '持之以恒', desc: '连续学习3天', icon: '🔥', xp: 30 },
  { id: 'streak_7', name: '一周大师', desc: '连续学习7天', icon: '💪', xp: 50 },
  { id: 'streak_30', name: '月度冠军', desc: '连续学习30天', icon: '🏆', xp: 200 },
  { id: 'skills_5', name: '五技傍身', desc: '掌握5个技能', icon: '⭐', xp: 50 },
  { id: 'skills_10', name: '十项全能', desc: '掌握10个技能', icon: '🌟', xp: 100 },
  { id: 'all_basics', name: '基础大师', desc: '完成所有基础技能', icon: '📚', xp: 150 },
  { id: 'domain_master', name: '领域专家', desc: '精通某一领域所有技能', icon: '🎖️', xp: 100 },
];

// 根据XP计算等级
export function calculateLevel(xp: number): { level: number; name: string; icon: string; progress: number; nextLevelXp: number } {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXp) {
      const currentLevel = LEVELS[i];
      const nextLevel = LEVELS[i + 1];

      if (nextLevel) {
        const progress = ((xp - currentLevel.minXp) / (nextLevel.minXp - currentLevel.minXp)) * 100;
        return {
          level: currentLevel.level,
          name: currentLevel.name,
          icon: currentLevel.icon,
          progress: Math.min(100, Math.round(progress)),
          nextLevelXp: nextLevel.minXp,
        };
      } else {
        return {
          level: currentLevel.level,
          name: currentLevel.name,
          icon: currentLevel.icon,
          progress: 100,
          nextLevelXp: xp,
        };
      }
    }
  }

  return { level: 1, name: LEVELS[0].name, icon: LEVELS[0].icon, progress: 0, nextLevelXp: LEVELS[1].minXp };
}

// 检查成就解锁
export function checkAchievements(stats: {
  total_skills_mastered: number;
  streak_days: number;
  xp: number;
}, unlockedAchievements: string[]): string[] {
  const newAchievements: string[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (unlockedAchievements.includes(achievement.id)) continue;

    let unlocked = false;

    switch (achievement.id) {
      case 'first_skill':
        unlocked = stats.total_skills_mastered >= 1;
        break;
      case 'streak_3':
        unlocked = stats.streak_days >= 3;
        break;
      case 'streak_7':
        unlocked = stats.streak_days >= 7;
        break;
      case 'streak_30':
        unlocked = stats.streak_days >= 30;
        break;
      case 'skills_5':
        unlocked = stats.total_skills_mastered >= 5;
        break;
      case 'skills_10':
        unlocked = stats.total_skills_mastered >= 10;
        break;
    }

    if (unlocked) {
      newAchievements.push(achievement.id);
    }
  }

  return newAchievements;
}

// 格式化用户等级显示
export function formatUserLevel(xp: number): string {
  const { level, name, icon } = calculateLevel(xp);
  return `${icon} ${name} (Lv.${level})`;
}

// 计算技能树进度
export function calculateSkillTreeProgress(
  progress: Record<string, Record<string, 'locked' | 'in_progress' | 'mastered'>>
): { total: number; mastered: number; inProgress: number; progressPercent: number } {
  let total = 0;
  let mastered = 0;
  let inProgress = 0;

  for (const domain of Object.values(progress)) {
    for (const status of Object.values(domain)) {
      total++;
      if (status === 'mastered') mastered++;
      else if (status === 'in_progress') inProgress++;
    }
  }

  return {
    total,
    mastered,
    inProgress,
    progressPercent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

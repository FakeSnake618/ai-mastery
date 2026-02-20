'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { SKILLS, DOMAIN_INFO, getSkillName } from '../../../content/skillMetadata';

interface StatsPanelProps {
  onClose: () => void;
}

export default function StatsPanel({ onClose }: StatsPanelProps) {
  const { user } = useAppStore();
  const [learningHistory, setLearningHistory] = useState<{
    date: string;
    skills: number;
    xp: number;
  }[]>([]);

  // 计算各领域进度
  const domainProgress = SKILLS.reduce((acc, skill) => {
    if (!acc[skill.domain]) {
      acc[skill.domain] = { total: 0, mastered: 0, inProgress: 0 };
    }
    acc[skill.domain].total++;
    const status = user.progress[skill.domain]?.[skill.id];
    if (status === 'mastered') {
      acc[skill.domain].mastered++;
    } else if (status === 'in_progress') {
      acc[skill.domain].inProgress++;
    }
    return acc;
  }, {} as Record<string, { total: number; mastered: number; inProgress: number }>);

  // 计算总技能进度
  const totalSkills = SKILLS.length;
  const masteredSkills = Object.values(domainProgress).reduce((sum, d) => sum + d.mastered, 0);
  const inProgressSkills = Object.values(domainProgress).reduce((sum, d) => sum + d.inProgress, 0);

  // 计算等级
  const calculateLevel = (xp: number) => {
    if (xp < 100) return { level: 1, title: 'AI新手', nextXp: 100 };
    if (xp < 300) return { level: 2, title: 'AI探索者', nextXp: 300 };
    if (xp < 600) return { level: 3, title: 'AI实践者', nextXp: 600 };
    if (xp < 1000) return { level: 4, title: 'AI高手', nextXp: 1000 };
    if (xp < 1500) return { level: 5, title: 'AI专家', nextXp: 1500 };
    if (xp < 2500) return { level: 6, title: 'AI大师', nextXp: 2500 };
    return { level: 7, title: 'AI驾驭者', nextXp: null };
  };

  const levelInfo = calculateLevel(user.stats.xp);
  const xpProgress = levelInfo.nextXp
    ? (user.stats.xp / levelInfo.nextXp) * 100
    : 100;

  // 加载学习历史
  useEffect(() => {
    const history = localStorage.getItem('learning_history');
    if (history) {
      setLearningHistory(JSON.parse(history));
    }
  }, []);

  // 计算本周学习天数
  const getWeeklyLearningDays = () => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());

    let days = 0;
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      if (learningHistory.some(h => h.date === dateStr)) {
        days++;
      }
    }
    return days;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📊</span>
            <div>
              <h2 className="font-bold text-white text-lg">学习统计</h2>
              <p className="text-white/80 text-sm">你的AI学习进度</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ maxHeight: 'calc(90vh - 80px)' }}>
          {/* 等级信息 */}
          <div className="bg-gradient-to-r from-primary/10 to-primary-light/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted">当前等级</p>
                <h3 className="text-2xl font-bold gradient-text">
                  Lv.{levelInfo.level} {levelInfo.title}
                </h3>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary">{user.stats.xp}</p>
                <p className="text-sm text-muted">经验值</p>
              </div>
            </div>
            {levelInfo.nextXp && (
              <div>
                <div className="flex justify-between text-sm text-muted mb-1">
                  <span>升级进度</span>
                  <span>{user.stats.xp} / {levelInfo.nextXp} XP</span>
                </div>
                <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-primary-light transition-all duration-500"
                    style={{ width: `${xpProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 核心数据 */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
              <p className="text-3xl font-bold text-success">{masteredSkills}</p>
              <p className="text-sm text-muted">已掌握</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
              <p className="text-3xl font-bold text-warning">{inProgressSkills}</p>
              <p className="text-sm text-muted">学习中</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
              <p className="text-3xl font-bold text-primary">{user.stats.streak_days}</p>
              <p className="text-sm text-muted">连续天数</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
              <p className="text-3xl font-bold text-blue-500">{getWeeklyLearningDays()}</p>
              <p className="text-sm text-muted">本周学习</p>
            </div>
          </div>

          {/* 总进度 */}
          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold text-gray-800">总体进度</h4>
              <span className="text-sm text-muted">{masteredSkills} / {totalSkills} 技能</span>
            </div>
            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-success to-success/80 transition-all duration-500"
                style={{ width: `${(masteredSkills / totalSkills) * 100}%` }}
              />
            </div>
            <p className="text-sm text-muted mt-2">
              你已完成 {((masteredSkills / totalSkills) * 100).toFixed(1)}% 的技能学习
            </p>
          </div>

          {/* 各领域进度 */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-4">各领域进度</h4>
            <div className="space-y-4">
              {Object.entries(domainProgress).map(([domain, stats]) => {
                const domainInfo = DOMAIN_INFO[domain];
                const progress = (stats.mastered / stats.total) * 100;

                return (
                  <div key={domain} className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{domainInfo?.emoji || '📚'}</span>
                        <span className="font-medium">{domainInfo?.name || domain}</span>
                      </div>
                      <span className="text-sm text-muted">
                        {stats.mastered} / {stats.total}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          progress === 100
                            ? 'bg-success'
                            : progress > 50
                            ? 'bg-primary'
                            : 'bg-warning'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    {stats.inProgress > 0 && (
                      <p className="text-xs text-muted mt-1">
                        🔄 {stats.inProgress} 个技能学习中
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 成就展示 */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-4">已获得成就</h4>
            <div className="flex flex-wrap gap-2">
              {user.achievements && user.achievements.length > 0 ? (
                user.achievements.map((achievementId) => (
                  <div
                    key={achievementId}
                    className="px-3 py-2 bg-warning/10 rounded-lg text-sm"
                  >
                    🏆 {achievementId}
                  </div>
                ))
              ) : (
                <p className="text-muted text-sm">还没有获得成就，继续学习吧！</p>
              )}
            </div>
          </div>

          {/* 学习建议 */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <span>💡</span> 学习建议
            </h4>
            <ul className="text-sm text-blue-700 space-y-1">
              {masteredSkills < 10 && (
                <li>• 建议先完成提示词基础领域的学习，打好基础</li>
              )}
              {user.stats.streak_days < 7 && (
                <li>• 保持每天学习，建立学习习惯</li>
              )}
              {inProgressSkills > 3 && (
                <li>• 你有很多技能正在学习中，建议专注完成</li>
              )}
              {masteredSkills >= 10 && masteredSkills < 30 && (
                <li>• 进展不错！可以尝试学习不同领域的技能</li>
              )}
              {masteredSkills >= 30 && (
                <li>• 太棒了！你已经是AI高手了，继续加油！</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

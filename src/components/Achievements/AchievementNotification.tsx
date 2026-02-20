'use client';

import { useState, useEffect } from 'react';
import { ACHIEVEMENTS } from '@/lib/achievements';

interface AchievementNotificationProps {
  achievementId: string;
  onClose: () => void;
}

export function AchievementNotification({
  achievementId,
  onClose,
}: AchievementNotificationProps) {
  const achievement = ACHIEVEMENTS.find((a) => a.id === achievementId);

  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!achievement) return null;

  return (
    <div className="fixed top-24 right-4 z-50 animate-achievement-pop">
      <div className="bg-white rounded-xl shadow-lg border-2 border-warning p-4 max-w-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center">
            <span className="text-2xl">{achievement.icon}</span>
          </div>
          <div>
            <p className="text-xs text-warning font-medium">成就解锁！</p>
            <p className="font-bold text-foreground">{achievement.name}</p>
          </div>
        </div>
        <p className="text-sm text-muted mb-2">{achievement.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted">
            +{achievement.xpReward} XP
          </span>
          <button
            onClick={onClose}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

// 成就展示面板
export function AchievementPanel({
  unlockedIds,
  onClose,
}: {
  unlockedIds: string[];
  onClose: () => void;
}) {
  const unlockedAchievements = ACHIEVEMENTS.filter((a) =>
    unlockedIds.includes(a.id)
  );
  const lockedAchievements = ACHIEVEMENTS.filter(
    (a) => !unlockedIds.includes(a.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold">我的成就</h2>
            <p className="text-sm text-muted">
              已解锁 {unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        {/* Achievements grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Unlocked */}
          {unlockedAchievements.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-muted mb-3">已解锁</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {unlockedAchievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="bg-warning/10 border border-warning/30 rounded-xl p-3"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl">{achievement.icon}</span>
                      <span className="font-medium text-sm">
                        {achievement.name}
                      </span>
                    </div>
                    <p className="text-xs text-muted">
                      {achievement.description}
                    </p>
                    <p className="text-xs text-warning mt-1">
                      +{achievement.xpReward} XP
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Locked */}
          <div>
            <h3 className="text-sm font-medium text-muted mb-3">待解锁</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {lockedAchievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className="bg-gray-50 border border-gray-200 rounded-xl p-3 opacity-60"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl grayscale">🔒</span>
                    <span className="font-medium text-sm text-muted">
                      {achievement.name}
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    {achievement.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AchievementNotification;

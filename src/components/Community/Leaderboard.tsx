'use client';

import { useState, useEffect } from 'react';

interface LeaderboardUser {
  rank: number;
  user_id: string;
  display_name: string;
  avatar_url?: string;
  xp: number;
  skills_mastered: number;
  current_streak: number;
  is_current_user?: boolean;
}

type LeaderboardType = 'xp' | 'skills' | 'streak';
type TimeFrame = 'weekly' | 'monthly' | 'all_time';

interface LeaderboardProps {
  className?: string;
}

// Sample leaderboard data (would come from API in production)
const sampleLeaderboard: LeaderboardUser[] = [
  { rank: 1, user_id: '1', display_name: 'AI达人', xp: 5280, skills_mastered: 24, current_streak: 15 },
  { rank: 2, user_id: '2', display_name: '提示词专家', xp: 4850, skills_mastered: 21, current_streak: 12 },
  { rank: 3, user_id: '3', display_name: '学习达人', xp: 4320, skills_mastered: 18, current_streak: 20 },
  { rank: 4, user_id: '4', display_name: '效率高手', xp: 3900, skills_mastered: 16, current_streak: 8 },
  { rank: 5, user_id: '5', display_name: '知识猎人', xp: 3500, skills_mastered: 14, current_streak: 11 },
  { rank: 6, user_id: 'current', display_name: '你', xp: 2150, skills_mastered: 8, current_streak: 5, is_current_user: true },
  { rank: 7, user_id: '7', display_name: '进步中', xp: 1800, skills_mastered: 7, current_streak: 3 },
  { rank: 8, user_id: '8', display_name: '新手学员', xp: 1200, skills_mastered: 5, current_streak: 7 },
];

export default function Leaderboard({ className = '' }: LeaderboardProps) {
  const [leaderboardType, setLeaderboardType] = useState<LeaderboardType>('xp');
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('all_time');
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState<number | null>(null);

  useEffect(() => {
    // In production, fetch from API
    // For now, use sample data sorted by selected type
    const sortedUsers = [...sampleLeaderboard].sort((a, b) => {
      switch (leaderboardType) {
        case 'xp':
          return b.xp - a.xp;
        case 'skills':
          return b.skills_mastered - a.skills_mastered;
        case 'streak':
          return b.current_streak - a.current_streak;
        default:
          return 0;
      }
    });

    // Re-rank
    sortedUsers.forEach((user, index) => {
      user.rank = index + 1;
    });

    setUsers(sortedUsers);
    const currentUser = sortedUsers.find(u => u.is_current_user);
    setCurrentUserRank(currentUser?.rank || null);
  }, [leaderboardType, timeFrame]);

  const getValue = (user: LeaderboardUser) => {
    switch (leaderboardType) {
      case 'xp':
        return `${user.xp.toLocaleString()} XP`;
      case 'skills':
        return `${user.skills_mastered} 个技能`;
      case 'streak':
        return `${user.current_streak} 天`;
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="w-6 h-6 flex items-center justify-center bg-yellow-400 text-white rounded-full text-xs font-bold">
          1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="w-6 h-6 flex items-center justify-center bg-gray-300 text-white rounded-full text-xs font-bold">
          2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="w-6 h-6 flex items-center justify-center bg-amber-600 text-white rounded-full text-xs font-bold">
          3
        </span>
      );
    }
    return (
      <span className="w-6 h-6 flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium">
        {rank}
      </span>
    );
  };

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-xl ${className}`}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          排行榜
        </h2>
      </div>

      {/* Type Tabs */}
      <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-1">
          {[
            { type: 'xp' as const, label: '经验值' },
            { type: 'skills' as const, label: '技能' },
            { type: 'streak' as const, label: '连续' },
          ].map(({ type, label }) => (
            <button
              key={type}
              onClick={() => setLeaderboardType(type)}
              className={`
                px-3 py-1.5 text-sm font-medium rounded-lg transition-colors
                ${leaderboardType === type
                  ? 'bg-primary text-white'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }
              `}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Time Frame */}
      <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-2 text-xs">
          {[
            { frame: 'weekly' as const, label: '本周' },
            { frame: 'monthly' as const, label: '本月' },
            { frame: 'all_time' as const, label: '总榜' },
          ].map(({ frame, label }) => (
            <button
              key={frame}
              onClick={() => setTimeFrame(frame)}
              className={`
                px-2 py-1 rounded transition-colors
                ${timeFrame === frame
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }
              `}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Current User Rank */}
      {currentUserRank && (
        <div className="px-4 py-3 bg-primary/5 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getRankBadge(currentUserRank)}
              <span className="font-medium text-gray-900 dark:text-white">
                你的排名
              </span>
            </div>
            <span className="text-primary font-semibold">
              第 {currentUserRank} 名
            </span>
          </div>
        </div>
      )}

      {/* Leaderboard List */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-[400px] overflow-y-auto">
        {users.slice(0, 10).map((user) => (
          <div
            key={user.user_id}
            className={`
              px-4 py-3 flex items-center justify-between
              ${user.is_current_user ? 'bg-primary/5' : ''}
            `}
          >
            <div className="flex items-center gap-3">
              {getRankBadge(user.rank)}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-sm">
                  {user.display_name.charAt(0)}
                </div>
                <span
                  className={`font-medium ${
                    user.is_current_user
                      ? 'text-primary'
                      : 'text-gray-900 dark:text-white'
                  }`}
                >
                  {user.display_name}
                </span>
              </div>
            </div>
            <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
              {getValue(user)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

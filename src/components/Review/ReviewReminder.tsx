'use client';

import { useState, useEffect } from 'react';
import { loadReviewRecords, getTodayReviews, getSkillsNeedingReview, getReviewUrgency } from '@/lib/spacedReview';
import { getSkillName, DOMAIN_INFO } from '../../../content/skillMetadata';

interface ReviewReminderProps {
  onOpenReview: () => void;
  onDismiss: () => void;
}

export default function ReviewReminder({ onOpenReview, onDismiss }: ReviewReminderProps) {
  const [overdueCount, setOverdueCount] = useState(0);
  const [todayCount, setTodayCount] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const records = loadReviewRecords();
    const overdue = records.filter(r => getReviewUrgency(r.nextReviewAt) === 'overdue');
    const today = getTodayReviews(records);

    setOverdueCount(overdue.length);
    setTodayCount(today.length);

    // Show reminder if there are overdue or today's reviews
    if (overdue.length > 0 || today.length > 0) {
      // Check if user has dismissed it recently
      const dismissedTime = localStorage.getItem('review_reminder_dismissed');
      if (dismissedTime) {
        const dismissed = new Date(dismissedTime);
        const now = new Date();
        // Only show again after 4 hours
        if (now.getTime() - dismissed.getTime() < 4 * 60 * 60 * 1000) {
          return;
        }
      }
      setVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('review_reminder_dismissed', new Date().toISOString());
    setVisible(false);
    onDismiss();
  };

  if (!visible) return null;

  const total = overdueCount + todayCount;

  return (
    <div className="fixed bottom-4 left-4 z-40 animate-slide-up">
      <div className="bg-white rounded-2xl shadow-lg border border-purple-200 p-4 max-w-sm">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">🔄</span>
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-800 mb-1">复习提醒</h4>
            <p className="text-sm text-muted mb-3">
              你有 <span className="text-purple-600 font-medium">{total}</span> 个技能需要复习
              {overdueCount > 0 && (
                <span className="text-red-500">（{overdueCount}个已过期）</span>
              )}
            </p>
            <div className="flex gap-2">
              <button
                onClick={onOpenReview}
                className="flex-1 py-2 px-4 bg-purple-500 text-white rounded-lg text-sm font-medium hover:bg-purple-600 transition-colors"
              >
                开始复习
              </button>
              <button
                onClick={handleDismiss}
                className="py-2 px-4 text-gray-500 hover:text-gray-700 text-sm"
              >
                稍后
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Review notification badge for header
export function ReviewBadge({ count }: { count: number }) {
  if (count === 0) return null;

  return (
    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
      {count > 9 ? '9+' : count}
    </span>
  );
}

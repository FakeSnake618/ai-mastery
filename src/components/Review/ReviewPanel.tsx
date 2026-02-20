'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { getSkillName, getDomainName, DOMAIN_INFO } from '../../../content/skillMetadata';
import {
  loadReviewRecords,
  getTodayReviews,
  getReviewUrgency,
  getReviewStatusText,
  ReviewRecord,
} from '@/lib/spacedReview';

interface ReviewPanelProps {
  onClose: () => void;
  onStartReview?: (skillId: string, domain: string) => void;
}

export default function ReviewPanel({ onClose, onStartReview }: ReviewPanelProps) {
  const { user } = useAppStore();
  const [reviewRecords, setReviewRecords] = useState<ReviewRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'today' | 'all'>('today');

  useEffect(() => {
    const records = loadReviewRecords();
    setReviewRecords(records);
  }, []);

  const todayReviews = getTodayReviews(reviewRecords);
  const overdueReviews = reviewRecords.filter(
    (r) => getReviewUrgency(r.nextReviewAt) === 'overdue'
  );
  const upcomingReviews = reviewRecords.filter(
    (r) => getReviewUrgency(r.nextReviewAt) === 'upcoming'
  );

  const displayReviews = activeTab === 'today'
    ? [...overdueReviews, ...todayReviews]
    : reviewRecords;

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'overdue':
        return 'bg-red-100 border-red-300 text-red-700';
      case 'today':
        return 'bg-orange-100 border-orange-300 text-orange-700';
      case 'upcoming':
        return 'bg-yellow-100 border-yellow-300 text-yellow-700';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-700';
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    const today = new Date();
    const diffDays = Math.floor((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return '今天';
    if (diffDays === 1) return '明天';
    if (diffDays === -1) return '昨天';
    if (diffDays < -1) return `${Math.abs(diffDays)}天前`;
    if (diffDays <= 7) return `${diffDays}天后`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔄</span>
            <div>
              <h2 className="font-bold text-white text-lg">间隔复习</h2>
              <p className="text-white/80 text-sm">科学复习，巩固记忆</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-purple-50 border-b border-purple-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{overdueReviews.length}</p>
            <p className="text-xs text-muted">已过期</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{todayReviews.length}</p>
            <p className="text-xs text-muted">今日待复习</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{reviewRecords.length}</p>
            <p className="text-xs text-muted">总复习计划</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('today')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'today'
                ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                : 'text-muted hover:bg-gray-50'
            }`}
          >
            📅 今日复习 ({overdueReviews.length + todayReviews.length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'all'
                ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                : 'text-muted hover:bg-gray-50'
            }`}
          >
            📚 全部计划 ({reviewRecords.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4" style={{ maxHeight: 'calc(90vh - 280px)' }}>
          {displayReviews.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-6xl mb-4 block">🎉</span>
              <p className="text-muted">
                {activeTab === 'today' ? '今天没有需要复习的技能' : '还没有复习计划'}
              </p>
              <p className="text-sm text-muted mt-2">
                完成技能学习后会自动加入复习计划
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {displayReviews.map((record) => {
                const urgency = getReviewUrgency(record.nextReviewAt);
                const domainInfo = DOMAIN_INFO[record.domain];

                return (
                  <div
                    key={record.skillId}
                    className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{domainInfo?.emoji || '📚'}</span>
                        <div>
                          <h4 className="font-semibold">{getSkillName(record.skillId)}</h4>
                          <p className="text-xs text-muted">{getDomainName(record.domain)}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs border ${getUrgencyColor(urgency)}`}
                      >
                        {getReviewStatusText(urgency)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-4 text-muted">
                        <span>
                          📊 复习次数: {record.reviewCount}
                        </span>
                        <span>
                          📅 计划日期: {formatDate(record.nextReviewAt)}
                        </span>
                      </div>
                      {(urgency === 'overdue' || urgency === 'today') && onStartReview && (
                        <button
                          onClick={() => onStartReview(record.skillId, record.domain)}
                          className="px-4 py-1.5 bg-purple-500 text-white rounded-lg text-sm hover:bg-purple-600 transition-colors"
                        >
                          开始复习
                        </button>
                      )}
                    </div>

                    {/* Review History */}
                    {record.reviewHistory.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-xs text-muted mb-2">复习历史:</p>
                        <div className="flex flex-wrap gap-2">
                          {record.reviewHistory.slice(-5).map((attempt, idx) => (
                            <span
                              key={idx}
                              className={`text-xs px-2 py-1 rounded ${
                                attempt.success
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {new Date(attempt.date).toLocaleDateString('zh-CN')}
                              {attempt.success ? ' ✓' : ' ✗'}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Info Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div>
              <p className="text-sm text-gray-700 font-medium">艾宾浩斯遗忘曲线</p>
              <p className="text-xs text-muted mt-1">
                复习间隔: 2天 → 7天 → 21天。及时复习可以帮助你长期记住所学内容。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import { SharedPromptCard, CardFilter } from '@/lib/community';
import { DOMAIN_INFO } from '../../../content/skillMetadata';
import SharedCardItem from './SharedCardItem';

interface CommunityPanelProps {
  onSelectCard?: (card: SharedPromptCard) => void;
  className?: string;
}

export default function CommunityPanel({
  onSelectCard,
  className = '',
}: CommunityPanelProps) {
  const [cards, setCards] = useState<SharedPromptCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);

  // Filters
  const [selectedDomain, setSelectedDomain] = useState<string>('');
  const [sortBy, setSortBy] = useState<CardFilter['sort']>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [offset, setOffset] = useState(0);

  // Fetch cards
  const fetchCards = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedDomain) params.set('domain', selectedDomain);
      if (sortBy) params.set('sort', sortBy);
      if (searchQuery) params.set('search', searchQuery);
      params.set('limit', '20');
      params.set('offset', reset ? '0' : offset.toString());

      const response = await fetch(`/api/community?${params}`);
      const data = await response.json();

      if (reset) {
        setCards(data.cards);
        setOffset(0);
      } else {
        setCards(prev => [...prev, ...data.cards]);
      }

      setTotal(data.total);
      setHasMore(data.hasMore);
    } catch (error) {
      console.error('Failed to fetch cards:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedDomain, sortBy, searchQuery, offset]);

  // Initial fetch
  useEffect(() => {
    fetchCards(true);
  }, [selectedDomain, sortBy]); // eslint-disable-line react-hooks/exhaustive-deps

  // Search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== undefined) {
        setOffset(0);
        fetchCards(true);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load more
  const loadMore = () => {
    if (!loading && hasMore) {
      setOffset(prev => prev + 20);
      fetchCards(false);
    }
  };

  // Handle card action (like, save, copy)
  const handleCardAction = async (cardId: string, action: 'like' | 'save' | 'report') => {
    try {
      await fetch(`/api/community/${cardId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, user_id: 'current_user' }),
      });

      // Refresh cards after action
      fetchCards(true);
    } catch (error) {
      console.error('Failed to perform action:', error);
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-xl ${className}`}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            社区分享
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {total} 个分享
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 space-y-3">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="搜索提示词..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="
              w-full px-4 py-2 pl-10
              bg-gray-50 dark:bg-gray-800
              border border-gray-200 dark:border-gray-700
              rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-primary
            "
          />
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Domain & Sort */}
        <div className="flex flex-wrap gap-2">
          {/* Domain Filter */}
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value)}
            className="
              px-3 py-1.5 text-sm
              bg-gray-50 dark:bg-gray-800
              border border-gray-200 dark:border-gray-700
              rounded-lg
              focus:outline-none focus:ring-2 focus:ring-primary
            "
          >
            <option value="">全部领域</option>
            {Object.entries(DOMAIN_INFO).map(([id, info]) => (
              <option key={id} value={id}>
                {info.emoji} {info.name}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as CardFilter['sort'])}
            className="
              px-3 py-1.5 text-sm
              bg-gray-50 dark:bg-gray-800
              border border-gray-200 dark:border-gray-700
              rounded-lg
              focus:outline-none focus:ring-2 focus:ring-primary
            "
          >
            <option value="newest">最新</option>
            <option value="most_liked">最多点赞</option>
            <option value="most_saved">最多收藏</option>
          </select>
        </div>
      </div>

      {/* Cards List */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-[600px] overflow-y-auto">
        {loading && cards.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : cards.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <svg
              className="w-12 h-12 mx-auto mb-3 opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
            <p>暂无分享内容</p>
            <p className="text-sm mt-1">成为第一个分享提示词的人吧！</p>
          </div>
        ) : (
          <>
            {cards.map((card) => (
              <SharedCardItem
                key={card.id}
                card={card}
                onLike={() => handleCardAction(card.id, 'like')}
                onSave={() => handleCardAction(card.id, 'save')}
                onSelect={() => onSelectCard?.(card)}
              />
            ))}

            {/* Load More */}
            {hasMore && (
              <div className="p-4 text-center">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="
                    px-4 py-2 text-sm font-medium
                    bg-primary/10 text-primary
                    rounded-lg hover:bg-primary/20
                    transition-colors disabled:opacity-50
                  "
                >
                  {loading ? '加载中...' : '加载更多'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

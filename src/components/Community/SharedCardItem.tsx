'use client';

import { useState } from 'react';
import { SharedPromptCard, hasUserLikedCard, hasUserSavedCard } from '@/lib/community';
import { DOMAIN_COLORS } from '@/lib/skillTreeLayout';

interface SharedCardItemProps {
  card: SharedPromptCard;
  onLike: () => void;
  onSave: () => void;
  onSelect?: () => void;
}

export default function SharedCardItem({
  card,
  onLike,
  onSave,
  onSelect,
}: SharedCardItemProps) {
  const [liked, setLiked] = useState(hasUserLikedCard(card.id, 'current_user'));
  const [saved, setSaved] = useState(hasUserSavedCard(card.id, 'current_user'));
  const [copied, setCopied] = useState(false);

  const domainColor = DOMAIN_COLORS[card.domain]?.primary || '#7c3aed';

  const handleLike = () => {
    setLiked(!liked);
    onLike();
  };

  const handleSave = () => {
    setSaved(!saved);
    onSave();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(card.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days}天前`;
    if (days < 30) return `${Math.floor(days / 7)}周前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div
      className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
      onClick={onSelect}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          {/* Domain Badge */}
          <span
            className="px-2 py-0.5 text-xs font-medium rounded-full"
            style={{
              backgroundColor: `${domainColor}15`,
              color: domainColor,
            }}
          >
            {card.skill_name}
          </span>

          {/* Author */}
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {card.author_name}
          </span>

          {/* Date */}
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {formatDate(card.created_at)}
          </span>
        </div>
      </div>

      {/* Title */}
      <h3 className="font-medium text-gray-900 dark:text-white mb-2">
        {card.title}
      </h3>

      {/* Prompt Preview */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-3">
        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 font-mono">
          {card.prompt}
        </p>
      </div>

      {/* Tags */}
      {card.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {card.tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Notes */}
      {card.notes && (
        <p className="text-sm text-gray-500 dark:text-gray-400 italic mb-3">
          &ldquo;{card.notes}&rdquo;
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
        {/* Like */}
        <button
          onClick={handleLike}
          className={`
            flex items-center gap-1 text-sm
            ${liked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}
            transition-colors
          `}
        >
          <svg
            className="w-4 h-4"
            fill={liked ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <span>{card.likes + (liked ? 1 : 0)}</span>
        </button>

        {/* Save */}
        <button
          onClick={handleSave}
          className={`
            flex items-center gap-1 text-sm
            ${saved ? 'text-primary' : 'text-gray-400 hover:text-primary'}
            transition-colors
          `}
        >
          <svg
            className="w-4 h-4"
            fill={saved ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
            />
          </svg>
          <span>{card.saves + (saved ? 1 : 0)}</span>
        </button>

        {/* Copy */}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-sm text-gray-400 hover:text-primary transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          <span>{copied ? '已复制' : '复制'}</span>
        </button>
      </div>
    </div>
  );
}

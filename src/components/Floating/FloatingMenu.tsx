'use client';

import { useState, useEffect } from 'react';
import { useFeatureUnlock, FeatureName } from '@/lib/featureUnlock';

interface FloatingMenuProps {
  onOpenPanel: (panel: string) => void;
  currentPanel?: string;
}

interface MenuItem {
  id: FeatureName;
  icon: string;
  label: string;
  shortcut?: string;
}

const menuItems: MenuItem[] = [
  { id: 'progress', icon: '📊', label: '学习进度', shortcut: 'P' },
  { id: 'skill_tree', icon: '🌳', label: '技能树', shortcut: 'S' },
  { id: 'cards', icon: '💳', label: '知识卡片', shortcut: 'C' },
  { id: 'achievements', icon: '🏆', label: '成就', shortcut: 'A' },
  { id: 'community', icon: '💬', label: '社区', shortcut: 'K' },
  { id: 'charts', icon: '📈', label: '生成图表', shortcut: 'G' },
  { id: 'ppt', icon: '📽️', label: '生成PPT', shortcut: 'T' },
  { id: 'review', icon: '🔄', label: '复习', shortcut: 'R' },
  { id: 'settings', icon: '⚙️', label: '设置', shortcut: ',' },
];

export default function FloatingMenu({ onOpenPanel, currentPanel }: FloatingMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const { isUnlocked, conversationCount } = useFeatureUnlock();

  // 首次对话后显示浮动菜单
  useEffect(() => {
    if (conversationCount >= 1) {
      setIsVisible(true);
    }
  }, [conversationCount]);

  if (!isVisible) return null;

  const availableItems = menuItems.filter(item => isUnlocked(item.id));

  return (
    <>
      {/* 遮罩层 */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 浮动按钮容器 */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col-reverse items-end gap-3">
        {/* 展开的菜单项 */}
        <div
          className={`
            flex flex-col gap-2 transition-all duration-300 ease-out
            ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}
          `}
        >
          {availableItems.map((item, index) => (
            <button
              key={item.id}
              onClick={() => {
                onOpenPanel(item.id);
                setIsOpen(false);
              }}
              className={`
                group flex items-center gap-3
                px-4 py-3 rounded-xl
                bg-card-bg/90 backdrop-blur-md
                border border-card-border
                shadow-lg
                hover:bg-primary/10 hover:border-primary/30
                transition-all duration-200
                ${currentPanel === item.id ? 'ring-2 ring-primary/50' : ''}
              `}
              style={{
                transform: isOpen ? 'translateX(0)' : 'translateX(20px)',
                transitionDelay: isOpen ? `${index * 50}ms` : '0ms',
              }}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm font-medium text-foreground whitespace-nowrap">
                {item.label}
              </span>
              {item.shortcut && (
                <kbd className="ml-2 px-2 py-0.5 text-xs bg-muted/50 rounded text-muted">
                  {item.shortcut}
                </kbd>
              )}
            </button>
          ))}
        </div>

        {/* 主按钮 */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            w-14 h-14 rounded-full
            bg-gradient-to-br from-primary to-primary-light
            text-white shadow-lg
            flex items-center justify-center
            transition-all duration-300
            hover:scale-110 hover:shadow-xl hover:shadow-primary/30
            active:scale-95
            ${isOpen ? 'rotate-90' : 'rotate-0'}
          `}
        >
          <svg
            className="w-6 h-6 transition-transform duration-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={isOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
            />
          </svg>
        </button>
      </div>
    </>
  );
}

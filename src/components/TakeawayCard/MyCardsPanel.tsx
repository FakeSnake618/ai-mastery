'use client';

import { useState, useEffect } from 'react';

interface SavedCard {
  id: number;
  title: string;
  points: string[];
  skillId: string;
  createdAt: string;
}

interface MyCardsPanelProps {
  onClose: () => void;
}

export default function MyCardsPanel({ onClose }: MyCardsPanelProps) {
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'skill'>('date');

  useEffect(() => {
    const savedCards = JSON.parse(localStorage.getItem('takeaway_cards') || '[]');
    setCards(savedCards);
  }, []);

  const filteredCards = cards
    .filter((card) =>
      card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.skillId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.points.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return a.skillId.localeCompare(b.skillId);
    });

  const handleDeleteCard = (cardId: number) => {
    const updatedCards = cards.filter((c) => c.id !== cardId);
    setCards(updatedCards);
    localStorage.setItem('takeaway_cards', JSON.stringify(updatedCards));
  };

  const handleCopyCard = async (card: SavedCard) => {
    const cardContent = `📋 ${card.title}
━━━━━━━━━━
${card.points.map((p) => `✓ ${p}`).join('\n')}

🎓 来自 AI驾驭力 - ${card.skillId}`;

    try {
      await navigator.clipboard.writeText(cardContent);
      alert('已复制到剪贴板');
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleExportAll = () => {
    const allCards = cards
      .map(
        (card) =>
          `📋 ${card.title}
━━━━━━━━━━
${card.points.map((p) => `✓ ${p}`).join('\n')}
🎓 来自 AI驾驭力 - ${card.skillId}
📅 保存时间: ${new Date(card.createdAt).toLocaleDateString()}
`
      )
      .join('\n\n---\n\n');

    const blob = new Blob([allCards], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai-mastery-cards.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // 按技能分组
  const groupedCards = filteredCards.reduce((acc, card) => {
    const domain = card.skillId.split('_')[0];
    if (!acc[domain]) {
      acc[domain] = [];
    }
    acc[domain].push(card);
    return acc;
  }, {} as Record<string, SavedCard[]>);

  const domainNames: Record<string, string> = {
    pb: '💬 提示词基础',
    ww: '✍️ 职场写作',
    la: '📚 学习与成长',
    ds: '📊 数据分析',
    pp: '📽️ PPT制作',
    ac: '🤖 自动化',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-light px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🗃️</span>
            <div>
              <h2 className="font-bold text-white text-lg">我的知识卡片</h2>
              <p className="text-white/80 text-sm">共 {cards.length} 张卡片</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Controls */}
        <div className="px-6 py-4 border-b border-card-border bg-gray-50">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="搜索卡片..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 rounded-xl border border-card-border focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">🔍</span>
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted">排序：</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'skill')}
                className="px-3 py-2 rounded-xl border border-card-border focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="date">按时间</option>
                <option value="skill">按技能</option>
              </select>
            </div>

            {/* Export */}
            {cards.length > 0 && (
              <button
                onClick={handleExportAll}
                className="px-4 py-2 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors text-sm"
              >
                📤 导出全部
              </button>
            )}
          </div>
        </div>

        {/* Cards List */}
        <div className="flex-1 overflow-y-auto p-6" style={{ maxHeight: 'calc(80vh - 200px)' }}>
          {cards.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">还没有保存的卡片</h3>
              <p className="text-muted text-sm">
                在学习过程中，点击「保存」按钮可以将知识卡片保存到这里
              </p>
            </div>
          ) : filteredCards.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">没有找到匹配的卡片</h3>
              <p className="text-muted text-sm">试试其他搜索词</p>
            </div>
          ) : sortBy === 'skill' ? (
            // 按技能分组显示
            <div className="space-y-6">
              {Object.entries(groupedCards).map(([domain, domainCards]) => (
                <div key={domain}>
                  <h3 className="font-medium text-gray-600 mb-3 flex items-center gap-2">
                    {domainNames[domain] || domain}
                    <span className="text-sm text-muted">({domainCards.length})</span>
                  </h3>
                  <div className="grid gap-4">
                    {domainCards.map((card) => (
                      <CardItem
                        key={card.id}
                        card={card}
                        onCopy={() => handleCopyCard(card)}
                        onDelete={() => handleDeleteCard(card.id)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // 按时间排序显示
            <div className="grid gap-4">
              {filteredCards.map((card) => (
                <CardItem
                  key={card.id}
                  card={card}
                  onCopy={() => handleCopyCard(card)}
                  onDelete={() => handleDeleteCard(card.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CardItem({
  card,
  onCopy,
  onDelete,
}: {
  card: SavedCard;
  onCopy: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-card-border shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center justify-between cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">📋</span>
          <div>
            <h4 className="font-medium text-gray-800">{card.title}</h4>
            <p className="text-xs text-muted">
              {card.skillId} · {new Date(card.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted text-sm">{expanded ? '收起' : '展开'}</span>
          <span className={`transition-transform ${expanded ? 'rotate-180' : ''}`}>▼</span>
        </div>
      </div>

      {/* Content */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-card-border">
          <ul className="mt-3 space-y-2">
            {card.points.map((point, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-success mt-0.5">✓</span>
                <span className="text-sm text-gray-700">{point}</span>
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="mt-4 flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCopy();
              }}
              className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              📋 复制
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm('确定要删除这张卡片吗？')) {
                  onDelete();
                }
              }}
              className="px-3 py-1.5 text-sm bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
            >
              🗑️ 删除
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

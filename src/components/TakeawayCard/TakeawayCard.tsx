'use client';

import { useState } from 'react';

interface TakeawayCardProps {
  title: string;
  points: string[];
  skillId: string;
  onClose?: () => void;
}

export default function TakeawayCard({ title, points, skillId, onClose }: TakeawayCardProps) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const cardContent = `📋 ${title}
━━━━━━━━━━
${points.map((p) => `✓ ${p}`).join('\n')}

🎓 来自 AI驾驭力 - ${skillId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cardContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleSave = () => {
    // Save to localStorage
    const savedCards = JSON.parse(localStorage.getItem('takeaway_cards') || '[]');
    const newCard = {
      id: Date.now(),
      title,
      points,
      skillId,
      createdAt: new Date().toISOString(),
    };
    savedCards.push(newCard);
    localStorage.setItem('takeaway_cards', JSON.stringify(savedCards));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `AI驾驭力 - ${title}`,
          text: cardContent,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="my-4 animate-fade-in-up">
      <div className="bg-gradient-to-br from-primary/5 to-primary-light/5 dark:from-primary/10 dark:to-primary-light/10 rounded-2xl border border-primary/20 overflow-hidden shadow-lg">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-light px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎁</span>
            <div>
              <h3 className="font-bold text-white">外卖卡片</h3>
              <p className="text-xs text-white/80">保存这个技能的要点</p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
            >
              ✕
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h4 className="font-bold text-lg mb-3 gradient-text">{title}</h4>
          <div className="bg-card-bg rounded-xl p-4 border border-card-border">
            <ul className="space-y-2">
              {points.map((point, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-success mt-0.5">✓</span>
                  <span className="text-sm text-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="px-4 pb-4 flex gap-2">
          <button
            onClick={handleCopy}
            className="flex-1 py-2 px-4 rounded-xl border border-card-border bg-card-bg hover:bg-surface-hover transition-colors flex items-center justify-center gap-2 text-sm"
          >
            {copied ? (
              <>
                <span className="text-success">✓</span>
                <span className="text-success">已复制</span>
              </>
            ) : (
              <>
                <span>📋</span>
                <span className="text-foreground">复制</span>
              </>
            )}
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2 px-4 rounded-xl border border-card-border bg-card-bg hover:bg-surface-hover transition-colors flex items-center justify-center gap-2 text-sm"
          >
            {saved ? (
              <>
                <span className="text-success">✓</span>
                <span className="text-success">已保存</span>
              </>
            ) : (
              <>
                <span>💾</span>
                <span className="text-foreground">保存</span>
              </>
            )}
          </button>
          <button
            onClick={handleShare}
            className="flex-1 py-2 px-4 rounded-xl bg-primary text-white hover:bg-primary-dark transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <span>📤</span>
            <span>分享</span>
          </button>
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-surface border-t border-card-border">
          <p className="text-xs text-muted text-center">
            💡 提示：保存的卡片可以在"我的卡片"中查看
          </p>
        </div>
      </div>
    </div>
  );
}

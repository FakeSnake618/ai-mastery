// Practice Input Component
// 练习输入区域 - 用于practice阶段让用户输入提示词

import { useState } from 'react';

interface PracticeInputProps {
  skillId: string;
  onSubmit: (prompt: string) => void;
  isLoading?: boolean;
}

export default function PracticeInput({ skillId, onSubmit, isLoading }: PracticeInputProps) {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onSubmit(prompt.trim());
    }
  };

  return (
    <div className="my-6 p-4 bg-gradient-to-r from-primary/5 to-success/5 rounded-xl border border-primary/20">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">✍️</span>
        <h3 className="font-medium text-sm">现在轮到你来试试！</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="在这里写下你的提示词..."
          className="w-full p-3 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none"
          rows={4}
          disabled={isLoading}
        />

        <div className="flex items-center justify-between">
          <p className="text-xs text-muted">
            提示：包含背景信息 + 具体任务 + 期望输出
          </p>
          <button
            type="submit"
            disabled={!prompt.trim() || isLoading}
            className="px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? '发送中...' : '发给AI看看 →'}
          </button>
        </div>
      </form>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';

interface WelcomeScreenProps {
  onStart: () => void;
}

export default function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const [mounted, setMounted] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const { user } = useAppStore();

  useEffect(() => {
    setMounted(true);
    // 延迟显示按钮，创造悬念感
    const timer = setTimeout(() => {
      setShowButton(true);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  if (!mounted) return null;

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
      {/* Logo / Title */}
      <div
        className={`
          transition-all duration-1000 ease-out
          ${showButton ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
        `}
      >
        <div className="text-center mb-12">
          {/* 主标题 - 极简大字号 */}
          <h1 className="text-5xl md:text-7xl font-bold mb-4 tracking-tight">
            <span className="bg-gradient-to-r from-primary via-purple-500 to-primary-light bg-clip-text text-transparent">
              AI驾驭力
            </span>
          </h1>

          {/* 副标题 - 极简 */}
          <p className="text-lg md:text-xl text-muted max-w-md mx-auto font-light">
            掌握AI，驾驭未来
          </p>
        </div>

        {/* 开始按钮 */}
        <div className="flex justify-center">
          <button
            onClick={onStart}
            className="
              group relative px-8 py-4
              bg-gradient-to-r from-primary to-primary-light
              rounded-2xl
              text-white font-medium text-lg
              overflow-hidden
              transition-all duration-500
              hover:scale-105 hover:shadow-2xl hover:shadow-primary/30
              active:scale-95
            "
          >
            {/* 按钮背景动画 */}
            <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />

            {/* 按钮文字 */}
            <span className="relative flex items-center gap-2">
              <span>开始你的AI之旅</span>
              <svg
                className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </span>
          </button>
        </div>

        {/* 用户已学习的提示 */}
        {user.stats.total_skills_mastered > 0 && (
          <p className="text-center mt-8 text-sm text-muted">
            欢迎回来！你已掌握 {user.stats.total_skills_mastered} 个技能
          </p>
        )}

        {/* 底部极简提示 */}
        <p className="text-center mt-16 text-xs text-muted/50">
          点击上方按钮，开始智能对话
        </p>
      </div>

      {/* 背景装饰 - 极简光晕 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary-light/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>
    </div>
  );
}

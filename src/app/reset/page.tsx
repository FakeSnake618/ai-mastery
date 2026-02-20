'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ResetPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'clearing' | 'done'>('clearing');

  useEffect(() => {
    // 清除所有相关的 localStorage
    const keysToRemove = [
      'ai-mastery-storage',
      'feature-unlock-storage',
      'onboarding_completed',
      'has_visited_before',
      'last_visit_date',
      'adaptive_learning_data',
      'takeaway_cards',
      'review_records',
    ];

    for (const key of keysToRemove) {
      localStorage.removeItem(key);
    }

    console.log('Cleared localStorage:', keysToRemove);
    setStatus('done');

    // 短暂延迟后跳转回主页
    setTimeout(() => {
      router.push('/');
    }, 1000);
  }, [router]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-6">
          {status === 'clearing' ? '🧹' : '✨'}
        </div>
        <h1 className="text-2xl font-bold mb-4">
          {status === 'clearing' ? '正在清除缓存...' : '缓存已清除！'}
        </h1>
        <p className="text-muted">
          {status === 'clearing' ? '请稍候...' : '正在返回首页...'}
        </p>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useAppStore } from '@/lib/store';
import ChatInterface from '@/components/Chat/ChatInterface';
import SkillTreePanel from '@/components/SkillTree/SkillTreePanel';
import OnboardingFlow from '@/components/Onboarding/OnboardingFlow';
import { AchievementPanel, AchievementNotification } from '@/components/Achievements/AchievementNotification';
import MyCardsPanel from '@/components/TakeawayCard/MyCardsPanel';
import SettingsPanel from '@/components/Settings/SettingsPanel';
import StatsPanel from '@/components/Stats/StatsPanel';
import ReviewPanel from '@/components/Review/ReviewPanel';
import ReviewReminder from '@/components/Review/ReviewReminder';
import { ThemeToggle } from '@/components/Theme';
import { getSkillName, getTeacherName } from '../../content/skillMetadata';
import { loadReviewRecords, getTodayReviews } from '../lib/spacedReview';
import WelcomeScreen from '@/components/Hero/WelcomeScreen';
import ImmersiveBackground from '@/components/Hero/ImmersiveBackground';
import FloatingMenu from '@/components/Floating/FloatingMenu';
import { useFeatureUnlock } from '@/lib/featureUnlock';

// 动态导入背景组件
const ParticlesBackground = dynamic(
  () => import('@/components/Particles/ParticlesBackground'),
  { ssr: false }
);

function Header({
  onSettingsClick,
  achievementCount,
  reviewCount,
}: {
  onSettingsClick: () => void;
  achievementCount: number;
  reviewCount: number;
}) {
  const { user } = useAppStore();
  const { isUnlocked } = useFeatureUnlock();

  return (
    <header className="fixed top-0 left-0 right-0 z-40 glass border-b border-card-border">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center">
            <span className="text-white text-xl">🎓</span>
          </div>
          <div>
            <h1 className="font-bold text-lg gradient-text">AI驾驭力</h1>
            <p className="text-xs text-muted">掌握AI，驾驭未来</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* XP Badge - 解锁后显示 */}
          {isUnlocked('progress') && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary">
              <span className="text-sm font-medium">⚡ {user.stats.xp} XP</span>
            </div>
          )}

          {/* Streak Badge - 解锁后显示 */}
          {isUnlocked('progress') && user.stats.streak_days > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-warning/10 text-warning">
              <span className="text-sm font-medium">🔥 {user.stats.streak_days}天</span>
            </div>
          )}

          {/* Theme Toggle */}
          <ThemeToggle compact />

          {/* 复习徽章 - 解锁后显示 */}
          {isUnlocked('review') && reviewCount > 0 && (
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors relative">
              <span>🔄</span>
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {reviewCount}
              </span>
            </button>
          )}

          {/* 成就徽章 - 解锁后显示 */}
          {isUnlocked('achievements') && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-warning/10 dark:bg-warning/20 text-warning hover:bg-warning/20 dark:hover:bg-warning/30 transition-colors cursor-pointer">
              <span>🏆</span>
              <span className="text-sm font-medium">{achievementCount}</span>
            </div>
          )}

          {/* 卡片徽章 - 解锁后显示 */}
          {isUnlocked('cards') && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400">
              <span>🗃️</span>
              <span className="text-sm font-medium">{user.stats.total_skills_mastered}</span>
            </div>
          )}

          {/* Settings Button */}
          <button
            onClick={onSettingsClick}
            className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 transition-colors"
          >
            ⚙️
          </button>
        </div>
      </div>
    </header>
  );
}

function CurrentSkillIndicator() {
  const { currentSkillId, currentTeacherId, teachingStep } = useAppStore();

  const stepLabels: Record<string, string> = {
    diagnose: '诊断',
    explain: '讲解',
    demo: '示范',
    practice: '实操',
    feedback: '点评',
    retry: '再试',
    recap: '总结',
  };

  // 即使没有currentSkillId，也显示当前状态
  const isOrchestrator = currentTeacherId === 'orchestrator';

  // 获取当前阶段标签
  const currentStepLabel = isOrchestrator ? '了解需求' : (stepLabels[teachingStep] || '学习中');

  const skillName = currentSkillId ? getSkillName(currentSkillId) : null;
  const teacherName = getTeacherName(currentTeacherId);

  return (
    <div className="fixed top-16 right-4 z-20 glass rounded-lg p-2 shadow-md border border-card-border max-w-[160px] text-xs">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <span>{isOrchestrator ? '🤝' : '📚'}</span>
        </div>
        <div>
          <p className="text-xs text-muted">{isOrchestrator ? '了解需求' : '正在学习'}</p>
          <p className="font-medium text-sm">{skillName || 'AI驾驭力'}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted">
        <span>👨‍🏫 {teacherName}</span>
        <span>•</span>
        <span>📍 {currentStepLabel}</span>
      </div>
    </div>
  );
}

export default function Home() {
  const { checkDailyStreak, user, checkAndUnlockAchievements, isTyping, messages } = useAppStore();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showMyCards, setShowMyCards] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [newAchievement, setNewAchievement] = useState<string | null>(null);
  const [reviewCount, setReviewCount] = useState(0);

  // 欢迎模式 - 首次访问显示欢迎页
  const [welcomeMode, setWelcomeMode] = useState(true);
  const { isUnlocked, incrementConversation } = useFeatureUnlock();

  // Visual state for particles
  const [visualMode, setVisualMode] = useState<'idle' | 'speaking' | 'typing' | 'thinking'>('idle');

  // Update visual mode based on typing state
  useEffect(() => {
    if (isTyping) {
      setVisualMode('typing');
    } else {
      setVisualMode('idle');
    }
  }, [isTyping]);

  useEffect(() => {
    // 检查每日签到
    checkDailyStreak();

    // 检查是否需要显示引导
    const hasCompletedOnboarding = localStorage.getItem('onboarding_completed');
    if (!hasCompletedOnboarding) {
      setShowOnboarding(true);
    }

    // 检查成就
    const unlocked = checkAndUnlockAchievements();
    if (unlocked.length > 0) {
      setNewAchievement(unlocked[0]);
    }

    // 检查是否首次访问
    const hasVisited = localStorage.getItem('has_visited_before');
    if (hasVisited && messages.length > 0) {
      setWelcomeMode(false);
    }
  }, [checkDailyStreak, checkAndUnlockAchievements, messages.length]);

  // 加载复习数量
  useEffect(() => {
    const updateReviewCount = () => {
      const records = loadReviewRecords();
      const todayReviews = getTodayReviews(records);
      const overdue = records.filter(r => new Date(r.nextReviewAt) < new Date());
      setReviewCount(todayReviews.length + overdue.length);
    };

    updateReviewCount();
    const interval = setInterval(updateReviewCount, 60000);

    return () => clearInterval(interval);
  }, []);

  // 监听消息变化，增加对话计数
  useEffect(() => {
    if (messages.length > 0 && !welcomeMode) {
      incrementConversation();
      localStorage.setItem('has_visited_before', 'true');
    }
  }, [messages.length, welcomeMode, incrementConversation]);

  const handleOnboardingComplete = () => {
    localStorage.setItem('onboarding_completed', 'true');
    setShowOnboarding(false);
  };

  const handleStartConversation = () => {
    setWelcomeMode(false);
    localStorage.setItem('has_visited_before', 'true');
  };

  // 处理浮动菜单打开面板
  const handleOpenPanel = (panel: string) => {
    switch (panel) {
      case 'progress':
      case 'skill_tree':
        setShowStats(true);
        break;
      case 'cards':
        setShowMyCards(true);
        break;
      case 'achievements':
        setShowAchievements(true);
        break;
      case 'community':
        // 社区功能待实现
        break;
      case 'charts':
        // 图表功能待实现
        break;
      case 'ppt':
        // PPT功能待实现
        break;
      case 'review':
        setShowReview(true);
        break;
      case 'settings':
        setShowSettings(true);
        break;
    }
  };

  return (
    <main className="min-h-screen">
      {/* 欢迎模式：沉浸式背景 */}
      {welcomeMode ? (
        <ImmersiveBackground />
      ) : (
        // 对话模式：粒子背景
        <ParticlesBackground visualState={{ mode: visualMode, intensity: isTyping ? 0.6 : 0 }} />
      )}

      {/* Header - 欢迎模式隐藏 */}
      {!welcomeMode && (
        <Header
          onSettingsClick={() => setShowSettings(true)}
          achievementCount={user.achievements?.length || 0}
          reviewCount={reviewCount}
        />
      )}

      {/* 欢迎屏幕 */}
      {welcomeMode && <WelcomeScreen onStart={handleStartConversation} />}

      {/* 非欢迎模式：显示聊天界面 */}
      {!welcomeMode && (
        <>
          {/* Main Chat Interface */}
          <div className="h-screen relative z-10">
            <ChatInterface />
          </div>

          {/* 浮动功能菜单 */}
          <FloatingMenu onOpenPanel={handleOpenPanel} />
        </>
      )}

      {/* Skill Tree Modal */}
      <SkillTreePanel />

      {/* Onboarding Flow */}
      {showOnboarding && (
        <OnboardingFlow onComplete={handleOnboardingComplete} />
      )}

      {/* My Cards Panel */}
      {showMyCards && (
        <MyCardsPanel onClose={() => setShowMyCards(false)} />
      )}

      {/* Settings Panel */}
      {showSettings && (
        <SettingsPanel onClose={() => setShowSettings(false)} />
      )}

      {/* Stats Panel */}
      {showStats && (
        <StatsPanel onClose={() => setShowStats(false)} />
      )}

      {/* Review Panel */}
      {showReview && (
        <ReviewPanel
          onClose={() => setShowReview(false)}
          onStartReview={(skillId, domain) => {
            console.log('Starting review for:', skillId, domain);
            setShowReview(false);
          }}
        />
      )}

      {/* Achievement Panel */}
      {showAchievements && (
        <AchievementPanel
          unlockedIds={user.achievements || []}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {/* Achievement Notification */}
      {newAchievement && (
        <AchievementNotification
          achievementId={newAchievement}
          onClose={() => setNewAchievement(null)}
        />
      )}

      {/* Review Reminder */}
      {reviewCount > 0 && !showReview && !welcomeMode && (
        <ReviewReminder
          onOpenReview={() => setShowReview(true)}
          onDismiss={() => {}}
        />
      )}
    </main>
  );
}

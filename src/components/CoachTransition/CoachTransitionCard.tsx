'use client';

import { useState, useEffect, useCallback } from 'react';
import { CoachConfig, getCoachColorTheme, getCoachFarewellMessage, teacherIdToCoachId, getCoachConfig } from '@/lib/coachConfig';
import { CoachCard } from './CoachCard';
import { CoachIntro } from './CoachIntro';
import { TransitionPhase, TIMING, EASING } from '@/lib/coachAnimations';
import { getSkillName, TEACHER_INFO } from '../../../content/skillMetadata';

export interface CoachTransitionCardProps {
  oldCoachId?: string;
  newCoachId: string;
  skillId: string;
  skillName?: string;
  estimatedTime?: string;
  onConfirm: () => void;
  onSkip?: () => void;
  autoProceed?: boolean;
  autoProceedDelay?: number;
  className?: string;
}

type TransitionStage = 'farewell' | 'transitioning' | 'intro' | 'ready';

/**
 * Beautiful animated transition card for switching between coaches
 * Shows old coach farewell, transition animation, and new coach introduction
 */
export function CoachTransitionCard({
  oldCoachId,
  newCoachId,
  skillId,
  skillName: propSkillName,
  estimatedTime = '10-15 minutes',
  onConfirm,
  onSkip,
  autoProceed = false,
  autoProceedDelay = TIMING.AUTO_PROCEED_DELAY,
  className = '',
}: CoachTransitionCardProps) {
  const [stage, setStage] = useState<TransitionStage>('farewell');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [oldCoachGone, setOldCoachGone] = useState(false);
  const [showNewCoach, setShowNewCoach] = useState(false);
  const [showSkillInfo, setShowSkillInfo] = useState(false);

  // Get coach configs
  const coachConfigId = teacherIdToCoachId(newCoachId);
  const newCoach = getCoachConfig(coachConfigId);
  const oldCoach = oldCoachId ? getCoachConfig(teacherIdToCoachId(oldCoachId)) : null;

  const skillName = propSkillName || getSkillName(skillId);
  const colorTheme = getCoachColorTheme(coachConfigId);

  // Handle stage transitions
  useEffect(() => {
    if (stage === 'farewell') {
      // Show farewell for a moment
      const timer = setTimeout(() => {
        setStage('transitioning');
      }, TIMING.FADE_OUT_DURATION + 500);

      return () => clearTimeout(timer);
    }

    if (stage === 'transitioning') {
      // Animate old coach out
      setOldCoachGone(true);

      const timer1 = setTimeout(() => {
        setShowNewCoach(true);
      }, TIMING.COACH_EXIT_DURATION);

      const timer2 = setTimeout(() => {
        setStage('intro');
      }, TIMING.COACH_EXIT_DURATION + TIMING.COACH_ENTER_DURATION);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }

    if (stage === 'intro') {
      // Show skill info after intro
      const timer = setTimeout(() => {
        setShowSkillInfo(true);
        setStage('ready');
      }, TIMING.SKILL_REVEAL_DELAY + TIMING.SKILL_REVEAL_DURATION);

      return () => clearTimeout(timer);
    }
  }, [stage]);

  // Auto-proceed countdown
  useEffect(() => {
    if (stage === 'ready' && autoProceed) {
      setCountdown(Math.ceil(autoProceedDelay / 1000));

      const countdownInterval = setInterval(() => {
        setCountdown((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(countdownInterval);
            return null;
          }
          return prev - 1;
        });
      }, 1000);

      const proceedTimer = setTimeout(() => {
        onConfirm();
      }, autoProceedDelay);

      return () => {
        clearInterval(countdownInterval);
        clearTimeout(proceedTimer);
      };
    }
  }, [stage, autoProceed, autoProceedDelay, onConfirm]);

  // Handle skip
  const handleSkip = useCallback(() => {
    if (onSkip) {
      onSkip();
    } else {
      onConfirm();
    }
  }, [onSkip, onConfirm]);

  // Render old coach farewell
  const renderFarewell = () => {
    if (!oldCoach) return null;

    const farewellMessage = getCoachFarewellMessage(
      teacherIdToCoachId(oldCoachId!),
      skillName
    );

    return (
      <div
        className={`
          transition-all duration-300
          ${oldCoachGone ? 'opacity-0 -translate-x-full' : 'opacity-100 translate-x-0'}
        `}
        style={{
          transitionTimingFunction: EASING.EASE_OUT,
          transitionDuration: `${TIMING.COACH_EXIT_DURATION}ms`,
        }}
      >
        <div className="text-center mb-4">
          <div
            className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl"
            style={{
              background: `linear-gradient(135deg, ${getCoachColorTheme(teacherIdToCoachId(oldCoachId!)).primary} 0%, ${getCoachColorTheme(teacherIdToCoachId(oldCoachId!)).secondary} 100%)`,
            }}
          >
            {oldCoach.avatar}
          </div>
          <p className="text-lg font-semibold text-foreground">{oldCoach.name}</p>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-4 border border-card-border">
          <p className="text-muted text-sm italic">&ldquo;{farewellMessage}&rdquo;</p>
        </div>
      </div>
    );
  };

  // Render new coach intro
  const renderNewCoachIntro = () => {
    if (!newCoach) return null;

    return (
      <div
        className={`
          transition-all duration-500
          ${showNewCoach ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}
        `}
        style={{
          transitionTimingFunction: EASING.SPRING,
          transitionDuration: `${TIMING.COACH_ENTER_DURATION}ms`,
        }}
      >
        <CoachCard
          coach={newCoach}
          size="lg"
          showVoicePreview={false}
          isActive={true}
        />
      </div>
    );
  };

  // Render skill info
  const renderSkillInfo = () => {
    if (!showSkillInfo) return null;

    return (
      <div
        className={`
          mt-4 p-4 bg-white rounded-xl border shadow-sm
          transition-all duration-300
          ${showSkillInfo ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
        `}
        style={{
          borderColor: colorTheme.accent,
          transitionTimingFunction: EASING.EASE_OUT,
        }}
      >
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${colorTheme.primary}15` }}
          >
            <svg
              className="w-4 h-4"
              style={{ color: colorTheme.primary }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <div>
            <p className="text-xs text-muted">Skill to learn</p>
            <p className="font-semibold text-foreground">{skillName}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{estimatedTime}</span>
          </div>
        </div>
      </div>
    );
  };

  // Render action button
  const renderActionButton = () => {
    if (stage !== 'ready') return null;

    return (
      <div
        className={`
          mt-4 transition-all duration-300
          ${showSkillInfo ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
        `}
      >
        <button
          onClick={onConfirm}
          className={`
            w-full py-3 rounded-xl font-semibold text-white
            transition-all duration-300 transform
            hover:scale-105 active:scale-95
            animate-pulse-button
          `}
          style={{
            background: `linear-gradient(135deg, ${colorTheme.primary} 0%, ${colorTheme.secondary} 100%)`,
            boxShadow: `0 4px 15px ${colorTheme.primary}40`,
          }}
        >
          <span className="flex items-center justify-center gap-2">
            <span>Let&apos;s go!</span>
            {countdown !== null && (
              <span className="text-sm opacity-80">({countdown}s)</span>
            )}
          </span>
        </button>

        <button
          onClick={handleSkip}
          className="w-full mt-2 py-2 text-sm text-muted hover:text-foreground transition-colors"
        >
          Skip animation
        </button>
      </div>
    );
  };

  if (!newCoach) {
    // Fallback for unknown coach
    const teacherInfo = TEACHER_INFO[newCoachId];
    return (
      <div className={`animate-fade-in-up p-6 bg-gradient-to-r from-primary/5 to-primary-light/5 rounded-2xl border border-primary/20 ${className}`}>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-light to-primary flex items-center justify-center text-2xl">
            {teacherInfo?.emoji || '🎓'}
          </div>
          <div>
            <h3 className="font-bold text-lg">{teacherInfo?.name || newCoachId}</h3>
            <p className="text-sm text-muted">{teacherInfo?.description || 'About to start teaching'}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 mb-4 border border-card-border">
          <p className="text-sm text-muted mb-1">About to learn</p>
          <p className="font-semibold">{skillName}</p>
        </div>
        <button
          onClick={onConfirm}
          className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-colors"
        >
          Start Learning
        </button>
      </div>
    );
  }

  return (
    <div
      className={`
        animate-fade-in-up p-6 rounded-2xl overflow-hidden
        bg-gradient-to-br from-white to-gray-50
        border-2 shadow-lg
        ${className}
      `}
      style={{
        borderColor: colorTheme.accent,
      }}
    >
      {/* Stage indicator */}
      <div className="flex items-center justify-center gap-2 mb-4">
        {['farewell', 'transition', 'intro', 'ready'].map((s, i) => (
          <div
            key={s}
            className={`
              w-2 h-2 rounded-full transition-all duration-300
              ${stage === 'farewell' && i === 0 ? 'bg-primary w-4' :
                stage === 'transitioning' && i === 1 ? 'bg-primary w-4' :
                stage === 'intro' && i === 2 ? 'bg-primary w-4' :
                stage === 'ready' && i === 3 ? 'bg-primary w-4' :
                'bg-gray-300'}
            `}
          />
        ))}
      </div>

      {/* Content based on stage */}
      <div className="relative min-h-[200px]">
        {(stage === 'farewell' || stage === 'transitioning') && renderFarewell()}
        {(stage === 'transitioning' || stage === 'intro' || stage === 'ready') && renderNewCoachIntro()}
        {renderSkillInfo()}
        {renderActionButton()}
      </div>
    </div>
  );
}

export default CoachTransitionCard;

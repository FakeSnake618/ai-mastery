'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import {
  TransitionPhase,
  TIMING,
  getTotalTransitionTime,
  TRANSITION_SEQUENCE,
  AnimationState,
  INITIAL_ANIMATION_STATE,
} from '@/lib/coachAnimations';

export interface CoachTransitionData {
  oldCoachId: string;
  newCoachId: string;
  skillId: string;
  skillName: string;
  estimatedTime?: string;
}

export interface UseCoachTransitionOptions {
  // Whether to auto-proceed after transition animation completes
  autoProceed?: boolean;
  // Delay before auto-proceeding (default: TIMING.AUTO_PROCEED_DELAY)
  autoProceedDelay?: number;
  // Callback when transition completes
  onComplete?: () => void;
  // Callback when user manually skips
  onSkip?: () => void;
}

export interface UseCoachTransitionReturn {
  // Current transition data
  transitionData: CoachTransitionData | null;
  // Whether transition is currently active
  isActive: boolean;
  // Current animation phase
  currentPhase: TransitionPhase;
  // Animation progress (0-100)
  progress: number;
  // Whether auto-proceed timer is running
  isAutoProceeding: boolean;
  // Time remaining until auto-proceed (in seconds)
  autoProceedCountdown: number;
  // Start a new transition
  startTransition: (data: CoachTransitionData) => void;
  // Skip the transition animation
  skipTransition: () => void;
  // Complete the transition manually
  completeTransition: () => void;
  // Cancel the transition
  cancelTransition: () => void;
}

/**
 * Hook for managing coach transition animations
 * Handles animation phases, auto-proceed timer, and manual controls
 */
export function useCoachTransition(
  options: UseCoachTransitionOptions = {}
): UseCoachTransitionReturn {
  const {
    autoProceed = true,
    autoProceedDelay = TIMING.AUTO_PROCEED_DELAY,
    onComplete,
    onSkip,
  } = options;

  // Transition data state
  const [transitionData, setTransitionData] = useState<CoachTransitionData | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [animationState, setAnimationState] = useState<AnimationState>(INITIAL_ANIMATION_STATE);
  const [isAutoProceeding, setIsAutoProceeding] = useState(false);
  const [autoProceedCountdown, setAutoProceedCountdown] = useState(0);

  // Refs for timers
  const phaseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const autoProceedTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Clear all timers
  const clearAllTimers = useCallback(() => {
    if (phaseTimerRef.current) {
      clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    if (autoProceedTimerRef.current) {
      clearTimeout(autoProceedTimerRef.current);
      autoProceedTimerRef.current = null;
    }
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  // Handle transition completion
  const handleComplete = useCallback(() => {
    clearAllTimers();
    setIsActive(false);
    setIsAutoProceeding(false);
    setAnimationState(INITIAL_ANIMATION_STATE);
    setAutoProceedCountdown(0);
    onComplete?.();
  }, [clearAllTimers, onComplete]);

  // Start auto-proceed countdown
  const startAutoProceedTimer = useCallback(() => {
    if (!autoProceed) return;

    setIsAutoProceeding(true);
    setAutoProceedCountdown(Math.ceil(autoProceedDelay / 1000));

    // Update countdown every second
    countdownTimerRef.current = setInterval(() => {
      setAutoProceedCountdown((prev) => {
        if (prev <= 1) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Auto-proceed after delay
    autoProceedTimerRef.current = setTimeout(() => {
      handleComplete();
    }, autoProceedDelay);
  }, [autoProceed, autoProceedDelay, handleComplete]);

  // Update animation progress
  const updateProgress = useCallback((startTime: number, totalDuration: number) => {
    const update = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, (elapsed / totalDuration) * 100);
      setAnimationState((prev) => ({ ...prev, progress }));
    };

    progressTimerRef.current = setInterval(update, 16); // ~60fps
  }, []);

  // Run through animation phases
  const runAnimationSequence = useCallback(() => {
    const startTime = Date.now();
    const totalDuration = getTotalTransitionTime();

    setAnimationState({
      currentPhase: 'old-farewell',
      progress: 0,
      isPlaying: true,
      startTime,
    });

    updateProgress(startTime, totalDuration);

    // Phase 1: Old coach farewell
    setAnimationState((prev) => ({ ...prev, currentPhase: 'old-farewell' }));

    phaseTimerRef.current = setTimeout(() => {
      // Phase 2: Transition (sliding effect)
      setAnimationState((prev) => ({ ...prev, currentPhase: 'transition' }));

      phaseTimerRef.current = setTimeout(() => {
        // Phase 3: New coach intro
        setAnimationState((prev) => ({ ...prev, currentPhase: 'new-intro' }));

        phaseTimerRef.current = setTimeout(() => {
          // Phase 4: Skill reveal
          setAnimationState((prev) => ({ ...prev, currentPhase: 'skill-reveal' }));

          phaseTimerRef.current = setTimeout(() => {
            // Phase 5: Ready for user interaction
            setAnimationState((prev) => ({
              ...prev,
              currentPhase: 'ready',
              progress: 100,
              isPlaying: false,
            }));

            // Start auto-proceed timer if enabled
            startAutoProceedTimer();
          }, TIMING.SKILL_REVEAL_DURATION + TIMING.SKILL_REVEAL_DELAY);
        }, TIMING.COACH_ENTER_DURATION);
      }, TIMING.COACH_EXIT_DURATION);
    }, TIMING.FADE_OUT_DURATION);
  }, [updateProgress, startAutoProceedTimer]);

  // Start a new transition
  const startTransition = useCallback((data: CoachTransitionData) => {
    // Clear any existing timers
    clearAllTimers();

    // Set transition data
    setTransitionData(data);
    setIsActive(true);
    setIsAutoProceeding(false);
    setAutoProceedCountdown(0);

    // Start animation sequence
    runAnimationSequence();
  }, [clearAllTimers, runAnimationSequence]);

  // Skip the transition animation
  const skipTransition = useCallback(() => {
    clearAllTimers();
    onSkip?.();
    handleComplete();
  }, [clearAllTimers, onSkip, handleComplete]);

  // Complete the transition manually
  const completeTransition = useCallback(() => {
    handleComplete();
  }, [handleComplete]);

  // Cancel the transition
  const cancelTransition = useCallback(() => {
    clearAllTimers();
    setTransitionData(null);
    setIsActive(false);
    setIsAutoProceeding(false);
    setAnimationState(INITIAL_ANIMATION_STATE);
    setAutoProceedCountdown(0);
  }, [clearAllTimers]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  return {
    transitionData,
    isActive,
    currentPhase: animationState.currentPhase,
    progress: animationState.progress,
    isAutoProceeding,
    autoProceedCountdown,
    startTransition,
    skipTransition,
    completeTransition,
    cancelTransition,
  };
}

export default useCoachTransition;

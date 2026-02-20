'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  trackSkillStart,
  trackSkillComplete,
  trackSessionDuration,
  trackReturnVisit,
  trackPromptAttempt,
  trackRatingSubmitted,
  syncMetricsToAPI,
  hasMetricsConsent,
} from '@/lib/metricsStorage';
import { scorePromptQuality } from '@/lib/promptQualityScorer';

/**
 * Hook to track skill start events
 */
export function useTrackSkillStart() {
  return useCallback((skillId: string, domain: string, isFirstSkill: boolean) => {
    if (!hasMetricsConsent()) return;

    trackSkillStart(skillId, domain, isFirstSkill);
  }, []);
}

/**
 * Hook to track skill completion events
 */
export function useTrackSkillComplete() {
  return useCallback((
    skillId: string,
    domain: string,
    durationMinutes: number,
    xpEarned: number,
    attemptCount: number
  ) => {
    if (!hasMetricsConsent()) return;

    trackSkillComplete(skillId, domain, durationMinutes, xpEarned, attemptCount);

    // Try to sync to API
    syncMetricsToAPI().catch(() => {
      // Silently fail - data will be synced later
    });
  }, []);
}

/**
 * Hook to track session duration
 */
export function useTrackSessionDuration() {
  const startTimeRef = useRef<Date | null>(null);

  const startTracking = useCallback(() => {
    startTimeRef.current = new Date();
  }, []);

  const stopTracking = useCallback((sessionId?: string) => {
    if (!startTimeRef.current || !hasMetricsConsent()) {
      return 0;
    }

    const duration = (new Date().getTime() - startTimeRef.current.getTime()) / 60000; // minutes

    if (sessionId && duration > 0) {
      trackSessionDuration(sessionId, duration);
    }

    startTimeRef.current = null;
    return duration;
  }, []);

  return { startTracking, stopTracking };
}

/**
 * Hook to track return visits
 */
export function useTrackReturnVisit() {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current) return;

    // Only track on client side
    if (typeof window === 'undefined') return;

    // Check consent
    if (!hasMetricsConsent()) return;

    trackedRef.current = true;
    trackReturnVisit();

    // Try to sync pending metrics
    syncMetricsToAPI().catch(() => {
      // Silently fail
    });
  }, []);
}

/**
 * Hook to track prompt quality
 */
export function useTrackPromptQuality() {
  const attemptCountRef = useRef(0);
  const sessionIdRef = useRef<string>('');

  const startSession = useCallback((sessionId: string) => {
    sessionIdRef.current = sessionId;
    attemptCountRef.current = 0;
  }, []);

  const trackAttempt = useCallback((prompt: string, skillId: string) => {
    if (!hasMetricsConsent()) return null;

    attemptCountRef.current++;
    const isFirstAttempt = attemptCountRef.current === 1;

    const qualityResult = scorePromptQuality(prompt);

    trackPromptAttempt(
      sessionIdRef.current,
      skillId,
      qualityResult.score,
      isFirstAttempt
    );

    return {
      ...qualityResult,
      attemptNumber: attemptCountRef.current,
      isFirstAttempt,
    };
  }, []);

  const getAttemptCount = useCallback(() => attemptCountRef.current, []);

  return { startSession, trackAttempt, getAttemptCount };
}

/**
 * Hook to track rating submission
 */
export function useTrackRating() {
  return useCallback((skillId: string, rating: number, feedback?: string) => {
    if (!hasMetricsConsent()) return;

    trackRatingSubmitted(skillId, rating, feedback);

    // Try to sync to API
    syncMetricsToAPI().catch(() => {
      // Silently fail
    });
  }, []);
}

/**
 * Combined hook for all metrics tracking
 */
export function useMetrics() {
  const trackSkillStartHook = useTrackSkillStart();
  const trackSkillCompleteHook = useTrackSkillComplete();
  const trackSessionDurationHook = useTrackSessionDuration();
  const trackReturnVisitHook = useTrackReturnVisit();
  const trackPromptQualityHook = useTrackPromptQuality();
  const trackRatingHook = useTrackRating();

  return {
    trackSkillStart: trackSkillStartHook,
    trackSkillComplete: trackSkillCompleteHook,
    startSessionTracking: trackSessionDurationHook.startTracking,
    stopSessionTracking: trackSessionDurationHook.stopTracking,
    trackReturnVisit: trackReturnVisitHook,
    startPromptSession: trackPromptQualityHook.startSession,
    trackPromptAttempt: trackPromptQualityHook.trackAttempt,
    getPromptAttemptCount: trackPromptQualityHook.getAttemptCount,
    trackRating: trackRatingHook,

    // Consent management
    hasConsent: hasMetricsConsent(),
  };
}

/**
 * Hook to periodically sync metrics to API
 */
export function useMetricsSync(intervalMs: number = 60000) {
  useEffect(() => {
    if (!hasMetricsConsent()) return;

    const sync = () => {
      syncMetricsToAPI().catch(() => {
        // Silently fail
      });
    };

    // Initial sync
    sync();

    // Periodic sync
    const interval = setInterval(sync, intervalMs);

    // Sync on page unload
    const handleUnload = () => {
      sync();
    };
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [intervalMs]);
}

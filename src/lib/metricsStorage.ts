// Metrics Storage System
// Privacy-friendly local storage with optional API sync

import {
  MetricEvent,
  MetricType,
  AggregatedMetrics,
  getAggregatedMetrics,
  getAnonymousUserId,
} from './metrics';

const METRICS_STORAGE_KEY = 'metrics_events';
const USER_VISITS_KEY = 'user_visits';
const LAST_SYNC_KEY = 'metrics_last_sync';
const PENDING_SYNC_KEY = 'metrics_pending_sync';

export interface UserVisitData {
  userId: string;
  firstVisitDate: string;
  lastVisitDate: string;
  returnDates: string[];
}

export interface MetricSessionData {
  skillId: string;
  domain: string;
  isFirstSkill: boolean;
  completed: boolean;
  startedAt: string;
  completedAt?: string;
  durationMinutes: number;
  xpEarned: number;
  rating?: number;
  feedback?: string;
  firstPromptScore?: number;
  lastPromptScore?: number;
  attemptCount: number;
}

// Load metrics events from local storage
export function loadMetricsEvents(): MetricEvent[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(METRICS_STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

// Save metrics events to local storage
function saveMetricsEvents(events: MetricEvent[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(events));
}

// Generate unique ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Record a metric event
export function recordMetricEvent(
  type: MetricType,
  value: number,
  metadata?: Record<string, unknown>,
  sessionId?: string,
  skillId?: string,
  domain?: string
): MetricEvent {
  const event: MetricEvent = {
    id: generateId(),
    type,
    timestamp: new Date().toISOString(),
    value,
    metadata,
    sessionId,
    skillId,
    domain,
  };

  const events = loadMetricsEvents();
  events.push(event);

  // Keep only last 1000 events to prevent storage overflow
  if (events.length > 1000) {
    events.splice(0, events.length - 1000);
  }

  saveMetricsEvents(events);

  // Add to pending sync queue
  addToPendingSync(event);

  return event;
}

// Track skill start
export function trackSkillStart(skillId: string, domain: string, isFirstSkill: boolean): MetricEvent {
  return recordMetricEvent(
    'skill_start',
    1,
    { isFirstSkill },
    undefined,
    skillId,
    domain
  );
}

// Track skill completion
export function trackSkillComplete(
  skillId: string,
  domain: string,
  durationMinutes: number,
  xpEarned: number,
  attemptCount: number
): MetricEvent {
  return recordMetricEvent(
    'skill_complete',
    1,
    { durationMinutes, xpEarned, attemptCount },
    undefined,
    skillId,
    domain
  );
}

// Track session duration
export function trackSessionDuration(sessionId: string, durationMinutes: number): MetricEvent {
  return recordMetricEvent(
    'session_duration',
    durationMinutes,
    {},
    sessionId
  );
}

// Track return visit
export function trackReturnVisit(): UserVisitData {
  const userId = getAnonymousUserId();
  const today = new Date().toISOString().split('T')[0];

  let visitData = loadUserVisitData();

  if (!visitData) {
    // First visit
    visitData = {
      userId,
      firstVisitDate: today,
      lastVisitDate: today,
      returnDates: [],
    };
  } else {
    // Check if this is a new day
    if (visitData.lastVisitDate !== today) {
      visitData.returnDates.push(today);
      visitData.lastVisitDate = today;
    }
  }

  saveUserVisitData(visitData);

  recordMetricEvent('return_visit', visitData.returnDates.length);

  return visitData;
}

// Track prompt attempt with quality score
export function trackPromptAttempt(
  sessionId: string,
  skillId: string,
  qualityScore: number,
  isFirstAttempt: boolean
): MetricEvent {
  return recordMetricEvent(
    'prompt_attempt',
    qualityScore,
    { isFirstAttempt },
    sessionId,
    skillId
  );
}

// Track XP earned
export function trackXPEarned(amount: number, skillId: string, domain: string): MetricEvent {
  return recordMetricEvent(
    'xp_earned',
    amount,
    {},
    undefined,
    skillId,
    domain
  );
}

// Track rating submitted
export function trackRatingSubmitted(
  skillId: string,
  rating: number,
  feedback?: string
): MetricEvent {
  return recordMetricEvent(
    'rating_submitted',
    rating,
    { feedback: feedback ? 'provided' : 'none' },
    undefined,
    skillId
  );
}

// Load user visit data
export function loadUserVisitData(): UserVisitData | null {
  if (typeof window === 'undefined') return null;

  const stored = localStorage.getItem(USER_VISITS_KEY);
  return stored ? JSON.parse(stored) : null;
}

// Save user visit data
function saveUserVisitData(data: UserVisitData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_VISITS_KEY, JSON.stringify(data));
}

// Get pending sync events
export function getPendingSyncEvents(): MetricEvent[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(PENDING_SYNC_KEY);
  return stored ? JSON.parse(stored) : [];
}

// Add event to pending sync queue
function addToPendingSync(event: MetricEvent): void {
  if (typeof window === 'undefined') return;

  const pending = getPendingSyncEvents();
  pending.push(event);

  // Keep only last 100 pending events
  if (pending.length > 100) {
    pending.splice(0, pending.length - 100);
  }

  localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(pending));
}

// Clear pending sync events after successful sync
export function clearPendingSync(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(PENDING_SYNC_KEY);
  localStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
}

// Sync pending metrics to API
export async function syncMetricsToAPI(): Promise<{ success: boolean; syncedCount: number }> {
  const pendingEvents = getPendingSyncEvents();

  if (pendingEvents.length === 0) {
    return { success: true, syncedCount: 0 };
  }

  try {
    const response = await fetch('/api/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        events: pendingEvents.map(e => ({
          type: e.type,
          timestamp: e.timestamp,
          value: e.value,
          skillId: e.skillId,
          domain: e.domain,
          metadata: e.metadata,
        })),
      }),
    });

    if (response.ok) {
      clearPendingSync();
      return { success: true, syncedCount: pendingEvents.length };
    }

    return { success: false, syncedCount: 0 };
  } catch (error) {
    console.error('Failed to sync metrics:', error);
    return { success: false, syncedCount: 0 };
  }
}

// Convert events to session data for aggregation
export function eventsToSessionData(events: MetricEvent[]): MetricSessionData[] {
  const sessionMap = new Map<string, MetricSessionData>();

  events.forEach(event => {
    if (!event.skillId) return;

    const key = `${event.skillId}-${event.timestamp.split('T')[0]}`;

    if (event.type === 'skill_start') {
      if (!sessionMap.has(key)) {
        sessionMap.set(key, {
          skillId: event.skillId,
          domain: event.domain || '',
          isFirstSkill: (event.metadata?.isFirstSkill as boolean) || false,
          completed: false,
          startedAt: event.timestamp,
          durationMinutes: 0,
          xpEarned: 0,
          attemptCount: 0,
        });
      }
    } else if (event.type === 'skill_complete' && sessionMap.has(key)) {
      const session = sessionMap.get(key)!;
      session.completed = true;
      session.completedAt = event.timestamp;
      session.durationMinutes = (event.metadata?.durationMinutes as number) || 0;
      session.xpEarned = (event.metadata?.xpEarned as number) || 0;
      session.attemptCount = (event.metadata?.attemptCount as number) || 0;
    } else if (event.type === 'prompt_attempt' && sessionMap.has(key)) {
      const session = sessionMap.get(key)!;
      session.attemptCount++;
      if (event.metadata?.isFirstAttempt) {
        session.firstPromptScore = event.value;
      } else {
        session.lastPromptScore = event.value;
      }
    } else if (event.type === 'rating_submitted' && sessionMap.has(key)) {
      const session = sessionMap.get(key)!;
      session.rating = event.value;
    }
  });

  return Array.from(sessionMap.values());
}

// Get aggregated metrics from local storage
export function getLocalAggregatedMetrics(days: number = 30): AggregatedMetrics {
  const events = loadMetricsEvents();
  const sessions = eventsToSessionData(events);

  const visitData = loadUserVisitData();
  const userVisits = visitData ? [visitData] : [];

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return getAggregatedMetrics(
    sessions.map(s => ({
      skillId: s.skillId,
      domain: s.domain,
      isFirstSkill: s.isFirstSkill,
      completed: s.completed,
      completedAt: s.completedAt,
      durationMinutes: s.durationMinutes,
      xpEarned: s.xpEarned,
      rating: s.rating,
      firstPromptScore: s.firstPromptScore,
      lastPromptScore: s.lastPromptScore,
    })),
    userVisits,
    startDate,
    endDate
  );
}

// Export metrics data (for user data export)
export function exportMetricsData(): string {
  const events = loadMetricsEvents();
  const visitData = loadUserVisitData();

  return JSON.stringify({
    events,
    visitData,
    exportedAt: new Date().toISOString(),
  }, null, 2);
}

// Clear all metrics data (for user privacy)
export function clearMetricsData(): void {
  if (typeof window === 'undefined') return;

  localStorage.removeItem(METRICS_STORAGE_KEY);
  localStorage.removeItem(USER_VISITS_KEY);
  localStorage.removeItem(PENDING_SYNC_KEY);
  localStorage.removeItem(LAST_SYNC_KEY);
}

// Check if user has consented to metrics collection
export function hasMetricsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('metrics_consent') === 'true';
}

// Set metrics consent
export function setMetricsConsent(consent: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('metrics_consent', consent.toString());

  if (!consent) {
    clearMetricsData();
  }
}

import { NextRequest, NextResponse } from 'next/server';
import {
  MetricEvent,
  AggregatedMetrics,
  getAggregatedMetrics,
} from '@/lib/metrics';

// In-memory storage for demo purposes
// In production, this would be a database
let storedEvents: MetricEvent[] = [];
let userVisits: Array<{
  userId: string;
  firstVisitDate: string;
  returnDates: string[];
}> = [];

// Simple admin check (in production, use proper authentication)
function isAdmin(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization');
  // In production, validate JWT or session token
  return authHeader === 'Bearer admin-secret' || process.env.NODE_ENV === 'development';
}

// POST: Record new metric events
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { events } = body as { events: Array<Omit<MetricEvent, 'id'>> };

    if (!events || !Array.isArray(events)) {
      return NextResponse.json(
        { error: 'Invalid request: events array required' },
        { status: 400 }
      );
    }

    // Store events with generated IDs
    const storedEventIds: string[] = [];
    events.forEach(event => {
      const newEvent: MetricEvent = {
        ...event,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
      storedEvents.push(newEvent);
      storedEventIds.push(newEvent.id);

      // Track user visits for retention metrics
      if (event.type === 'return_visit' && event.metadata?.userId) {
        const existingUser = userVisits.find(u => u.userId === event.metadata?.userId);
        if (!existingUser) {
          userVisits.push({
            userId: event.metadata.userId as string,
            firstVisitDate: event.timestamp.split('T')[0],
            returnDates: [],
          });
        }
      }
    });

    // Keep only last 10000 events
    if (storedEvents.length > 10000) {
      storedEvents = storedEvents.slice(-10000);
    }

    return NextResponse.json({
      success: true,
      count: storedEventIds.length,
      message: `Recorded ${storedEventIds.length} metric events`,
    });
  } catch (error) {
    console.error('Error recording metrics:', error);
    return NextResponse.json(
      { error: 'Failed to record metrics' },
      { status: 500 }
    );
  }
}

// GET: Retrieve aggregated metrics (admin only)
export async function GET(request: NextRequest) {
  // Check admin authorization
  if (!isAdmin(request)) {
    return NextResponse.json(
      { error: 'Unauthorized: Admin access required' },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30', 10);
    const domain = searchParams.get('domain');

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Filter events by date range
    const filteredEvents = storedEvents.filter(event => {
      const eventDate = new Date(event.timestamp);
      return eventDate >= startDate && eventDate <= endDate;
    });

    // Further filter by domain if specified
    const domainFilteredEvents = domain
      ? filteredEvents.filter(e => e.domain === domain)
      : filteredEvents;

    // Convert events to session data
    const sessionMap = new Map<string, {
      skillId: string;
      domain: string;
      isFirstSkill: boolean;
      completed: boolean;
      completedAt?: string;
      durationMinutes: number;
      xpEarned: number;
      rating?: number;
      firstPromptScore?: number;
      lastPromptScore?: number;
    }>();

    domainFilteredEvents.forEach(event => {
      if (!event.skillId) return;

      const key = `${event.skillId}-${event.timestamp.split('T')[0]}`;

      if (event.type === 'skill_start') {
        if (!sessionMap.has(key)) {
          sessionMap.set(key, {
            skillId: event.skillId,
            domain: event.domain || '',
            isFirstSkill: (event.metadata?.isFirstSkill as boolean) || false,
            completed: false,
            durationMinutes: 0,
            xpEarned: 0,
          });
        }
      } else if (event.type === 'skill_complete' && sessionMap.has(key)) {
        const session = sessionMap.get(key)!;
        session.completed = true;
        session.completedAt = event.timestamp;
        session.durationMinutes = (event.metadata?.durationMinutes as number) || 0;
        session.xpEarned = (event.metadata?.xpEarned as number) || 0;
      } else if (event.type === 'prompt_attempt' && sessionMap.has(key)) {
        const session = sessionMap.get(key)!;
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

    const sessions = Array.from(sessionMap.values());

    // Get aggregated metrics
    const metrics = getAggregatedMetrics(
      sessions,
      userVisits,
      startDate,
      endDate
    );

    // Add additional summary data
    const summary = {
      totalEvents: domainFilteredEvents.length,
      uniqueSkills: new Set(domainFilteredEvents.map(e => e.skillId).filter(Boolean)).size,
      uniqueDomains: new Set(domainFilteredEvents.map(e => e.domain).filter(Boolean)).size,
      eventsByType: domainFilteredEvents.reduce((acc, e) => {
        acc[e.type] = (acc[e.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    };

    // Get daily breakdown
    const dailyStats = getDailyBreakdown(domainFilteredEvents, days);

    return NextResponse.json({
      metrics,
      summary,
      dailyStats,
      period: {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        days,
      },
      filters: domain ? { domain } : null,
    });
  } catch (error) {
    console.error('Error retrieving metrics:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve metrics' },
      { status: 500 }
    );
  }
}

// Helper function to get daily breakdown
function getDailyBreakdown(
  events: MetricEvent[],
  days: number
): Array<{ date: string; starts: number; completes: number; xpEarned: number }> {
  const dailyData = new Map<string, { starts: number; completes: number; xpEarned: number }>();

  // Initialize all dates
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    dailyData.set(dateStr, { starts: 0, completes: 0, xpEarned: 0 });
  }

  // Aggregate events by date
  events.forEach(event => {
    const dateStr = event.timestamp.split('T')[0];
    const data = dailyData.get(dateStr);
    if (data) {
      if (event.type === 'skill_start') {
        data.starts++;
      } else if (event.type === 'skill_complete') {
        data.completes++;
        data.xpEarned += (event.metadata?.xpEarned as number) || 0;
      }
    }
  });

  // Convert to array and sort by date
  return Array.from(dailyData.entries())
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

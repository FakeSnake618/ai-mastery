'use client';

import { useState, useEffect, useCallback } from 'react';

interface MetricData {
  metrics: {
    firstSkillCompletionRate: {
      total: number;
      completed: number;
      rate: number;
    };
    averageLearningDuration: number;
    retention: {
      day1: number;
      day3: number;
      day7: number;
    };
    promptQualityImprovement: {
      averageFirstScore: number;
      averageLastScore: number;
      averageImprovement: number;
    };
    xpPerSession: number;
    skillsPerWeek: number;
    ratingDistribution: Record<number, number>;
  };
  summary: {
    totalEvents: number;
    uniqueSkills: number;
    uniqueDomains: number;
    eventsByType: Record<string, number>;
  };
  dailyStats: Array<{
    date: string;
    starts: number;
    completes: number;
    xpEarned: number;
  }>;
  period: {
    start: string;
    end: string;
    days: number;
  };
}

type DateRangeOption = '7' | '14' | '30' | '90';

const DATE_RANGE_OPTIONS: { value: DateRangeOption; label: string }[] = [
  { value: '7', label: 'Last 7 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

const DOMAINS = [
  { id: 'prompting_basics', name: 'Prompting Basics' },
  { id: 'work_writing', name: 'Work Writing' },
  { id: 'learning', name: 'Learning with AI' },
  { id: 'data_analysis', name: 'Data Analysis' },
  { id: 'ppt_making', name: 'PPT Making' },
  { id: 'automation', name: 'Automation' },
];

export default function MetricsDashboard() {
  const [data, setData] = useState<MetricData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRangeOption>('30');
  const [selectedDomain, setSelectedDomain] = useState<string>('');

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        days: dateRange,
        ...(selectedDomain && { domain: selectedDomain }),
      });

      const response = await fetch(`/api/metrics?${params}`, {
        headers: {
          'Authorization': 'Bearer admin-secret',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch metrics');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [dateRange, selectedDomain]);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  // Calculate chart max values
  const maxCompletes = Math.max(...(data?.dailyStats.map(d => d.completes) || [1]), 1);
  const maxRating = Math.max(...Object.values(data?.metrics.ratingDistribution || { 5: 1 }), 1);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600">
        Error: {error}
        <button
          onClick={fetchMetrics}
          className="ml-4 underline hover:no-underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Header with Filters */}
      <div className="bg-white rounded-xl p-6 border border-card-border">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Metrics Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">
              Period: {new Date(data.period.start).toLocaleDateString()} - {new Date(data.period.end).toLocaleDateString()}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {/* Date Range Filter */}
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeOption)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {DATE_RANGE_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Domain Filter */}
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Domains</option>
              {DOMAINS.map(domain => (
                <option key={domain.id} value={domain.id}>
                  {domain.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="First Skill Completion"
          value={`${data.metrics.firstSkillCompletionRate.rate.toFixed(1)}%`}
          subtitle={`${data.metrics.firstSkillCompletionRate.completed}/${data.metrics.firstSkillCompletionRate.total} users`}
          icon="🎯"
          color="primary"
        />
        <MetricCard
          title="Avg. Duration"
          value={`${data.metrics.averageLearningDuration.toFixed(1)}min`}
          subtitle="Per skill"
          icon="⏱️"
          color="blue"
        />
        <MetricCard
          title="XP per Session"
          value={data.metrics.xpPerSession.toFixed(0)}
          subtitle="Average earned"
          icon="⭐"
          color="yellow"
        />
        <MetricCard
          title="Skills/Week"
          value={data.metrics.skillsPerWeek.toFixed(1)}
          subtitle="Completion rate"
          icon="📈"
          color="green"
        />
      </div>

      {/* Retention Metrics */}
      <div className="bg-white rounded-xl p-6 border border-card-border">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Retention Curve</h2>
        <div className="flex items-end gap-8">
          <RetentionBar label="Day 1" value={data.metrics.retention.day1} />
          <RetentionBar label="Day 3" value={data.metrics.retention.day3} />
          <RetentionBar label="Day 7" value={data.metrics.retention.day7} />
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Completion Trend Chart */}
        <div className="bg-white rounded-xl p-6 border border-card-border">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Completion Trend</h2>
          <div className="h-48">
            <SimpleBarChart
              data={data.dailyStats}
              valueKey="completes"
              maxValue={maxCompletes}
              color="#3B82F6"
            />
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="bg-white rounded-xl p-6 border border-card-border">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Rating Distribution</h2>
          <div className="h-48">
            <RatingDistribution
              distribution={data.metrics.ratingDistribution}
              maxValue={maxRating}
            />
          </div>
        </div>
      </div>

      {/* Prompt Quality Improvement */}
      <div className="bg-white rounded-xl p-6 border border-card-border">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Prompt Quality Improvement</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-1">First Attempt Score</p>
            <p className="text-3xl font-bold text-gray-700">
              {data.metrics.promptQualityImprovement.averageFirstScore.toFixed(0)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-1">Last Attempt Score</p>
            <p className="text-3xl font-bold text-green-600">
              {data.metrics.promptQualityImprovement.averageLastScore.toFixed(0)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-1">Improvement</p>
            <p className={`text-3xl font-bold ${
              data.metrics.promptQualityImprovement.averageImprovement >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {data.metrics.promptQualityImprovement.averageImprovement >= 0 ? '+' : ''}
              {data.metrics.promptQualityImprovement.averageImprovement.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="bg-white rounded-xl p-6 border border-card-border">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-500">Total Events</p>
            <p className="text-2xl font-bold text-gray-800">{data.summary.totalEvents}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Unique Skills</p>
            <p className="text-2xl font-bold text-gray-800">{data.summary.uniqueSkills}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Unique Domains</p>
            <p className="text-2xl font-bold text-gray-800">{data.summary.uniqueDomains}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Skills Completed</p>
            <p className="text-2xl font-bold text-gray-800">
              {data.summary.eventsByType['skill_complete'] || 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Metric Card Component
function MetricCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: string;
  color: 'primary' | 'blue' | 'yellow' | 'green';
}) {
  const colorClasses = {
    primary: 'bg-primary/10 text-primary',
    blue: 'bg-blue-100 text-blue-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    green: 'bg-green-100 text-green-600',
  };

  return (
    <div className="bg-white rounded-xl p-6 border border-card-border">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          <span className="text-xl">{icon}</span>
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
    </div>
  );
}

// Retention Bar Component
function RetentionBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex-1 text-center">
      <div className="h-32 bg-gray-100 rounded-lg relative overflow-hidden mb-2">
        <div
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-primary to-primary-light transition-all duration-500"
          style={{ height: `${Math.max(value, 5)}%` }}
        />
      </div>
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className="text-lg font-bold text-primary">{value.toFixed(1)}%</p>
    </div>
  );
}

// Simple Bar Chart Component
function SimpleBarChart({
  data,
  valueKey,
  maxValue,
  color,
}: {
  data: Array<{ date: string; starts: number; completes: number; xpEarned: number }>;
  valueKey: 'starts' | 'completes' | 'xpEarned';
  maxValue: number;
  color: string;
}) {
  // Show only last 14 days for readability
  const displayData = data.slice(-14);

  return (
    <div className="h-full flex items-end gap-1">
      {displayData.map((item, index) => {
        const value = item[valueKey];
        const height = maxValue > 0 ? (value / maxValue) * 100 : 0;

        return (
          <div
            key={index}
            className="flex-1 flex flex-col items-center group"
            title={`${item.date}: ${value}`}
          >
            <div className="w-full h-36 bg-gray-100 rounded-t relative overflow-hidden">
              <div
                className="absolute bottom-0 left-0 right-0 rounded-t transition-all duration-300 group-hover:opacity-80"
                style={{ height: `${Math.max(height, 2)}%`, backgroundColor: color }}
              />
            </div>
            {displayData.length <= 7 && (
              <span className="text-xs text-gray-400 mt-1">
                {new Date(item.date).toLocaleDateString(undefined, { weekday: 'short' })}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Rating Distribution Component
function RatingDistribution({
  distribution,
  maxValue,
}: {
  distribution: Record<number, number>;
  maxValue: number;
}) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="h-full flex items-center gap-4">
      {stars.map((star) => {
        const value = distribution[star] || 0;
        const height = maxValue > 0 ? (value / maxValue) * 100 : 0;

        return (
          <div key={star} className="flex-1 flex flex-col items-center">
            <div className="w-full h-28 bg-gray-100 rounded-t relative overflow-hidden">
              <div
                className="absolute bottom-0 left-0 right-0 bg-yellow-400 rounded-t transition-all duration-300"
                style={{ height: `${Math.max(height, 2)}%` }}
              />
            </div>
            <div className="mt-2 text-center">
              <span className="text-lg">{star === 5 ? '⭐' : '☆'}</span>
              <p className="text-xs text-gray-500">{star} star</p>
              <p className="text-sm font-medium text-gray-700">{value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

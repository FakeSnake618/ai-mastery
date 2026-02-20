'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import ChartGenerator, {
  ChartDataPoint,
  ChartSeries,
  ChartConfig,
  ChartType,
  createChartDataFromJSON,
} from './ChartGenerator';

// Chart color palette - consistent with project theme
const CHART_COLORS = ['#7c3aed', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6'];

// JSON Schema for AI-generated chart data
export interface AIChartJSON {
  type?: 'bar' | 'line' | 'pie' | 'area';
  title?: string;
  subtitle?: string;
  data: Array<Record<string, string | number>>;
  series?: Array<{
    dataKey: string;
    name?: string;
    color?: string;
  }>;
  options?: {
    xAxisLabel?: string;
    yAxisLabel?: string;
    showLegend?: boolean;
    showGrid?: boolean;
    animated?: boolean;
  };
}

interface ChartViewProps {
  // Accept either structured JSON or raw data
  jsonData?: AIChartJSON | Record<string, unknown> | unknown[];
  // Or pass data directly
  data?: ChartDataPoint[];
  series?: ChartSeries[];
  config?: ChartConfig;
  chartType?: ChartType;
  // Display options
  height?: number;
  className?: string;
  // Loading state
  isLoading?: boolean;
  // Error handling
  errorMessage?: string;
}

// Loading skeleton component
function ChartSkeleton({ height }: { height: number }) {
  return (
    <div className="animate-pulse" style={{ height }}>
      <div className="h-full bg-gradient-to-br from-gray-100 to-gray-50 rounded-xl flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-gray-400"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <rect x="3" y="12" width="4" height="9" rx="1" opacity="0.5" />
              <rect x="10" y="6" width="4" height="15" rx="1" opacity="0.7" />
              <rect x="17" y="3" width="4" height="18" rx="1" opacity="0.5" />
            </svg>
          </div>
          <span className="text-sm text-muted">Generating chart...</span>
        </div>
      </div>
    </div>
  );
}

// Error state component
function ChartError({ message }: { message: string }) {
  return (
    <div className="h-[200px] bg-red-50 rounded-xl flex items-center justify-center border border-red-200">
      <div className="flex flex-col items-center gap-2 text-center px-4">
        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
          <svg
            className="w-5 h-5 text-red-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <p className="text-sm text-red-600">{message}</p>
      </div>
    </div>
  );
}

// Empty state component
function ChartEmpty() {
  return (
    <div className="h-[200px] bg-gray-50 rounded-xl flex items-center justify-center border border-gray-200">
      <div className="flex flex-col items-center gap-2">
        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
          <svg
            className="w-5 h-5 text-gray-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="12" width="4" height="9" rx="1" />
            <rect x="10" y="6" width="4" height="15" rx="1" />
            <rect x="17" y="3" width="4" height="18" rx="1" />
          </svg>
        </div>
        <p className="text-sm text-muted">No data to display</p>
      </div>
    </div>
  );
}

// Parse AI response to extract chart data
export function parseAIChartResponse(response: string): AIChartJSON | null {
  try {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[1].trim());
      return normalizeChartData(parsed);
    }

    // Try to parse the entire response as JSON
    const parsed = JSON.parse(response.trim());
    return normalizeChartData(parsed);
  } catch {
    return null;
  }
}

// Normalize various data formats to AIChartJSON
function normalizeChartData(data: unknown): AIChartJSON {
  if (!data || typeof data !== 'object') {
    return { data: [] };
  }

  const obj = data as Record<string, unknown>;

  // Already in correct format
  if (Array.isArray(obj.data)) {
    return {
      type: obj.type as AIChartJSON['type'],
      title: obj.title ? String(obj.title) : undefined,
      subtitle: obj.subtitle ? String(obj.subtitle) : undefined,
      data: obj.data as AIChartJSON['data'],
      series: obj.series as AIChartJSON['series'],
      options: obj.options as AIChartJSON['options'],
    };
  }

  // Array of data points
  if (Array.isArray(obj)) {
    return {
      data: obj as AIChartJSON['data'],
    };
  }

  return { data: [] };
}

// Main ChartView component - simpler interface for AI-generated charts
export default function ChartView({
  jsonData,
  data: propData,
  series: propSeries,
  config: propConfig,
  chartType = 'bar',
  height = 280,
  className = '',
  isLoading = false,
  errorMessage,
}: ChartViewProps) {
  // Process JSON data into chart format
  const { data, series, config, detectedType } = useMemo(() => {
    // If props are provided directly, use them
    if (propData && propData.length > 0) {
      return {
        data: propData,
        series: propSeries || [],
        config: propConfig || {},
        detectedType: chartType,
      };
    }

    // Process JSON data
    if (jsonData) {
      const normalized = typeof jsonData === 'string'
        ? parseAIChartResponse(jsonData)
        : normalizeChartData(jsonData);

      if (!normalized || normalized.data.length === 0) {
        return { data: [], series: [], config: {}, detectedType: chartType };
      }

      // Convert data to ChartDataPoint format
      const chartData: ChartDataPoint[] = normalized.data.map((item) => {
        const point: ChartDataPoint = {
          name: String(item.name || item.label || item.category || ''),
        };
        Object.entries(item).forEach(([key, value]) => {
          if (typeof value === 'number') {
            point[key] = value;
          }
        });
        return point;
      });

      // Convert series format
      const chartSeries: ChartSeries[] = normalized.series?.map((s, index) => ({
        dataKey: s.dataKey,
        name: s.name || s.dataKey,
        color: s.color || CHART_COLORS[index % CHART_COLORS.length],
      })) || [];

      // Auto-detect series from data if not provided
      if (chartSeries.length === 0 && chartData.length > 0) {
        const firstItem = chartData[0];
        const valueKeys = Object.keys(firstItem).filter(
          key => key !== 'name' && typeof firstItem[key] === 'number'
        );
        valueKeys.forEach((key, index) => {
          chartSeries.push({
            dataKey: key,
            name: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '),
            color: CHART_COLORS[index % CHART_COLORS.length],
          });
        });
      }

      // Build config from options
      const chartConfig: ChartConfig = {
        title: normalized.title,
        subtitle: normalized.subtitle,
        xAxisLabel: normalized.options?.xAxisLabel,
        yAxisLabel: normalized.options?.yAxisLabel,
        showLegend: normalized.options?.showLegend ?? true,
        showGrid: normalized.options?.showGrid ?? true,
        animated: normalized.options?.animated ?? true,
        ...propConfig,
      };

      return {
        data: chartData,
        series: chartSeries,
        config: chartConfig,
        detectedType: normalized.type || chartType,
      };
    }

    return { data: [], series: [], config: {}, detectedType: chartType };
  }, [jsonData, propData, propSeries, propConfig, chartType]);

  // Handle loading state
  if (isLoading) {
    return (
      <div className={className}>
        <ChartSkeleton height={height} />
      </div>
    );
  }

  // Handle error state
  if (errorMessage) {
    return (
      <div className={className}>
        <ChartError message={errorMessage} />
      </div>
    );
  }

  // Handle empty state
  if (!data || data.length === 0) {
    return (
      <div className={className}>
        <ChartEmpty />
      </div>
    );
  }

  return (
    <div className={`animate-fade-in-up ${className}`}>
      <ChartGenerator
        data={data}
        series={series}
        config={config}
        defaultChartType={detectedType}
        height={height}
      />
    </div>
  );
}

// Utility component for inline chart display in chat messages
export function InlineChart({
  data,
  type = 'bar',
  title,
  height = 200,
}: {
  data: ChartDataPoint[];
  type?: ChartType;
  title?: string;
  height?: number;
}) {
  return (
    <div className="my-3">
      <ChartGenerator
        data={data}
        defaultChartType={type}
        height={height}
        config={{
          title,
          showLegend: data.length > 3,
          animated: true,
        }}
      />
    </div>
  );
}

// Pre-built chart components for common use cases
export function ProgressChart({
  data,
  title,
}: {
  data: Array<{ name: string; completed: number; total: number }>;
  title?: string;
}) {
  const chartData: ChartDataPoint[] = data.map(item => ({
    name: item.name,
    completed: item.completed,
    remaining: item.total - item.completed,
  }));

  return (
    <ChartGenerator
      data={chartData}
      series={[
        { dataKey: 'completed', name: 'Completed', color: '#10b981' },
        { dataKey: 'remaining', name: 'Remaining', color: '#e5e7eb' },
      ]}
      config={{ title, showLegend: true }}
      defaultChartType="bar"
      height={250}
    />
  );
}

export function TrendChart({
  data,
  title,
  yAxisLabel,
}: {
  data: Array<{ date: string; value: number }>;
  title?: string;
  yAxisLabel?: string;
}) {
  const chartData: ChartDataPoint[] = data.map(item => ({
    name: item.date,
    value: item.value,
  }));

  return (
    <ChartGenerator
      data={chartData}
      series={[{ dataKey: 'value', name: yAxisLabel || 'Value', color: '#7c3aed' }]}
      config={{ title, yAxisLabel }}
      defaultChartType="line"
      height={250}
    />
  );
}

export function DistributionChart({
  data,
  title,
}: {
  data: Array<{ name: string; value: number }>;
  title?: string;
}) {
  const chartData: ChartDataPoint[] = data.map(item => ({
    name: item.name,
    value: item.value,
  }));

  return (
    <ChartGenerator
      data={chartData}
      config={{ title, showLegend: true }}
      defaultChartType="pie"
      height={280}
    />
  );
}

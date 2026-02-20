'use client';

import { useState, useMemo } from 'react';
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

// Chart color palette - consistent with project theme
const CHART_COLORS = ['#7c3aed', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6'];
const PRIMARY_COLOR = '#7c3aed';
const SUCCESS_COLOR = '#10b981';
const WARNING_COLOR = '#f59e0b';

// Types for chart data
export interface ChartDataPoint {
  name: string;
  value?: number;
  [key: string]: string | number | undefined;
}

export interface ChartSeries {
  dataKey: string;
  name: string;
  color?: string;
}

export interface ChartConfig {
  title?: string;
  subtitle?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  showLegend?: boolean;
  showGrid?: boolean;
  animated?: boolean;
}

export type ChartType = 'bar' | 'line' | 'pie' | 'area';

interface ChartGeneratorProps {
  data: ChartDataPoint[];
  series?: ChartSeries[];
  config?: ChartConfig;
  defaultChartType?: ChartType;
  height?: number;
  className?: string;
  onChartTypeChange?: (type: ChartType) => void;
}

// Custom tooltip component
function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 min-w-[120px]">
      <p className="text-sm font-medium text-gray-700 mb-1">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-600">{entry.name}:</span>
          <span className="font-semibold text-gray-800">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

// Tab button component
function ChartTypeTab({
  type,
  label,
  icon,
  isActive,
  onClick,
}: {
  type: ChartType;
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
        transition-all duration-300 ease-in-out
        ${isActive
          ? 'bg-white shadow-md text-primary'
          : 'bg-white/50 text-muted hover:bg-white/80 hover:text-gray-700'
        }
      `}
      title={label}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

// Bar Chart Component
function BarChartView({
  data,
  series,
  config,
  colors,
}: {
  data: ChartDataPoint[];
  series: ChartSeries[];
  config: ChartConfig;
  colors: string[];
}) {
  const dataKeys = series.length > 0
    ? series.map(s => s.dataKey)
    : ['value'];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        {config.showGrid !== false && (
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        )}
        <XAxis
          dataKey="name"
          tick={{ fill: '#6b7280', fontSize: 12 }}
          axisLine={{ stroke: '#e5e7eb' }}
          label={config.xAxisLabel ? {
            value: config.xAxisLabel,
            position: 'bottom',
            offset: 0,
            fill: '#6b7280',
            fontSize: 12
          } : undefined}
        />
        <YAxis
          tick={{ fill: '#6b7280', fontSize: 12 }}
          axisLine={{ stroke: '#e5e7eb' }}
          label={config.yAxisLabel ? {
            value: config.yAxisLabel,
            angle: -90,
            position: 'insideLeft',
            fill: '#6b7280',
            fontSize: 12
          } : undefined}
        />
        <Tooltip content={<CustomTooltip />} />
        {config.showLegend !== false && <Legend />}
        {dataKeys.map((dataKey, index) => {
          const seriesConfig = series[index];
          return (
            <Bar
              key={dataKey}
              dataKey={dataKey}
              name={seriesConfig?.name || dataKey}
              fill={seriesConfig?.color || colors[index % colors.length]}
              radius={[4, 4, 0, 0]}
              isAnimationActive={config.animated !== false}
              animationDuration={800}
              animationEasing="ease-out"
            />
          );
        })}
      </BarChart>
    </ResponsiveContainer>
  );
}

// Line Chart Component
function LineChartView({
  data,
  series,
  config,
  colors,
}: {
  data: ChartDataPoint[];
  series: ChartSeries[];
  config: ChartConfig;
  colors: string[];
}) {
  const dataKeys = series.length > 0
    ? series.map(s => s.dataKey)
    : ['value'];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        {config.showGrid !== false && (
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        )}
        <XAxis
          dataKey="name"
          tick={{ fill: '#6b7280', fontSize: 12 }}
          axisLine={{ stroke: '#e5e7eb' }}
          label={config.xAxisLabel ? {
            value: config.xAxisLabel,
            position: 'bottom',
            offset: 0,
            fill: '#6b7280',
            fontSize: 12
          } : undefined}
        />
        <YAxis
          tick={{ fill: '#6b7280', fontSize: 12 }}
          axisLine={{ stroke: '#e5e7eb' }}
          label={config.yAxisLabel ? {
            value: config.yAxisLabel,
            angle: -90,
            position: 'insideLeft',
            fill: '#6b7280',
            fontSize: 12
          } : undefined}
        />
        <Tooltip content={<CustomTooltip />} />
        {config.showLegend !== false && <Legend />}
        {dataKeys.map((dataKey, index) => {
          const seriesConfig = series[index];
          const color = seriesConfig?.color || colors[index % colors.length];
          return (
            <Line
              key={dataKey}
              type="monotone"
              dataKey={dataKey}
              name={seriesConfig?.name || dataKey}
              stroke={color}
              strokeWidth={3}
              dot={{ fill: color, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
              isAnimationActive={config.animated !== false}
              animationDuration={1000}
              animationEasing="ease-out"
            />
          );
        })}
      </LineChart>
    </ResponsiveContainer>
  );
}

// Area Chart Component
function AreaChartView({
  data,
  series,
  config,
  colors,
}: {
  data: ChartDataPoint[];
  series: ChartSeries[];
  config: ChartConfig;
  colors: string[];
}) {
  const dataKeys = series.length > 0
    ? series.map(s => s.dataKey)
    : ['value'];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        <defs>
          {dataKeys.map((dataKey, index) => {
            const color = series[index]?.color || colors[index % colors.length];
            return (
              <linearGradient
                key={`gradient-${dataKey}`}
                id={`color-${dataKey}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0.05} />
              </linearGradient>
            );
          })}
        </defs>
        {config.showGrid !== false && (
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        )}
        <XAxis
          dataKey="name"
          tick={{ fill: '#6b7280', fontSize: 12 }}
          axisLine={{ stroke: '#e5e7eb' }}
        />
        <YAxis
          tick={{ fill: '#6b7280', fontSize: 12 }}
          axisLine={{ stroke: '#e5e7eb' }}
        />
        <Tooltip content={<CustomTooltip />} />
        {config.showLegend !== false && <Legend />}
        {dataKeys.map((dataKey, index) => {
          const seriesConfig = series[index];
          const color = seriesConfig?.color || colors[index % colors.length];
          return (
            <Area
              key={dataKey}
              type="monotone"
              dataKey={dataKey}
              name={seriesConfig?.name || dataKey}
              stroke={color}
              strokeWidth={2}
              fill={`url(#color-${dataKey})`}
              isAnimationActive={config.animated !== false}
              animationDuration={1000}
              animationEasing="ease-out"
            />
          );
        })}
      </AreaChart>
    </ResponsiveContainer>
  );
}

// Pie Chart Component
function PieChartView({
  data,
  series,
  config,
  colors,
}: {
  data: ChartDataPoint[];
  series: ChartSeries[];
  config: ChartConfig;
  colors: string[];
}) {
  const dataKey = series[0]?.dataKey || 'value';
  const nameKey = 'name';

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={2}
          dataKey={dataKey}
          nameKey={nameKey}
          isAnimationActive={config.animated !== false}
          animationDuration={800}
          animationEasing="ease-out"
          label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
          labelLine={{ stroke: '#9ca3af', strokeWidth: 1 }}
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={colors[index % colors.length]}
              stroke="white"
              strokeWidth={2}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        {config.showLegend !== false && (
          <Legend
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
          />
        )}
      </PieChart>
    </ResponsiveContainer>
  );
}

// Main ChartGenerator component
export default function ChartGenerator({
  data,
  series = [],
  config = {},
  defaultChartType = 'bar',
  height = 300,
  className = '',
  onChartTypeChange,
}: ChartGeneratorProps) {
  const [chartType, setChartType] = useState<ChartType>(defaultChartType);

  // Handle chart type change
  const handleChartTypeChange = (type: ChartType) => {
    setChartType(type);
    onChartTypeChange?.(type);
  };

  // Render chart based on type
  const renderChart = useMemo(() => {
    const chartProps = { data, series, config, colors: CHART_COLORS };

    switch (chartType) {
      case 'bar':
        return <BarChartView {...chartProps} />;
      case 'line':
        return <LineChartView {...chartProps} />;
      case 'area':
        return <AreaChartView {...chartProps} />;
      case 'pie':
        return <PieChartView {...chartProps} />;
      default:
        return <BarChartView {...chartProps} />;
    }
  }, [chartType, data, series, config]);

  return (
    <div
      className={`
        bg-gradient-to-br from-white to-gray-50
        rounded-2xl border border-card-border
        shadow-lg overflow-hidden
        transition-all duration-300
        ${className}
      `}
    >
      {/* Header */}
      {(config.title || config.subtitle) && (
        <div className="px-6 pt-5 pb-3 border-b border-gray-100">
          {config.title && (
            <h3 className="text-lg font-semibold text-gray-800">{config.title}</h3>
          )}
          {config.subtitle && (
            <p className="text-sm text-muted mt-1">{config.subtitle}</p>
          )}
        </div>
      )}

      {/* Chart Type Tabs */}
      <div className="px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100/50">
        <div className="flex items-center gap-2">
          <ChartTypeTab
            type="bar"
            label="Bar"
            isActive={chartType === 'bar'}
            onClick={() => handleChartTypeChange('bar')}
            icon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="12" width="4" height="9" rx="1" />
                <rect x="10" y="6" width="4" height="15" rx="1" />
                <rect x="17" y="3" width="4" height="18" rx="1" />
              </svg>
            }
          />
          <ChartTypeTab
            type="line"
            label="Line"
            isActive={chartType === 'line'}
            onClick={() => handleChartTypeChange('line')}
            icon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 6 13 15 8 10 2 16" />
                <circle cx="22" cy="6" r="2" fill="currentColor" />
                <circle cx="13" cy="15" r="2" fill="currentColor" />
                <circle cx="8" cy="10" r="2" fill="currentColor" />
              </svg>
            }
          />
          <ChartTypeTab
            type="area"
            label="Area"
            isActive={chartType === 'area'}
            onClick={() => handleChartTypeChange('area')}
            icon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2 20h20V10l-6-4-4 6-4-4-6 8z" opacity="0.3" />
                <path d="M2 20h20V10l-6-4-4 6-4-4-6 8z" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            }
          />
          <ChartTypeTab
            type="pie"
            label="Pie"
            isActive={chartType === 'pie'}
            onClick={() => handleChartTypeChange('pie')}
            icon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M12 2v10l8.5 5" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            }
          />
        </div>
      </div>

      {/* Chart Container */}
      <div
        className="p-4"
        style={{ height: config.title || config.subtitle ? height : height + 40 }}
      >
        {renderChart}
      </div>

      {/* Footer with data summary */}
      {data.length > 0 && (
        <div className="px-6 py-3 bg-gradient-to-r from-gray-50/50 to-transparent border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>{data.length} data points</span>
            {series.length > 0 && (
              <span>{series.length} series</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Export utility functions for creating chart data from AI responses
export function createChartDataFromJSON(jsonData: unknown): {
  data: ChartDataPoint[];
  series: ChartSeries[];
  config: ChartConfig;
} {
  // Handle array of simple values
  if (Array.isArray(jsonData)) {
    if (typeof jsonData[0] === 'number') {
      return {
        data: jsonData.map((value, index) => ({
          name: `Item ${index + 1}`,
          value,
        })),
        series: [{ dataKey: 'value', name: 'Value' }],
        config: {},
      };
    }

    if (typeof jsonData[0] === 'object' && jsonData[0] !== null) {
      const firstItem = jsonData[0] as Record<string, unknown>;
      const keys = Object.keys(firstItem);

      // Find the name/label key
      const nameKey = keys.find(k =>
        k.toLowerCase().includes('name') ||
        k.toLowerCase().includes('label') ||
        k.toLowerCase().includes('category') ||
        k.toLowerCase().includes('date')
      ) || keys[0];

      // Find numeric keys for values
      const valueKeys = keys.filter(k => {
        const val = firstItem[k];
        return typeof val === 'number' && k !== nameKey;
      });

      const data = jsonData.map((item) => {
        const obj = item as Record<string, unknown>;
        const dataPoint: ChartDataPoint = {
          name: String(obj[nameKey] || ''),
        };
        valueKeys.forEach(key => {
          dataPoint[key] = Number(obj[key]) || 0;
        });
        return dataPoint;
      });

      const series: ChartSeries[] = valueKeys.map((key, index) => ({
        dataKey: key,
        name: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '),
        color: CHART_COLORS[index % CHART_COLORS.length],
      }));

      return { data, series, config: {} };
    }
  }

  // Handle object with data property
  if (typeof jsonData === 'object' && jsonData !== null && !Array.isArray(jsonData)) {
    const obj = jsonData as Record<string, unknown>;

    if (obj.data && Array.isArray(obj.data)) {
      const result = createChartDataFromJSON(obj.data);
      return {
        ...result,
        config: {
          title: obj.title ? String(obj.title) : undefined,
          subtitle: obj.subtitle ? String(obj.subtitle) : undefined,
          xAxisLabel: obj.xAxisLabel ? String(obj.xAxisLabel) : undefined,
          yAxisLabel: obj.yAxisLabel ? String(obj.yAxisLabel) : undefined,
          showLegend: obj.showLegend !== false,
          showGrid: obj.showGrid !== false,
          animated: obj.animated !== false,
        },
      };
    }
  }

  // Default empty state
  return {
    data: [],
    series: [],
    config: {},
  };
}

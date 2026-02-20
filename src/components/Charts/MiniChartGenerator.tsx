'use client';

import { useState, useCallback, useRef } from 'react';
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
import html2canvas from 'html2canvas';

// Chart color palette
const CHART_COLORS = ['#7c3aed', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6'];

// Types
export type MiniChartType = 'bar' | 'line' | 'pie' | 'area';

export interface MiniChartDataPoint {
  name: string;
  value?: number;
  [key: string]: string | number | undefined;
}

export interface MiniChartProps {
  /** Chart data points */
  data: MiniChartDataPoint[];
  /** Chart title */
  title?: string;
  /** Default chart type */
  defaultType?: MiniChartType;
  /** Compact mode for inline use */
  compact?: boolean;
  /** Callback when chart is generated */
  onGenerated?: (type: MiniChartType) => void;
  /** Additional class names */
  className?: string;
  /** Height of the chart */
  height?: number;
}

// Custom tooltip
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
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-2 min-w-[100px]">
      <p className="text-xs font-medium text-gray-700">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 text-xs">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-600">{entry.name}:</span>
          <span className="font-semibold text-gray-800">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

// Chart type button
function ChartTypeButton({
  type,
  label,
  icon,
  isActive,
  onClick,
}: {
  type: MiniChartType;
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-1 px-2 py-1 rounded text-xs font-medium
        transition-all duration-200
        ${isActive
          ? 'bg-primary text-white shadow-sm'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }
      `}
      title={label}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export default function MiniChartGenerator({
  data,
  title,
  defaultType = 'bar',
  compact = false,
  onGenerated,
  className = '',
  height = 200,
}: MiniChartProps) {
  const [chartType, setChartType] = useState<MiniChartType>(defaultType);
  const [isDownloading, setIsDownloading] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);

  const handleChartTypeChange = useCallback((type: MiniChartType) => {
    setChartType(type);
    onGenerated?.(type);
  }, [onGenerated]);

  // Download chart as PNG
  const handleDownload = useCallback(async () => {
    if (!chartRef.current) return;

    setIsDownloading(true);
    try {
      const canvas = await html2canvas(chartRef.current, {
        background: '#ffffff',
      } as Parameters<typeof html2canvas>[1]);

      const link = document.createElement('a');
      link.download = `${title || 'chart'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Failed to download chart:', error);
    } finally {
      setIsDownloading(false);
    }
  }, [title]);

  // Render chart based on type
  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 10, right: 20, left: 10, bottom: 5 },
    };

    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} width={35} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Value" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} width={35} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                name="Value"
                stroke={CHART_COLORS[0]}
                strokeWidth={2}
                dot={{ fill: CHART_COLORS[0], strokeWidth: 2, r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <AreaChart {...commonProps}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS[0]} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={CHART_COLORS[0]} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} width={35} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                name="Value"
                stroke={CHART_COLORS[0]}
                strokeWidth={2}
                fill="url(#colorValue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                labelLine={{ stroke: '#9ca3af', strokeWidth: 1 }}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                    stroke="white"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend layout="horizontal" verticalAlign="bottom" align="center" />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  // Compact mode - minimal UI
  if (compact) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-3 ${className}`}>
        {title && (
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">{title}</span>
            <div className="flex gap-1">
              {(['bar', 'line', 'pie'] as MiniChartType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setChartType(t)}
                  className={`w-6 h-6 rounded flex items-center justify-center text-xs ${
                    chartType === t ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {t === 'bar' ? 'B' : t === 'line' ? 'L' : 'P'}
                </button>
              ))}
            </div>
          </div>
        )}
        <div ref={chartRef}>{renderChart()}</div>
      </div>
    );
  }

  // Standard mode
  return (
    <div className={`bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 shadow-sm ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">{title || 'Chart Generator'}</h3>
            <p className="text-xs text-gray-500">{data.length} data points</p>
          </div>
        </div>

        {/* Download button */}
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary text-xs font-medium rounded-lg hover:bg-primary/20 transition-colors disabled:opacity-50"
        >
          {isDownloading ? (
            <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          )}
          PNG
        </button>
      </div>

      {/* Chart Type Selector */}
      <div className="px-4 py-2 bg-gray-50/50 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Type:</span>
          <div className="flex gap-1">
            <ChartTypeButton
              type="bar"
              label="Bar"
              isActive={chartType === 'bar'}
              onClick={() => handleChartTypeChange('bar')}
              icon={
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="3" y="12" width="4" height="9" rx="1" />
                  <rect x="10" y="6" width="4" height="15" rx="1" />
                  <rect x="17" y="3" width="4" height="18" rx="1" />
                </svg>
              }
            />
            <ChartTypeButton
              type="line"
              label="Line"
              isActive={chartType === 'line'}
              onClick={() => handleChartTypeChange('line')}
              icon={
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="22 6 13 15 8 10 2 16" />
                </svg>
              }
            />
            <ChartTypeButton
              type="area"
              label="Area"
              isActive={chartType === 'area'}
              onClick={() => handleChartTypeChange('area')}
              icon={
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2 20h20V10l-6-4-4 6-4-4-6 8z" opacity="0.3" />
                </svg>
              }
            />
            <ChartTypeButton
              type="pie"
              label="Pie"
              isActive={chartType === 'pie'}
              onClick={() => handleChartTypeChange('pie')}
              icon={
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="M12 2v10l8.5 5" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              }
            />
          </div>
        </div>
      </div>

      {/* Chart Container */}
      <div ref={chartRef} className="p-4">
        {renderChart()}
      </div>
    </div>
  );
}

/**
 * Create a MiniChartGenerator from AI response data
 */
export function createMiniChartFromAI(data: {
  data: MiniChartDataPoint[];
  title?: string;
  chartType?: MiniChartType;
}): { data: MiniChartDataPoint[]; title?: string; defaultType: MiniChartType } {
  return {
    data: data.data,
    title: data.title,
    defaultType: data.chartType || 'bar',
  };
}

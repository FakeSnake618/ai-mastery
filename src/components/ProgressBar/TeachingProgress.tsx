'use client';

import { TeachingStep } from '@/lib/teachingStateMachine';

interface TeachingProgressProps {
  currentStep: TeachingStep;
  progress?: number;
  onStepClick?: (step: TeachingStep) => void;
}

const STEPS: { id: TeachingStep; label: string; icon: string; description: string }[] = [
  { id: 'diagnose', label: '诊断', icon: '🔍', description: '了解你的起点' },
  { id: 'explain', label: '讲解', icon: '📖', description: '核心概念讲解' },
  { id: 'demo', label: '示范', icon: '👀', description: '看看好例子' },
  { id: 'practice', label: '实操', icon: '✍️', description: '动手试试看' },
  { id: 'feedback', label: '点评', icon: '💬', description: '获得反馈' },
  { id: 'recap', label: '总结', icon: '🎉', description: '技能解锁' },
];

export default function TeachingProgress({ currentStep, progress, onStepClick }: TeachingProgressProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);
  const progressPercent = progress ?? Math.round(((currentIndex + 1) / STEPS.length) * 100);

  return (
    <div className="bg-white rounded-xl border border-card-border p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-muted">学习进度</h3>
        <span className="text-xs text-primary font-medium">
          {currentIndex + 1} / {STEPS.length} ({progressPercent}%)
        </span>
      </div>

      {/* Progress bar */}
      <div className="relative mb-4">
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-primary-light transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="flex justify-between">
        {STEPS.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = step.id === currentStep;
          const isClickable = onStepClick && (isCompleted || isCurrent);

          return (
            <div
              key={step.id}
              className={`flex flex-col items-center ${isClickable ? 'cursor-pointer' : ''}`}
              onClick={() => isClickable && onStepClick?.(step.id)}
            >
              {/* Step circle */}
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm
                  transition-all duration-300
                  ${isCompleted
                    ? 'bg-success text-white shadow-md'
                    : isCurrent
                    ? 'bg-primary text-white shadow-lg animate-pulse-glow'
                    : 'bg-gray-100 text-gray-400'
                  }
                `}
              >
                {isCompleted ? '✓' : step.icon}
              </div>

              {/* Step label */}
              <span
                className={`
                  mt-1 text-xs font-medium transition-colors
                  ${isCurrent ? 'text-primary' : isCompleted ? 'text-success' : 'text-gray-400'}
                `}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Current step description */}
      <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/10">
        <p className="text-sm text-gray-600">
          <span className="font-medium text-primary">
            {STEPS[currentIndex]?.icon} {STEPS[currentIndex]?.label}：
          </span>
          {STEPS[currentIndex]?.description}
        </p>
      </div>
    </div>
  );
}

// Compact version for sidebar
export function TeachingProgressCompact({ currentStep }: { currentStep: TeachingStep }) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="flex items-center gap-1">
      {STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = step.id === currentStep;

        return (
          <div
            key={step.id}
            className={`
              flex-1 h-1.5 rounded-full transition-all duration-300
              ${isCompleted ? 'bg-success' : isCurrent ? 'bg-primary' : 'bg-gray-200'}
            `}
            title={step.label}
          />
        );
      })}
    </div>
  );
}

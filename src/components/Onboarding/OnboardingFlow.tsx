'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';

const ONBOARDING_STEPS = [
  {
    title: '欢迎来到 AI驾驭力',
    description: '这是一个帮助你掌握AI技能的学习平台。我们会根据你的情况，推荐最适合的学习路径。',
    icon: '🎓',
  },
  {
    title: '你的学习目标',
    description: '告诉我你平时最想用AI帮你做什么？',
    icon: '🎯',
    options: [
      { value: 'work', label: '提高工作效率', icon: '💼' },
      { value: 'learning', label: '加速学习', icon: '📚' },
      { value: 'data', label: '处理数据', icon: '📊' },
      { value: 'creative', label: '创意表达', icon: '🎨' },
    ],
  },
  {
    title: '你的AI经验',
    description: '你之前用过AI工具吗？',
    icon: '🤖',
    options: [
      { value: 'none', label: '完全没接触过' },
      { value: 'tried', label: '试过但不太会' },
      { value: 'regular', label: '偶尔会用' },
      { value: 'advanced', label: '经常使用' },
    ],
  },
  {
    title: '每天能投入多少时间？',
    description: '我们会根据你的时间安排学习计划',
    icon: '⏰',
    options: [
      { value: '5min', label: '5分钟' },
      { value: '15min', label: '15分钟' },
      { value: '30min', label: '30分钟' },
      { value: '1hour', label: '1小时以上' },
    ],
  },
];

export default function OnboardingFlow({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const { user, updateProfile } = useAppStore();

  const step = ONBOARDING_STEPS[currentStep];
  const isOptionStep = 'options' in step;

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // 完成onboarding - 映射experience值到正确的类型
      const experienceMap: Record<string, 'beginner' | 'intermediate' | 'advanced'> = {
        none: 'beginner',
        tried: 'beginner',
        regular: 'intermediate',
        advanced: 'advanced',
      };

      // 学习目标映射 - 将选项值转换为实际的痛点
      const goalToPainPoint: Record<string, string> = {
        work: '工作效率低',
        learning: '学习效率低',
        data: '数据分析复杂',
        creative: '缺乏创意',
      };

      const selectedGoal = selections.work;
      const mappedPainPoint = selectedGoal ? (goalToPainPoint[selectedGoal] || '工作效率低') : '';

      updateProfile({
        pain_points: mappedPainPoint ? [mappedPainPoint] : [],
        ai_experience: experienceMap[selections.experience || 'none'] || 'beginner',
        available_time: selections.time || '15min',
      });
      onComplete();
    }
  };

  const handleSelect = (value: string) => {
    const stepKey = currentStep === 1 ? 'work' :
                    currentStep === 2 ? 'experience' :
                    currentStep === 3 ? 'time' : '';
    setSelections({ ...selections, [stepKey]: value });
  };

  const canProceed = !isOptionStep || Object.keys(selections).length >= currentStep - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Progress bar */}
        <div className="h-1 bg-gray-100">
          <div
            className="h-full bg-gradient-to-r from-primary to-primary-light transition-all duration-300"
            style={{ width: `${((currentStep + 1) / ONBOARDING_STEPS.length) * 100}%` }}
          />
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="text-center mb-6">
            <span className="text-4xl mb-4 block">{step.icon}</span>
            <h2 className="text-xl font-bold text-foreground mb-2">{step.title}</h2>
            <p className="text-muted text-sm">{step.description}</p>
          </div>

          {/* Options */}
          {isOptionStep && (
            <div className="space-y-3">
              {step.options?.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleSelect(option.value)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    Object.values(selections).includes(option.value)
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {'icon' in option && <span className="text-xl">{option.icon}</span>}
                    <span className="font-medium">{option.label}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 pb-8 flex gap-3">
          {currentStep > 0 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex-1 py-3 rounded-xl border border-gray-200 text-muted hover:bg-gray-50 transition-colors"
            >
              上一步
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={!canProceed}
            className="flex-1 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentStep === ONBOARDING_STEPS.length - 1 ? '开始学习' : '下一步'}
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';

interface RubricDimension {
  name: string;
  check: string;
  weight: number;
  pass?: boolean;
  note?: string;
}

interface EvaluationResult {
  skillId: string;
  status: 'mastered' | 'in_progress';
  rubricResults: RubricDimension[];
  overallScore: number;
  feedbackToUser: string;
  feedbackToSystem: string;
  confidence: number;
}

interface EvaluatorPanelProps {
  skillId: string;
  skillTitle: string;
  rubricDimensions: RubricDimension[];
  userPrompt?: string;
  aiOutput?: string;
  onEvaluationComplete?: (result: EvaluationResult) => void;
  onClose?: () => void;
}

export default function EvaluatorPanel({
  skillId,
  skillTitle,
  rubricDimensions,
  userPrompt,
  aiOutput,
  onEvaluationComplete,
  onClose,
}: EvaluatorPanelProps) {
  const [dimensions, setDimensions] = useState<RubricDimension[]>(rubricDimensions);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);

  const handleDimensionToggle = (index: number) => {
    setDimensions((prev) =>
      prev.map((d, i) => (i === index ? { ...d, pass: !d.pass } : d))
    );
  };

  const handleNoteChange = (index: number, note: string) => {
    setDimensions((prev) =>
      prev.map((d, i) => (i === index ? { ...d, note } : d))
    );
  };

  const calculateScore = () => {
    const passedWeight = dimensions
      .filter((d) => d.pass)
      .reduce((sum, d) => sum + d.weight, 0);
    const totalWeight = dimensions.reduce((sum, d) => sum + d.weight, 0);
    return Math.round((passedWeight / totalWeight) * 100);
  };

  const handleEvaluate = async () => {
    setIsEvaluating(true);

    const score = calculateScore();
    const passedCount = dimensions.filter((d) => d.pass).length;
    const isMastered = score >= 75 && passedCount >= dimensions.length * 0.75;

    // Generate feedback
    const passedDimensions = dimensions.filter((d) => d.pass);
    const failedDimensions = dimensions.filter((d) => !d.pass);

    let feedback = '';
    if (isMastered) {
      feedback = `做得很好！你在${passedDimensions.map(d => d.name).join('、')}方面表现不错。`;
      if (failedDimensions.length > 0) {
        feedback += ` 继续保持，下次可以注意${failedDimensions[0].name}方面。`;
      }
    } else {
      feedback = `你已掌握了部分要点。建议重点关注${failedDimensions.slice(0, 2).map(d => d.name).join('和')}。`;
    }

    const result: EvaluationResult = {
      skillId,
      status: isMastered ? 'mastered' : 'in_progress',
      rubricResults: dimensions,
      overallScore: score,
      feedbackToUser: feedback,
      feedbackToSystem: isMastered
        ? `用户通过了${skillTitle}的评估，得分${score}%`
        : `用户需要继续练习${skillTitle}，得分${score}%，需要改进: ${failedDimensions.map(d => d.name).join('、')}`,
      confidence: 0.85,
    };

    setEvaluationResult(result);
    setIsEvaluating(false);

    if (onEvaluationComplete) {
      onEvaluationComplete(result);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xl">📋</span>
          <div>
            <h3 className="font-bold text-white">技能评估</h3>
            <p className="text-white/80 text-xs">{skillTitle}</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* User Prompt Preview */}
      {userPrompt && (
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
          <p className="text-xs text-muted mb-1">你的提示词:</p>
          <p className="text-sm text-gray-700 line-clamp-2">{userPrompt}</p>
        </div>
      )}

      {/* Rubric Dimensions */}
      <div className="p-4">
        <h4 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
          <span>🎯</span> 评估维度
        </h4>
        <div className="space-y-3">
          {dimensions.map((dimension, index) => (
            <div
              key={index}
              className={`p-3 rounded-xl border-2 transition-all ${
                dimension.pass
                  ? 'border-green-300 bg-green-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleDimensionToggle(index)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      dimension.pass
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    {dimension.pass && (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                  <span className="font-medium text-gray-800">{dimension.name}</span>
                </div>
                <span className="text-xs text-muted">权重: {dimension.weight}</span>
              </div>
              <p className="text-sm text-muted ml-9">{dimension.check}</p>
              <input
                type="text"
                placeholder="添加备注..."
                value={dimension.note || ''}
                onChange={(e) => handleNoteChange(index, e.target.value)}
                className="mt-2 ml-9 w-[calc(100%-36px)] px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Score Preview */}
      {!evaluationResult && (
        <div className="px-4 pb-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-sm text-muted">预估得分</p>
              <p className={`text-3xl font-bold ${getScoreColor(calculateScore())}`}>
                {calculateScore()}%
              </p>
            </div>
            <button
              onClick={handleEvaluate}
              disabled={isEvaluating}
              className="px-6 py-3 bg-indigo-500 text-white rounded-xl font-medium hover:bg-indigo-600 transition-colors disabled:opacity-50"
            >
              {isEvaluating ? '评估中...' : '确认评估'}
            </button>
          </div>
        </div>
      )}

      {/* Evaluation Result */}
      {evaluationResult && (
        <div className="px-4 pb-4">
          <div className={`p-4 rounded-xl ${getScoreBg(evaluationResult.overallScore)}`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted">评估结果</p>
                <p className={`text-3xl font-bold ${getScoreColor(evaluationResult.overallScore)}`}>
                  {evaluationResult.overallScore}%
                </p>
              </div>
              <div className={`px-4 py-2 rounded-full ${
                evaluationResult.status === 'mastered'
                  ? 'bg-green-500 text-white'
                  : 'bg-yellow-500 text-white'
              }`}>
                {evaluationResult.status === 'mastered' ? '✓ 已掌握' : '⏳ 继续学习'}
              </div>
            </div>
            <p className="text-sm text-gray-700">{evaluationResult.feedbackToUser}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Mini evaluator for inline use in chat
export function MiniEvaluator({
  dimensions,
  onComplete,
}: {
  dimensions: RubricDimension[];
  onComplete: (score: number) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);

  const currentDimension = dimensions[currentIndex];

  const handleAnswer = (pass: boolean) => {
    const newResults = [...results, pass];
    setResults(newResults);

    if (currentIndex < dimensions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Calculate final score
      const score = Math.round(
        (newResults.reduce((sum, r, i) => sum + (r ? dimensions[i].weight : 0), 0) /
          dimensions.reduce((sum, d) => sum + d.weight, 0)) *
          100
      );
      onComplete(score);
    }
  };

  const progress = ((currentIndex + 1) / dimensions.length) * 100;

  return (
    <div className="my-4 bg-indigo-50 rounded-xl border border-indigo-200 p-4">
      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-indigo-700 mb-1">
          <span>评估进度</span>
          <span>{currentIndex + 1} / {dimensions.length}</span>
        </div>
        <div className="w-full h-2 bg-indigo-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Current Dimension */}
      <div className="mb-4">
        <h4 className="font-medium text-indigo-800 mb-1">{currentDimension.name}</h4>
        <p className="text-sm text-indigo-600">{currentDimension.check}</p>
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => handleAnswer(false)}
          className="flex-1 py-2 px-4 bg-white border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
        >
          ❌ 不符合
        </button>
        <button
          onClick={() => handleAnswer(true)}
          className="flex-1 py-2 px-4 bg-white border border-green-300 text-green-600 rounded-lg hover:bg-green-50 transition-colors"
        >
          ✓ 符合
        </button>
      </div>
    </div>
  );
}

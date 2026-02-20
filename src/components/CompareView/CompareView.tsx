'use client';

import { useState, useCallback, useEffect } from 'react';
import ExecutionResult from '@/components/ExecutionResult/ExecutionResult';
import { executePrompts, compareOutputs, OutputQuality } from '@/lib/promptExecutor';

interface CompareViewProps {
  badPrompt: string;
  goodPrompt: string;
  badOutput?: string;
  goodOutput?: string;
  skillId?: string;
  onGenerateDemo?: () => Promise<void>;
  onExecutionComplete?: (badOutput: string, goodOutput: string) => void;
  isLoading?: boolean;
  autoExecute?: boolean;
}

export default function CompareView({
  badPrompt,
  goodPrompt,
  badOutput: initialBadOutput,
  goodOutput: initialGoodOutput,
  skillId = 'demo',
  onGenerateDemo,
  onExecutionComplete,
  isLoading: externalLoading = false,
  autoExecute = false,
}: CompareViewProps) {
  const [activeTab, setActiveTab] = useState<'prompt' | 'output'>('prompt');
  const [expandedSide, setExpandedSide] = useState<'left' | 'right' | null>(null);

  // Internal state for execution
  const [badOutput, setBadOutput] = useState(initialBadOutput || '');
  const [goodOutput, setGoodOutput] = useState(initialGoodOutput || '');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionError, setExecutionError] = useState<string | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ReturnType<typeof compareOutputs> | null>(null);

  // Update internal state when props change
  useEffect(() => {
    if (initialBadOutput) setBadOutput(initialBadOutput);
    if (initialGoodOutput) setGoodOutput(initialGoodOutput);
  }, [initialBadOutput, initialGoodOutput]);

  // Auto-execute when entering output tab if autoExecute is enabled
  useEffect(() => {
    if (autoExecute && activeTab === 'output' && !badOutput && !goodOutput && !isExecuting) {
      handleExecutePrompts();
    }
  }, [activeTab, autoExecute, badOutput, goodOutput, isExecuting]);

  // Compare outputs when both are available
  useEffect(() => {
    if (badOutput && goodOutput) {
      const result = compareOutputs(badOutput, goodOutput);
      setComparisonResult(result);
    }
  }, [badOutput, goodOutput]);

  // Execute both prompts
  const handleExecutePrompts = useCallback(async () => {
    if (onGenerateDemo) {
      // Use external handler if provided
      setIsExecuting(true);
      try {
        await onGenerateDemo();
      } finally {
        setIsExecuting(false);
      }
      return;
    }

    setIsExecuting(true);
    setExecutionError(null);

    try {
      const results = await executePrompts(badPrompt, goodPrompt, skillId);

      if (results.badOutput.error || results.goodOutput.error) {
        setExecutionError(results.badOutput.error || results.goodOutput.error || 'Execution failed');
      } else {
        setBadOutput(results.badOutput.content);
        setGoodOutput(results.goodOutput.content);
        onExecutionComplete?.(results.badOutput.content, results.goodOutput.content);
      }
    } catch (error) {
      setExecutionError(error instanceof Error ? error.message : 'Execution failed');
    } finally {
      setIsExecuting(false);
    }
  }, [badPrompt, goodPrompt, skillId, onGenerateDemo, onExecutionComplete]);

  const isLoading = externalLoading || isExecuting;

  return (
    <div className="my-4 rounded-xl border border-card-border bg-card-bg overflow-hidden shadow-sm">
      {/* Tab Header */}
      <div className="flex border-b border-card-border">
        <button
          onClick={() => setActiveTab('prompt')}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'prompt'
              ? 'bg-primary/5 text-primary border-b-2 border-primary'
              : 'text-muted hover:bg-surface'
          }`}
        >
          📝 提示词对比
        </button>
        <button
          onClick={() => setActiveTab('output')}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'output'
              ? 'bg-primary/5 text-primary border-b-2 border-primary'
              : 'text-muted hover:bg-surface'
          }`}
        >
          ✨ 输出对比
        </button>
      </div>

      {/* Execute Prompts Button - Always visible at top */}
      {activeTab === 'output' && (!badOutput || !goodOutput) && (
        <div className="px-4 pt-4">
          <div className="text-center py-4 bg-gradient-to-r from-primary/5 to-primary-light/5 rounded-lg border border-primary/20">
            <button
              onClick={handleExecutePrompts}
              disabled={isLoading}
              className="px-8 py-4 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {isLoading ? (
                <span className="flex items-center gap-3">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  AI is generating comparison...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
                  </svg>
                  Execute Prompts
                </span>
              )}
            </button>
            <p className="text-sm text-muted mt-3">
              See the difference between bad and good prompts in action
            </p>
          </div>
        </div>
      )}

      {/* Error Display */}
      {executionError && activeTab === 'output' && (
        <div className="px-4 pt-4">
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
            <span className="font-medium">Error: </span>
            {executionError}
            <button
              onClick={() => {
                setExecutionError(null);
                handleExecutePrompts();
              }}
              className="ml-3 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        {activeTab === 'prompt' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Bad Prompt */}
            <div
              className={`rounded-lg border-2 transition-all border-red-200 dark:border-red-900 ${
                expandedSide === 'left' ? 'col-span-2' : ''
              }`}
            >
              <div className="bg-red-50 dark:bg-red-900/30 border-b border-red-100 dark:border-red-800 px-3 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-red-500">❌</span>
                  <span className="text-sm font-medium text-red-700 dark:text-red-400">差提示词</span>
                </div>
                <button
                  onClick={() => setExpandedSide(expandedSide === 'left' ? null : 'left')}
                  className="text-xs text-red-400 dark:text-red-500 hover:text-red-600 dark:hover:text-red-400"
                >
                  {expandedSide === 'left' ? '收起' : '展开'}
                </button>
              </div>
              <div className="p-3 bg-red-50/50 dark:bg-red-900/10">
                <p className="text-sm text-foreground whitespace-pre-wrap font-mono">{badPrompt}</p>
              </div>
              <div className="px-3 py-2 bg-red-100/50 dark:bg-red-900/20 border-t border-red-100 dark:border-red-800">
                <p className="text-xs text-red-600 dark:text-red-400">
                  ⚠️ 问题：缺少背景信息、没有明确目标、没有约束条件
                </p>
              </div>
            </div>

            {/* Good Prompt */}
            <div
              className={`rounded-lg border-2 border-green-200 dark:border-green-900 transition-all ${
                expandedSide === 'right' ? 'col-span-2' : ''
              }`}
            >
              <div className="bg-green-50 dark:bg-green-900/30 border-b border-green-100 dark:border-green-800 px-3 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-green-500">✅</span>
                  <span className="text-sm font-medium text-green-700 dark:text-green-400">好提示词</span>
                </div>
                <button
                  onClick={() => setExpandedSide(expandedSide === 'right' ? null : 'right')}
                  className="text-xs text-green-400 dark:text-green-500 hover:text-green-600 dark:hover:text-green-400"
                >
                  {expandedSide === 'right' ? '收起' : '展开'}
                </button>
              </div>
              <div className="p-3 bg-green-50/50 dark:bg-green-900/10">
                <p className="text-sm text-foreground whitespace-pre-wrap font-mono">{goodPrompt}</p>
              </div>
              <div className="px-3 py-2 bg-green-100/50 dark:bg-green-900/20 border-t border-green-100 dark:border-green-800">
                <p className="text-xs text-green-600 dark:text-green-400">
                  ✓ 包含：角色设定 + 明确目标 + 背景信息 + 输出约束
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'output' && (
          <div className="space-y-4">
            {/* Output Comparison - Using ExecutionResult Component */}
            {(badOutput || goodOutput || isLoading) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bad Output */}
                <ExecutionResult
                  output={badOutput}
                  label="Bad Prompt Output"
                  type="bad"
                  isLoading={isLoading && !badOutput}
                  error={!isLoading && !badOutput ? 'Execution not started' : undefined}
                  showQuality={true}
                />

                {/* Good Output */}
                <ExecutionResult
                  output={goodOutput}
                  label="Good Prompt Output"
                  type="good"
                  isLoading={isLoading && !goodOutput}
                  error={!isLoading && !goodOutput ? 'Execution not started' : undefined}
                  showQuality={true}
                />
              </div>
            )}

            {/* Comparison Summary */}
            {comparisonResult && badOutput && goodOutput && (
              <div className="mt-4 p-4 bg-primary/5 dark:bg-primary/10 rounded-lg border border-primary/20">
                <h4 className="font-medium text-sm mb-3 flex items-center gap-2 text-foreground">
                  <span>Comparison Summary</span>
                </h4>

                {/* Improvements List */}
                {comparisonResult.improvements.length > 0 && (
                  <div className="mb-3">
                    <p className="text-sm text-muted mb-2">Key improvements with the good prompt:</p>
                    <ul className="space-y-1">
                      {comparisonResult.improvements.map((improvement, index) => (
                        <li key={index} className="text-sm flex items-start gap-2 text-foreground">
                          <span className="text-green-500 mt-0.5">+</span>
                          <span>{improvement}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Quality Comparison */}
                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-primary/10">
                  <div>
                    <p className="text-xs text-muted mb-1">Bad Prompt Quality</p>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        comparisonResult.badQuality.estimatedReadability === 'high' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                        comparisonResult.badQuality.estimatedReadability === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                        'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}>
                        {comparisonResult.badQuality.estimatedReadability}
                      </span>
                      <span className="text-xs text-muted">
                        {comparisonResult.badQuality.wordCount} words
                      </span>
                      {comparisonResult.badQuality.hasStructure && (
                        <span className="text-xs text-muted">
                          {comparisonResult.badQuality.structureIndicators.length} structures
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted mb-1">Good Prompt Quality</p>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        comparisonResult.goodQuality.estimatedReadability === 'high' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                        comparisonResult.goodQuality.estimatedReadability === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                        'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}>
                        {comparisonResult.goodQuality.estimatedReadability}
                      </span>
                      <span className="text-xs text-muted">
                        {comparisonResult.goodQuality.wordCount} words
                      </span>
                      {comparisonResult.goodQuality.hasStructure && (
                        <span className="text-xs text-muted">
                          {comparisonResult.goodQuality.structureIndicators.length} structures
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Summary Text */}
                <p className="text-sm text-muted mt-3 pt-3 border-t border-primary/10">
                  {comparisonResult.summary}
                </p>
              </div>
            )}

            {/* Placeholder when no outputs */}
            {!badOutput && !goodOutput && !isLoading && !executionError && (
              <div className="text-center py-8 text-muted">
                <p className="text-sm">Click "Execute Prompts" above to see the AI outputs</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

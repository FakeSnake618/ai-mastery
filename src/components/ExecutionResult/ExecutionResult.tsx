'use client';

import { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { OutputQuality, analyzeOutputQuality } from '@/lib/promptExecutor';

export interface ExecutionResultProps {
  output: string;
  label: string;
  type: 'bad' | 'good' | 'neutral';
  isLoading?: boolean;
  error?: string;
  duration?: number;
  showQuality?: boolean;
  highlights?: string[];
  onCopy?: (text: string) => void;
}

export default function ExecutionResult({
  output,
  label,
  type,
  isLoading = false,
  error,
  duration,
  showQuality = true,
  highlights = [],
  onCopy,
}: ExecutionResultProps) {
  const [copied, setCopied] = useState(false);

  const quality = output ? analyzeOutputQuality(output) : null;

  const handleCopy = useCallback(async () => {
    if (!output) return;

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onCopy?.(output);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [output, onCopy]);

  const typeStyles = {
    bad: {
      container: 'border-red-200 bg-red-50/30',
      header: 'bg-red-50 border-red-100',
      headerText: 'text-red-700',
      icon: 'text-red-500',
    },
    good: {
      container: 'border-green-200 bg-green-50/30',
      header: 'bg-green-50 border-green-100',
      headerText: 'text-green-700',
      icon: 'text-green-500',
    },
    neutral: {
      container: 'border-gray-200 bg-gray-50/30',
      header: 'bg-gray-50 border-gray-100',
      headerText: 'text-gray-700',
      icon: 'text-gray-500',
    },
  };

  const styles = typeStyles[type];
  const typeIcon = type === 'bad' ? 'X' : type === 'good' ? 'OK' : '>';

  return (
    <div className={`rounded-lg border-2 ${styles.container} overflow-hidden`}>
      {/* Header */}
      <div className={`${styles.header} border-b px-3 py-2 flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <span className={`font-bold text-sm ${styles.icon}`}>
            [{typeIcon}]
          </span>
          <span className={`text-sm font-medium ${styles.headerText}`}>{label}</span>
        </div>
        <div className="flex items-center gap-2">
          {duration && (
            <span className="text-xs text-muted">{(duration / 1000).toFixed(1)}s</span>
          )}
          {output && (
            <button
              onClick={handleCopy}
              className="text-xs text-muted hover:text-primary transition-colors"
              title="Copy to clipboard"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-3 min-h-[120px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full py-6">
            <div className="relative">
              <div className="w-10 h-10 border-4 border-gray-200 border-t-primary rounded-full animate-spin" />
            </div>
            <p className="mt-3 text-sm text-muted">AI is generating...</p>
            <div className="mt-2 flex gap-1">
              <span className="w-2 h-2 bg-primary/30 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-primary/70 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full py-4 text-center">
            <span className="text-2xl mb-2">!</span>
            <p className="text-sm text-red-600">{error}</p>
            <p className="text-xs text-muted mt-1">Please try again</p>
          </div>
        ) : output ? (
          <div className="prose prose-sm max-w-none prose-p:my-2 prose-headings:my-3 prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{output}</ReactMarkdown>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted text-sm">
            Waiting for execution...
          </div>
        )}
      </div>

      {/* Quality Indicators */}
      {showQuality && quality && !isLoading && !error && (
        <div className="px-3 py-2 border-t border-gray-100 bg-white/50">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {/* Word Count */}
            <div className="flex items-center gap-1">
              <span className="text-muted">Words:</span>
              <span className={`font-medium ${
                quality.wordCount > 100 ? 'text-green-600' :
                quality.wordCount > 50 ? 'text-yellow-600' : 'text-gray-600'
              }`}>
                {quality.wordCount}
              </span>
            </div>

            {/* Structure */}
            <div className="flex items-center gap-1">
              <span className="text-muted">Structure:</span>
              {quality.hasStructure ? (
                <div className="flex items-center gap-1">
                  <span className="text-green-600 font-medium">Yes</span>
                  {quality.structureIndicators.length > 0 && (
                    <span className="text-muted">
                      ({quality.structureIndicators.slice(0, 2).join(', ')})
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-gray-500 font-medium">None</span>
              )}
            </div>

            {/* Readability */}
            <div className="flex items-center gap-1">
              <span className="text-muted">Quality:</span>
              <span className={`font-medium ${
                quality.estimatedReadability === 'high' ? 'text-green-600' :
                quality.estimatedReadability === 'medium' ? 'text-yellow-600' : 'text-gray-500'
              }`}>
                {quality.estimatedReadability.charAt(0).toUpperCase() + quality.estimatedReadability.slice(1)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Highlights */}
      {highlights.length > 0 && !isLoading && !error && (
        <div className="px-3 py-2 border-t border-gray-100 bg-primary/5">
          <div className="text-xs">
            <span className="text-muted font-medium">Highlights: </span>
            {highlights.map((h, i) => (
              <span key={i} className="inline-block mr-2 text-primary">
                {h}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

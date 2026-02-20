'use client';

import { useState, useCallback } from 'react';
import {
  PPTConfig,
  PPTSlide,
  downloadPPT,
  generateSamplePPT,
} from '@/lib/pptGenerator';

type Theme = 'professional' | 'creative' | 'minimal';

interface MiniPPTGeneratorProps {
  /** Topic for the presentation - can be extracted from conversation */
  topic?: string;
  /** Pre-generated slides from AI */
  slides?: PPTSlide[];
  /** Callback when PPT is generated */
  onGenerated?: (config: PPTConfig) => void;
  /** Compact mode for inline use */
  compact?: boolean;
  /** Additional class names */
  className?: string;
}

/**
 * Compact PPT generator component for inline use in chat or other contexts.
 * Provides quick generation based on conversation topic.
 */
export default function MiniPPTGenerator({
  topic = '',
  slides: initialSlides,
  onGenerated,
  compact = false,
  className = '',
}: MiniPPTGeneratorProps) {
  const [inputTopic, setInputTopic] = useState(topic);
  const [theme, setTheme] = useState<Theme>('professional');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [generatedSlides, setGeneratedSlides] = useState<PPTSlide[]>(initialSlides || []);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate slides
  const handleGenerate = useCallback(async () => {
    if (!inputTopic.trim()) {
      setError('Please enter a topic');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const config = generateSamplePPT(inputTopic);
      setGeneratedSlides(config.slides);
      onGenerated?.({ ...config, theme });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate');
    } finally {
      setIsGenerating(false);
    }
  }, [inputTopic, theme, onGenerated]);

  // Quick generate and download
  const handleQuickDownload = useCallback(async () => {
    if (!inputTopic.trim()) {
      setError('Please enter a topic');
      return;
    }

    setIsDownloading(true);
    setError(null);

    try {
      let slidesToUse = generatedSlides;

      // Generate if no slides exist
      if (slidesToUse.length === 0) {
        const config = generateSamplePPT(inputTopic);
        slidesToUse = config.slides;
        setGeneratedSlides(slidesToUse);
      }

      const config: PPTConfig = {
        title: inputTopic,
        theme,
        slides: slidesToUse,
      };

      await downloadPPT(config);

      // Show success message
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);

      onGenerated?.(config);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download');
    } finally {
      setIsDownloading(false);
    }
  }, [inputTopic, generatedSlides, theme, onGenerated]);

  // Compact mode rendering
  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <input
          type="text"
          value={inputTopic}
          onChange={(e) => setInputTopic(e.target.value)}
          placeholder="Enter topic..."
          className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
        <button
          onClick={handleQuickDownload}
          disabled={isDownloading || !inputTopic.trim()}
          className={`
            px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1
            ${isDownloading || !inputTopic.trim()
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-purple-600 text-white hover:bg-purple-700'
            }
          `}
        >
          {isDownloading ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          )}
          PPT
        </button>
      </div>
    );
  }

  // Standard inline mode
  return (
    <div className={`bg-gradient-to-br from-purple-50 to-amber-50 rounded-xl p-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-800">Quick PPT Generator</h3>
          <p className="text-xs text-gray-500">Generate a presentation from your topic</p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs">
          {error}
        </div>
      )}

      {/* Success Message */}
      {showSuccess && (
        <div className="mb-3 p-2 bg-green-50 border border-green-200 rounded-lg text-green-700 text-xs flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          PPT downloaded successfully!
        </div>
      )}

      {/* Input */}
      <div className="space-y-3">
        <div>
          <input
            type="text"
            value={inputTopic}
            onChange={(e) => setInputTopic(e.target.value)}
            placeholder="What's your presentation about?"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        {/* Theme Quick Select */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Theme:</span>
          <div className="flex gap-1">
            {(['professional', 'creative', 'minimal'] as Theme[]).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`px-2 py-1 text-xs rounded-md capitalize transition-all ${
                  theme === t
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Generated Slides Preview (if any) */}
        {generatedSlides.length > 0 && (
          <div className="bg-white rounded-lg p-2 border border-gray-200">
            <p className="text-xs text-gray-500 mb-1">
              Generated {generatedSlides.length} slides:
            </p>
            <div className="flex flex-wrap gap-1">
              {generatedSlides.map((slide, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                >
                  {index + 1}. {slide.title.substring(0, 15)}...
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !inputTopic.trim()}
            className={`
              flex-1 py-2 px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-1
              ${isGenerating || !inputTopic.trim()
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-white text-purple-600 border border-purple-200 hover:bg-purple-50'
              }
            `}
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Preview
              </>
            )}
          </button>

          <button
            onClick={handleQuickDownload}
            disabled={isDownloading || !inputTopic.trim()}
            className={`
              flex-1 py-2 px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-1
              ${isDownloading || !inputTopic.trim()
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-purple-600 text-white hover:bg-purple-700'
              }
            `}
          >
            {isDownloading ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Creating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download PPT
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Helper function to create MiniPPTGenerator from chat context
 */
export function createMiniPPTGeneratorFromChat(
  chatMessage: string,
  onGenerated?: (config: PPTConfig) => void
): { topic: string; slides?: PPTSlide[] } {
  // Extract potential topic from chat message
  // This could be enhanced with NLP or AI extraction
  const topicPatterns = [
    /(?:create|make|generate)\s+(?:a\s+)?(?:presentation|ppt|slides?)\s+(?:about|on|for)\s+(.+)/i,
    /(?:let'?s|I want to|can you)\s+(?:talk about|discuss|cover)\s+(.+)/i,
    /(?:topic|subject):\s*(.+)/i,
  ];

  let extractedTopic = '';

  for (const pattern of topicPatterns) {
    const match = chatMessage.match(pattern);
    if (match) {
      extractedTopic = match[1].trim();
      break;
    }
  }

  return {
    topic: extractedTopic || chatMessage.substring(0, 50),
  };
}

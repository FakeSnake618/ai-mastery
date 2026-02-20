'use client';

import { useState, useCallback } from 'react';
import {
  PPTConfig,
  PPTSlide,
  downloadPPT,
  generateSamplePPT,
} from '@/lib/pptGenerator';
import PPTPreview from './PPTPreview';

type Theme = 'professional' | 'creative' | 'minimal';
type SlideType = 'title' | 'bullets' | 'two-column' | 'image';

interface PPTGeneratorProps {
  initialTopic?: string;
  onGenerated?: (config: PPTConfig) => void;
  className?: string;
}

// Theme options
const THEME_OPTIONS: { value: Theme; label: string; description: string }[] = [
  {
    value: 'professional',
    label: 'Professional',
    description: 'Clean and corporate style with purple accents',
  },
  {
    value: 'creative',
    label: 'Creative',
    description: 'Vibrant and modern with colorful elements',
  },
  {
    value: 'minimal',
    label: 'Minimal',
    description: 'Simple and elegant with subtle colors',
  },
];

// Slide type options
const SLIDE_TYPE_OPTIONS: { value: SlideType; label: string; icon: string }[] = [
  { value: 'title', label: 'Title', icon: 'T' },
  { value: 'bullets', label: 'Bullets', icon: 'B' },
  { value: 'two-column', label: 'Two Column', icon: 'II' },
  { value: 'image', label: 'Image + Text', icon: 'I' },
];

export default function PPTGenerator({
  initialTopic = '',
  onGenerated,
  className = '',
}: PPTGeneratorProps) {
  // State
  const [topic, setTopic] = useState(initialTopic);
  const [theme, setTheme] = useState<Theme>('professional');
  const [slideCount, setSlideCount] = useState(4);
  const [slides, setSlides] = useState<PPTSlide[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [selectedSlideIndex, setSelectedSlideIndex] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate slides from topic
  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) {
      setError('Please enter a topic');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      // Generate sample PPT configuration
      const config = generateSamplePPT(topic);

      // Adjust slide count
      const adjustedSlides = config.slides.slice(0, slideCount);
      while (adjustedSlides.length < slideCount && adjustedSlides.length > 0) {
        // Duplicate content slides to match desired count
        const contentSlides = config.slides.filter((s) => s.type !== 'title');
        if (contentSlides.length > 0) {
          adjustedSlides.push({
            ...contentSlides[adjustedSlides.length % contentSlides.length],
            title: `${contentSlides[adjustedSlides.length % contentSlides.length].title} (cont.)`,
          });
        }
      }

      setSlides(adjustedSlides);
      setShowPreview(true);
      onGenerated?.({ ...config, slides: adjustedSlides, theme });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate slides');
    } finally {
      setIsGenerating(false);
    }
  }, [topic, slideCount, theme, onGenerated]);

  // Add a new slide
  const handleAddSlide = useCallback(() => {
    const newSlide: PPTSlide = {
      type: 'bullets',
      title: `Slide ${slides.length + 1}`,
      content: ['Add your content here'],
    };
    setSlides([...slides, newSlide]);
  }, [slides]);

  // Remove a slide
  const handleRemoveSlide = useCallback((index: number) => {
    setSlides(slides.filter((_, i) => i !== index));
    if (selectedSlideIndex === index) {
      setSelectedSlideIndex(null);
    }
  }, [slides, selectedSlideIndex]);

  // Update a slide
  const handleUpdateSlide = useCallback((index: number, updatedSlide: PPTSlide) => {
    const newSlides = [...slides];
    newSlides[index] = updatedSlide;
    setSlides(newSlides);
  }, [slides]);

  // Download PPT
  const handleDownload = useCallback(async () => {
    if (slides.length === 0) {
      setError('No slides to download');
      return;
    }

    setIsDownloading(true);
    setError(null);

    try {
      const config: PPTConfig = {
        title: topic || 'Presentation',
        theme,
        slides,
      };

      await downloadPPT(config);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download PPT');
    } finally {
      setIsDownloading(false);
    }
  }, [slides, topic, theme]);

  return (
    <div className={`bg-white rounded-2xl shadow-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-amber-50 rounded-t-2xl">
        <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
          <svg
            className="w-6 h-6 text-purple-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
          PPT Generator
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Create beautiful presentations from your topic
        </p>
      </div>

      <div className="p-6">
        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Topic Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Presentation Topic
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter your presentation topic..."
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Theme Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Theme
          </label>
          <div className="grid grid-cols-3 gap-3">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setTheme(option.value)}
                className={`
                  p-3 rounded-xl border-2 text-left transition-all
                  ${theme === option.value
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <span className="font-medium text-gray-800">{option.label}</span>
                <span className="block text-xs text-gray-500 mt-1">
                  {option.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Slide Count Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Number of Slides: {slideCount}
          </label>
          <input
            type="range"
            min="3"
            max="15"
            value={slideCount}
            onChange={(e) => setSlideCount(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>3</span>
            <span>15</span>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !topic.trim()}
          className={`
            w-full py-3 px-4 rounded-xl font-medium transition-all
            flex items-center justify-center gap-2
            ${isGenerating || !topic.trim()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-purple-500 text-white hover:from-purple-700 hover:to-purple-600 shadow-md hover:shadow-lg'
            }
          `}
        >
          {isGenerating ? (
            <>
              <svg
                className="animate-spin h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Generating...
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Generate Slides
            </>
          )}
        </button>

        {/* Slide Thumbnails Preview */}
        {slides.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-700">
                Generated Slides ({slides.length})
              </h3>
              <button
                onClick={handleAddSlide}
                className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Slide
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {slides.map((slide, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedSlideIndex(index)}
                  className={`
                    relative cursor-pointer rounded-lg border-2 overflow-hidden transition-all
                    ${selectedSlideIndex === index
                      ? 'border-purple-500 shadow-md'
                      : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  {/* Mini slide preview */}
                  <div className="aspect-[16/9] bg-gray-50 p-2">
                    {slide.type === 'title' ? (
                      <div className="h-full flex flex-col items-center justify-center text-center">
                        <div className="w-3/4 h-2 bg-purple-200 rounded mb-1" />
                        <div className="w-1/2 h-1 bg-gray-200 rounded" />
                      </div>
                    ) : slide.type === 'bullets' ? (
                      <div className="h-full">
                        <div className="w-3/4 h-1.5 bg-purple-400 rounded mb-2" />
                        <div className="space-y-1">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center gap-1">
                              <div className="w-1 h-1 bg-amber-400 rounded-full" />
                              <div className="flex-1 h-1 bg-gray-200 rounded" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : slide.type === 'two-column' ? (
                      <div className="h-full">
                        <div className="w-3/4 h-1.5 bg-purple-400 rounded mb-2" />
                        <div className="flex gap-2">
                          <div className="flex-1 space-y-1">
                            {[1, 2].map((i) => (
                              <div key={i} className="flex items-center gap-1">
                                <div className="w-1 h-1 bg-amber-400 rounded-full" />
                                <div className="flex-1 h-0.5 bg-gray-200 rounded" />
                              </div>
                            ))}
                          </div>
                          <div className="flex-1 space-y-1">
                            {[1, 2].map((i) => (
                              <div key={i} className="flex items-center gap-1">
                                <div className="w-1 h-1 bg-green-400 rounded-full" />
                                <div className="flex-1 h-0.5 bg-gray-200 rounded" />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex gap-1">
                        <div className="w-1/2 bg-gray-200 rounded" />
                        <div className="flex-1 space-y-1 pt-2">
                          <div className="w-3/4 h-1 bg-purple-400 rounded" />
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center gap-1">
                              <div className="w-1 h-1 bg-amber-400 rounded-full" />
                              <div className="flex-1 h-0.5 bg-gray-200 rounded" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Slide number badge */}
                  <div className="absolute top-1 left-1 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded">
                    {index + 1}
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveSlide(index);
                    }}
                    className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-opacity"
                    style={{ opacity: selectedSlideIndex === index ? 1 : undefined }}
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>

                  {/* Slide title */}
                  <div className="px-2 py-1 bg-white border-t border-gray-100">
                    <p className="text-xs text-gray-600 truncate">{slide.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preview Toggle */}
        {slides.length > 0 && (
          <div className="mt-4">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1"
            >
              <svg
                className={`w-4 h-4 transition-transform ${showPreview ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
              {showPreview ? 'Hide Preview' : 'Show Full Preview'}
            </button>
          </div>
        )}

        {/* Full Preview */}
        {showPreview && slides.length > 0 && (
          <div className="mt-4 border-t border-gray-200 pt-4">
            <PPTPreview
              slides={slides}
              selectedIndex={selectedSlideIndex}
              onSelectSlide={setSelectedSlideIndex}
              onUpdateSlide={handleUpdateSlide}
            />
          </div>
        )}

        {/* Download Button */}
        {slides.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className={`
                w-full py-3 px-4 rounded-xl font-medium transition-all
                flex items-center justify-center gap-2
                ${isDownloading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-500 to-amber-400 text-white hover:from-amber-600 hover:to-amber-500 shadow-md hover:shadow-lg'
                }
              `}
            >
              {isDownloading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Creating PPT...
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  Download PPT
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

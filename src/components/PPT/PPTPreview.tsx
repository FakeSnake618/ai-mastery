'use client';

import { useState, useCallback, useEffect } from 'react';
import { PPTSlide } from '@/lib/pptGenerator';

interface PPTPreviewProps {
  slides: PPTSlide[];
  selectedIndex: number | null;
  onSelectSlide: (index: number | null) => void;
  onUpdateSlide: (index: number, slide: PPTSlide) => void;
  className?: string;
}

// Theme colors for preview
const PREVIEW_COLORS = {
  primary: '#7c3aed',
  secondary: '#f59e0b',
  accent: '#10b981',
  text: '#1f2937',
  textLight: '#6b7280',
  background: '#ffffff',
};

// Slide type options
const SLIDE_TYPES = [
  { value: 'title', label: 'Title' },
  { value: 'bullets', label: 'Bullet Points' },
  { value: 'two-column', label: 'Two Column' },
  { value: 'image', label: 'Image + Text' },
] as const;

export default function PPTPreview({
  slides,
  selectedIndex,
  onSelectSlide,
  onUpdateSlide,
  className = '',
}: PPTPreviewProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedContent, setEditedContent] = useState<string[]>([]);
  const [editedLeftContent, setEditedLeftContent] = useState<string[]>([]);
  const [editedRightContent, setEditedRightContent] = useState<string[]>([]);

  // Sync current slide with selection
  useEffect(() => {
    if (selectedIndex !== null && selectedIndex !== currentSlide) {
      setCurrentSlide(selectedIndex);
    }
  }, [selectedIndex, currentSlide]);

  // Initialize editing state when slide changes
  useEffect(() => {
    if (slides[currentSlide]) {
      const slide = slides[currentSlide];
      setEditedTitle(slide.title);
      setEditedContent(slide.content || ['']);
      setEditedLeftContent(slide.leftContent || ['']);
      setEditedRightContent(slide.rightContent || ['']);
    }
  }, [currentSlide, slides]);

  // Navigation
  const goToPrevious = useCallback(() => {
    setCurrentSlide((prev) => Math.max(0, prev - 1));
    setIsEditing(false);
  }, []);

  const goToNext = useCallback(() => {
    setCurrentSlide((prev) => Math.min(slides.length - 1, prev + 1));
    setIsEditing(false);
  }, [slides.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index);
    onSelectSlide(index);
    setIsEditing(false);
  }, [onSelectSlide]);

  // Edit handlers
  const handleStartEdit = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    // Reset to original values
    if (slides[currentSlide]) {
      const slide = slides[currentSlide];
      setEditedTitle(slide.title);
      setEditedContent(slide.content || ['']);
      setEditedLeftContent(slide.leftContent || ['']);
      setEditedRightContent(slide.rightContent || ['']);
    }
  }, [currentSlide, slides]);

  const handleSaveEdit = useCallback(() => {
    if (!slides[currentSlide]) return;

    const updatedSlide: PPTSlide = {
      ...slides[currentSlide],
      title: editedTitle,
    };

    if (slides[currentSlide].type === 'bullets') {
      updatedSlide.content = editedContent.filter((c) => c.trim());
    } else if (slides[currentSlide].type === 'two-column') {
      updatedSlide.leftContent = editedLeftContent.filter((c) => c.trim());
      updatedSlide.rightContent = editedRightContent.filter((c) => c.trim());
    } else if (slides[currentSlide].type === 'image') {
      updatedSlide.content = editedContent.filter((c) => c.trim());
    }

    onUpdateSlide(currentSlide, updatedSlide);
    setIsEditing(false);
  }, [currentSlide, slides, editedTitle, editedContent, editedLeftContent, editedRightContent, onUpdateSlide]);

  // Content array handlers
  const addContentItem = useCallback((type: 'content' | 'left' | 'right') => {
    if (type === 'content') {
      setEditedContent([...editedContent, '']);
    } else if (type === 'left') {
      setEditedLeftContent([...editedLeftContent, '']);
    } else {
      setEditedRightContent([...editedRightContent, '']);
    }
  }, [editedContent, editedLeftContent, editedRightContent]);

  const updateContentItem = useCallback((
    type: 'content' | 'left' | 'right',
    index: number,
    value: string
  ) => {
    if (type === 'content') {
      const newContent = [...editedContent];
      newContent[index] = value;
      setEditedContent(newContent);
    } else if (type === 'left') {
      const newContent = [...editedLeftContent];
      newContent[index] = value;
      setEditedLeftContent(newContent);
    } else {
      const newContent = [...editedRightContent];
      newContent[index] = value;
      setEditedRightContent(newContent);
    }
  }, [editedContent, editedLeftContent, editedRightContent]);

  const removeContentItem = useCallback((type: 'content' | 'left' | 'right', index: number) => {
    if (type === 'content') {
      setEditedContent(editedContent.filter((_, i) => i !== index));
    } else if (type === 'left') {
      setEditedLeftContent(editedLeftContent.filter((_, i) => i !== index));
    } else {
      setEditedRightContent(editedRightContent.filter((_, i) => i !== index));
    }
  }, [editedContent, editedLeftContent, editedRightContent]);

  // Render slide preview
  const renderSlidePreview = (slide: PPTSlide, scale: number = 1) => {
    const baseStyle = {
      transform: `scale(${scale})`,
      transformOrigin: 'top left',
    };

    if (slide.type === 'title') {
      return (
        <div
          className="bg-white rounded-lg shadow-sm overflow-hidden"
          style={{ ...baseStyle, width: 640 * scale, height: 360 * scale }}
        >
          <div className="h-full flex flex-col items-center justify-center p-8">
            <div
              className="w-full h-0.5 mb-8"
              style={{ backgroundColor: PREVIEW_COLORS.primary }}
            />
            <h1
              className="text-2xl font-bold text-center mb-4"
              style={{ color: PREVIEW_COLORS.primary }}
            >
              {slide.title}
            </h1>
            {slide.subtitle && (
              <p className="text-sm text-center" style={{ color: PREVIEW_COLORS.textLight }}>
                {slide.subtitle}
              </p>
            )}
            <div
              className="w-16 h-0.5 mt-8"
              style={{ backgroundColor: PREVIEW_COLORS.secondary }}
            />
          </div>
        </div>
      );
    }

    if (slide.type === 'bullets') {
      return (
        <div
          className="bg-white rounded-lg shadow-sm overflow-hidden"
          style={{ ...baseStyle, width: 640 * scale, height: 360 * scale }}
        >
          <div
            className="px-4 py-3"
            style={{ backgroundColor: PREVIEW_COLORS.primary }}
          >
            <h2 className="text-lg font-bold text-white">{slide.title}</h2>
          </div>
          <div className="p-4">
            {slide.content?.map((item, index) => (
              <div key={index} className="flex items-start gap-2 mb-2">
                <div
                  className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                  style={{ backgroundColor: PREVIEW_COLORS.secondary }}
                />
                <span className="text-sm" style={{ color: PREVIEW_COLORS.text }}>
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (slide.type === 'two-column') {
      return (
        <div
          className="bg-white rounded-lg shadow-sm overflow-hidden"
          style={{ ...baseStyle, width: 640 * scale, height: 360 * scale }}
        >
          <div
            className="px-4 py-3"
            style={{ backgroundColor: PREVIEW_COLORS.primary }}
          >
            <h2 className="text-lg font-bold text-white">{slide.title}</h2>
          </div>
          <div className="p-4 flex gap-4">
            <div className="flex-1">
              <div
                className="px-2 py-1 rounded text-xs font-bold text-white mb-2"
                style={{ backgroundColor: PREVIEW_COLORS.secondary }}
              >
                Key Points
              </div>
              {slide.leftContent?.map((item, index) => (
                <div key={index} className="flex items-start gap-1 mb-1">
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0"
                    style={{ backgroundColor: PREVIEW_COLORS.primary }}
                  />
                  <span className="text-xs" style={{ color: PREVIEW_COLORS.text }}>
                    {item}
                  </span>
                </div>
              ))}
            </div>
            <div className="w-px bg-gray-200" />
            <div className="flex-1">
              <div
                className="px-2 py-1 rounded text-xs font-bold text-white mb-2"
                style={{ backgroundColor: PREVIEW_COLORS.accent }}
              >
                Details
              </div>
              {slide.rightContent?.map((item, index) => (
                <div key={index} className="flex items-start gap-1 mb-1">
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0"
                    style={{ backgroundColor: PREVIEW_COLORS.accent }}
                  />
                  <span className="text-xs" style={{ color: PREVIEW_COLORS.text }}>
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (slide.type === 'image') {
      return (
        <div
          className="bg-white rounded-lg shadow-sm overflow-hidden"
          style={{ ...baseStyle, width: 640 * scale, height: 360 * scale }}
        >
          <div
            className="px-4 py-3"
            style={{ backgroundColor: PREVIEW_COLORS.primary }}
          >
            <h2 className="text-lg font-bold text-white">{slide.title}</h2>
          </div>
          <div className="p-4 flex gap-4">
            <div className="w-1/2 bg-gray-100 rounded flex items-center justify-center">
              {slide.image ? (
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="max-w-full max-h-full object-contain rounded"
                />
              ) : (
                <span className="text-xs text-gray-400">Image Placeholder</span>
              )}
            </div>
            <div className="flex-1">
              {slide.content?.map((item, index) => (
                <div key={index} className="flex items-start gap-1 mb-1">
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0"
                    style={{ backgroundColor: PREVIEW_COLORS.secondary }}
                  />
                  <span className="text-xs" style={{ color: PREVIEW_COLORS.text }}>
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  // Render edit form
  const renderEditForm = () => {
    if (!isEditing || !slides[currentSlide]) return null;

    const slide = slides[currentSlide];

    return (
      <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Edit Slide</h4>

        {/* Title input */}
        <div className="mb-3">
          <label className="block text-xs text-gray-600 mb-1">Title</label>
          <input
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        {/* Subtitle input (for title slides) */}
        {slide.type === 'title' && (
          <div className="mb-3">
            <label className="block text-xs text-gray-600 mb-1">Subtitle</label>
            <input
              type="text"
              value={slide.subtitle || ''}
              onChange={(e) => {
                const updatedSlide: PPTSlide = { ...slide, subtitle: e.target.value };
                onUpdateSlide(currentSlide, updatedSlide);
              }}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        )}

        {/* Content inputs for bullets */}
        {slide.type === 'bullets' && (
          <div className="mb-3">
            <label className="block text-xs text-gray-600 mb-1">Bullet Points</label>
            <div className="space-y-2">
              {editedContent.map((item, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateContentItem('content', index, e.target.value)}
                    placeholder={`Point ${index + 1}`}
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <button
                    onClick={() => removeContentItem('content', index)}
                    className="px-2 py-1 text-red-500 hover:bg-red-50 rounded"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
              <button
                onClick={() => addContentItem('content')}
                className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Point
              </button>
            </div>
          </div>
        )}

        {/* Content inputs for two-column */}
        {slide.type === 'two-column' && (
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Left Column</label>
              <div className="space-y-2">
                {editedLeftContent.map((item, index) => (
                  <div key={index} className="flex gap-1">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateContentItem('left', index, e.target.value)}
                      className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-purple-500"
                    />
                    <button
                      onClick={() => removeContentItem('left', index)}
                      className="text-red-500"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => addContentItem('left')}
                  className="text-xs text-purple-600"
                >
                  + Add
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Right Column</label>
              <div className="space-y-2">
                {editedRightContent.map((item, index) => (
                  <div key={index} className="flex gap-1">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateContentItem('right', index, e.target.value)}
                      className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-purple-500"
                    />
                    <button
                      onClick={() => removeContentItem('right', index)}
                      className="text-red-500"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => addContentItem('right')}
                  className="text-xs text-purple-600"
                >
                  + Add
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Image URL input */}
        {slide.type === 'image' && (
          <>
            <div className="mb-3">
              <label className="block text-xs text-gray-600 mb-1">Image URL</label>
              <input
                type="text"
                value={slide.image || ''}
                onChange={(e) => {
                  const updatedSlide: PPTSlide = { ...slide, image: e.target.value };
                  onUpdateSlide(currentSlide, updatedSlide);
                }}
                placeholder="https://example.com/image.jpg"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div className="mb-3">
              <label className="block text-xs text-gray-600 mb-1">Text Content</label>
              <div className="space-y-2">
                {editedContent.map((item, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateContentItem('content', index, e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    />
                    <button
                      onClick={() => removeContentItem('content', index)}
                      className="px-2 py-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => addContentItem('content')}
                  className="text-sm text-purple-600 hover:text-purple-700"
                >
                  + Add Point
                </button>
              </div>
            </div>
          </>
        )}

        {/* Action buttons */}
        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={handleCancelEdit}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveEdit}
            className="px-4 py-2 text-sm bg-purple-600 text-white hover:bg-purple-700 rounded-lg"
          >
            Save Changes
          </button>
        </div>
      </div>
    );
  };

  if (slides.length === 0) {
    return (
      <div className={`text-center py-12 text-gray-500 ${className}`}>
        No slides to preview
      </div>
    );
  }

  const currentSlideData = slides[currentSlide];

  return (
    <div className={`${className}`}>
      {/* Preview Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">
            Slide {currentSlide + 1} of {slides.length}
          </span>
          <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
            {currentSlideData?.type}
          </span>
        </div>
        <button
          onClick={isEditing ? handleCancelEdit : handleStartEdit}
          className={`text-sm flex items-center gap-1 ${
            isEditing ? 'text-gray-600' : 'text-purple-600 hover:text-purple-700'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={isEditing ? 'M6 18L18 6M6 6l12 12' : 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'}
            />
          </svg>
          {isEditing ? 'Cancel Edit' : 'Edit Slide'}
        </button>
      </div>

      {/* Main Preview Area */}
      <div className="bg-gray-100 rounded-xl p-6 flex items-center justify-center min-h-[300px]">
        <div className="w-full max-w-[640px] aspect-video">
          {renderSlidePreview(currentSlideData, 1)}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-center gap-4 mt-4">
        <button
          onClick={goToPrevious}
          disabled={currentSlide === 0}
          className={`p-2 rounded-full ${
            currentSlide === 0
              ? 'text-gray-300 cursor-not-allowed'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Slide dots */}
        <div className="flex items-center gap-1">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentSlide
                  ? 'bg-purple-600 w-4'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>

        <button
          onClick={goToNext}
          disabled={currentSlide === slides.length - 1}
          className={`p-2 rounded-full ${
            currentSlide === slides.length - 1
              ? 'text-gray-300 cursor-not-allowed'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Edit Form */}
      {renderEditForm()}
    </div>
  );
}

'use client';

import { useState } from 'react';

export interface FeedbackOption {
  id: string;
  label: string;
  icon: string;
}

const FEEDBACK_OPTIONS: FeedbackOption[] = [
  { id: 'too_long', label: 'Too long', icon: '⏰' },
  { id: 'too_short', label: 'Too short', icon: '⚡' },
  { id: 'just_right', label: 'Just right', icon: '✨' },
  { id: 'want_more_practice', label: 'Want more practice', icon: '📚' },
];

interface SkillRatingProps {
  onSubmit: (rating: number, feedbackTags: string[], comment?: string) => void;
  onSkip: () => void;
  skillTitle?: string;
}

export default function SkillRating({ onSubmit, onSkip, skillTitle }: SkillRatingProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(t => t !== tagId)
        : [...prev, tagId]
    );
  };

  const handleSubmit = async () => {
    if (rating === 0) return;

    setIsSubmitting(true);
    try {
      onSubmit(rating, selectedTags, comment || undefined);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayRating = hoveredRating || rating;

  return (
    <div className="bg-white rounded-2xl p-6 max-w-md mx-auto shadow-lg">
      {/* Header */}
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-1">
          How was this skill?
        </h3>
        {skillTitle && (
          <p className="text-sm text-gray-500">{skillTitle}</p>
        )}
      </div>

      {/* Star Rating */}
      <div className="flex justify-center gap-2 mb-6">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            className="w-12 h-12 transition-all duration-200 transform hover:scale-110 focus:outline-none"
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <span
              className={`text-4xl transition-all duration-200 ${
                star <= displayRating
                  ? 'opacity-100 filter-none'
                  : 'opacity-30 grayscale'
              }`}
            >
              ⭐
            </span>
          </button>
        ))}
      </div>

      {/* Rating Label */}
      <div className="text-center mb-6 h-6">
        {displayRating > 0 && (
          <span className="text-sm font-medium text-gray-600">
            {displayRating === 1 && 'Needs Improvement'}
            {displayRating === 2 && 'Below Average'}
            {displayRating === 3 && 'Good'}
            {displayRating === 4 && 'Very Good'}
            {displayRating === 5 && 'Excellent!'}
          </span>
        )}
      </div>

      {/* Quick Feedback Options */}
      <div className="mb-6">
        <p className="text-sm text-gray-500 mb-3 text-center">Quick feedback:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {FEEDBACK_OPTIONS.map((option) => (
            <button
              key={option.id}
              onClick={() => handleTagToggle(option.id)}
              className={`px-3 py-2 rounded-full text-sm transition-all ${
                selectedTags.includes(option.id)
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <span className="mr-1">{option.icon}</span>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Comment */}
      <div className="mb-6">
        <label className="text-sm text-gray-500 block mb-2">
          Additional comments (optional):
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Tell us more about your experience..."
          className="w-full p-3 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          rows={3}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onSkip}
          className="flex-1 py-3 px-4 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors text-sm font-medium"
        >
          Skip
        </button>
        <button
          onClick={handleSubmit}
          disabled={rating === 0 || isSubmitting}
          className={`flex-1 py-3 px-4 rounded-xl text-white transition-all text-sm font-medium ${
            rating > 0
              ? 'bg-primary hover:bg-primary-dark shadow-md'
              : 'bg-gray-300 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Rating'}
        </button>
      </div>
    </div>
  );
}

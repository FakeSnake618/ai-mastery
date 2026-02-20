'use client';

import { useState, useEffect, useCallback } from 'react';
import SkillRating from './SkillRating';

interface RatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, feedbackTags: string[], comment?: string) => void;
  skillId: string;
  skillTitle?: string;
  sessionId: string;
}

export default function RatingModal({
  isOpen,
  onClose,
  onSubmit,
  skillId,
  skillTitle,
  sessionId,
}: RatingModalProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  // Handle animation timing
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      // Small delay to trigger entrance animation
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    } else {
      setIsVisible(false);
      // Wait for exit animation before unmounting
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleSubmit = useCallback((rating: number, feedbackTags: string[], comment?: string) => {
    onSubmit(rating, feedbackTags, comment);
    onClose();
  }, [onSubmit, onClose]);

  const handleSkip = useCallback(() => {
    onClose();
  }, [onClose]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleSkip();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, handleSkip]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={handleSkip}
      />

      {/* Modal Content */}
      <div
        className={`relative z-10 w-full max-w-md transition-all duration-300 ${
          isVisible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 translate-y-4'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={handleSkip}
          className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors z-20"
          aria-label="Close"
        >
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Rating Component */}
        <SkillRating
          onSubmit={handleSubmit}
          onSkip={handleSkip}
          skillTitle={skillTitle}
        />
      </div>
    </div>
  );
}

// Hook to manage rating modal state
export function useRatingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingSession, setPendingSession] = useState<{
    skillId: string;
    skillTitle?: string;
    sessionId: string;
  } | null>(null);

  const showRatingModal = useCallback((
    skillId: string,
    sessionId: string,
    skillTitle?: string
  ) => {
    setPendingSession({ skillId, sessionId, skillTitle });
    setIsOpen(true);
  }, []);

  const hideRatingModal = useCallback(() => {
    setIsOpen(false);
    // Delay clearing pending session to allow animation to complete
    setTimeout(() => {
      setPendingSession(null);
    }, 300);
  }, []);

  return {
    isOpen,
    pendingSession,
    showRatingModal,
    hideRatingModal,
  };
}

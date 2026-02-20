'use client';

import { useState } from 'react';
import {
  CoachConfig,
  getCoachColorTheme,
  getCoachStyleBadges,
  getCoachCatchphrase,
} from '@/lib/coachConfig';
import { VOICE_PREVIEW_PHRASES } from '@/lib/coachAnimations';

export interface CoachCardProps {
  coach: CoachConfig;
  size?: 'sm' | 'md' | 'lg';
  showVoicePreview?: boolean;
  onVoicePreview?: (text: string) => void;
  isActive?: boolean;
  className?: string;
}

/**
 * Individual coach display card with avatar, name, style badges, and voice preview
 */
export function CoachCard({
  coach,
  size = 'md',
  showVoicePreview = true,
  onVoicePreview,
  isActive = false,
  className = '',
}: CoachCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);

  const colorTheme = getCoachColorTheme(coach.id);
  const styleBadges = getCoachStyleBadges(coach.id);
  const catchphrase = getCoachCatchphrase(coach.id);

  const sizeClasses = {
    sm: {
      container: 'p-3 gap-3',
      avatar: 'w-10 h-10 text-xl',
      name: 'text-sm font-semibold',
      description: 'text-xs',
      badges: 'text-xs px-2 py-0.5',
    },
    md: {
      container: 'p-4 gap-4',
      avatar: 'w-14 h-14 text-2xl',
      name: 'text-base font-bold',
      description: 'text-sm',
      badges: 'text-xs px-2 py-1',
    },
    lg: {
      container: 'p-6 gap-5',
      avatar: 'w-20 h-20 text-4xl',
      name: 'text-xl font-bold',
      description: 'text-base',
      badges: 'text-sm px-3 py-1',
    },
  };

  const handleVoicePreview = () => {
    if (!onVoicePreview || isPlayingVoice) return;

    const previewText = VOICE_PREVIEW_PHRASES[coach.id] ||
      `你好！我是${coach.name}，很高兴认识你！`;

    setIsPlayingVoice(true);
    onVoicePreview(previewText);

    // Reset after estimated speech duration
    setTimeout(() => {
      setIsPlayingVoice(false);
    }, previewText.length * 100 + 2000);
  };

  return (
    <div
      className={`
        relative bg-white rounded-2xl border-2 transition-all duration-300
        ${isActive ? 'border-primary shadow-lg scale-105' : 'border-card-border'}
        ${isHovered && !isActive ? 'border-primary-light shadow-md' : ''}
        ${sizeClasses[size].container}
        ${className}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Glow effect on active/hover */}
      {(isActive || isHovered) && (
        <div
          className="absolute inset-0 rounded-2xl opacity-20 blur-xl -z-10"
          style={{ backgroundColor: colorTheme.primary }}
        />
      )}

      <div className="flex items-start gap-4">
        {/* Avatar with glow effect */}
        <div className="relative flex-shrink-0">
          <div
            className={`
              ${sizeClasses[size].avatar}
              rounded-full flex items-center justify-center
              bg-gradient-to-br ${colorTheme.gradient}
              shadow-lg transition-transform duration-300
              ${isActive ? 'animate-pulse-glow' : ''}
              ${isHovered ? 'scale-110' : ''}
            `}
          >
            <span>{coach.avatar}</span>
          </div>

          {/* Glow ring */}
          {isActive && (
            <div
              className="absolute inset-0 rounded-full animate-glow-ring"
              style={{
                border: `2px solid ${colorTheme.primary}`,
                boxShadow: `0 0 10px ${colorTheme.primary}`,
              }}
            />
          )}
        </div>

        {/* Coach info */}
        <div className="flex-1 min-w-0">
          <h3 className={`${sizeClasses[size].name} text-foreground truncate`}>
            {coach.name}
          </h3>

          <p className={`${sizeClasses[size].description} text-muted mt-1 line-clamp-2`}>
            {coach.description}
          </p>

          {/* Catchphrase */}
          <p
            className="text-sm mt-2 italic opacity-80"
            style={{ color: colorTheme.primary }}
          >
            &ldquo;{catchphrase}&rdquo;
          </p>

          {/* Style badges */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {styleBadges.map((badge, index) => (
              <span
                key={index}
                className={`
                  ${sizeClasses[size].badges}
                  rounded-full font-medium
                `}
                style={{
                  backgroundColor: `${colorTheme.accent}30`,
                  color: colorTheme.primary,
                }}
              >
                {badge}
              </span>
            ))}
          </div>

          {/* Voice preview button */}
          {showVoicePreview && onVoicePreview && (
            <button
              onClick={handleVoicePreview}
              disabled={isPlayingVoice}
              className={`
                mt-3 flex items-center gap-2 px-3 py-1.5 rounded-lg
                text-sm font-medium transition-all duration-200
                ${isPlayingVoice
                  ? 'bg-primary-light/20 text-primary-light cursor-wait'
                  : 'bg-gray-100 text-muted hover:bg-gray-200'
                }
              `}
            >
              {isPlayingVoice ? (
                <>
                  <svg
                    className="w-4 h-4 animate-pulse"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="8" />
                  </svg>
                  <span>Playing...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                    />
                  </svg>
                  <span>Voice Preview</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Active indicator */}
      {isActive && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-success rounded-full flex items-center justify-center shadow-md">
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
      )}
    </div>
  );
}

export default CoachCard;

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { CoachConfig, getCoachColorTheme, getCoachStyleBadges } from '@/lib/coachConfig';
import { TIMING, EASING, getCoachParticleColors, ParticleConfig, DEFAULT_PARTICLE_CONFIG } from '@/lib/coachAnimations';

export interface CoachIntroProps {
  coach: CoachConfig;
  skillName: string;
  estimatedTime?: string;
  onComplete?: () => void;
  showParticles?: boolean;
  playSound?: boolean;
  className?: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  color: string;
  size: number;
  opacity: number;
}

/**
 * Animated coach introduction with typewriter effect and particle burst
 */
export function CoachIntro({
  coach,
  skillName,
  estimatedTime = '10-15 minutes',
  onComplete,
  showParticles = true,
  playSound = false,
  className = '',
}: CoachIntroProps) {
  const [displayedName, setDisplayedName] = useState('');
  const [showSkillInfo, setShowSkillInfo] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isTyping, setIsTyping] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const particleIdRef = useRef(0);

  const colorTheme = getCoachColorTheme(coach.id);
  const styleBadges = getCoachStyleBadges(coach.id);
  const particleColors = getCoachParticleColors(coach.id);

  // Typewriter effect for coach name
  useEffect(() => {
    const fullName = coach.name;
    let currentIndex = 0;

    const typeInterval = setInterval(() => {
      if (currentIndex < fullName.length) {
        setDisplayedName(fullName.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        setIsTyping(false);
        clearInterval(typeInterval);
      }
    }, TIMING.TYPEWRITER_SPEED);

    return () => clearInterval(typeInterval);
  }, [coach.name]);

  // Show skill info after typewriter completes
  useEffect(() => {
    if (!isTyping) {
      const timer = setTimeout(() => {
        setShowSkillInfo(true);
      }, TIMING.SKILL_REVEAL_DELAY);

      return () => clearTimeout(timer);
    }
  }, [isTyping]);

  // Particle burst effect
  const createParticles = useCallback(() => {
    if (!showParticles || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const config: ParticleConfig = {
      ...DEFAULT_PARTICLE_CONFIG,
      colors: particleColors,
    };

    const newParticles: Particle[] = Array.from({ length: config.count }, (_, i) => ({
      id: particleIdRef.current++,
      x: centerX,
      y: centerY,
      angle: (config.spread / config.count) * i + Math.random() * 20,
      speed: config.speed * (0.5 + Math.random() * 0.5),
      color: config.colors[i % config.colors.length],
      size: config.size * (0.5 + Math.random() * 0.5),
      opacity: 1,
    }));

    setParticles(newParticles);

    // Animate particles
    const startTime = Date.now();
    const animateParticles = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / config.lifetime;

      if (progress < 1) {
        setParticles((prev) =>
          prev.map((p) => {
            const distance = p.speed * (elapsed / 1000);
            const radians = (p.angle * Math.PI) / 180;
            return {
              ...p,
              x: centerX + Math.cos(radians) * distance,
              y: centerY + Math.sin(radians) * distance,
              opacity: 1 - progress,
            };
          })
        );
        requestAnimationFrame(animateParticles);
      } else {
        setParticles([]);
      }
    };

    requestAnimationFrame(animateParticles);
  }, [showParticles, particleColors]);

  // Trigger particle burst on mount
  useEffect(() => {
    const timer = setTimeout(createParticles, 200);
    return () => clearTimeout(timer);
  }, [createParticles]);

  // Play sound effect
  useEffect(() => {
    if (playSound && !isTyping) {
      // Create a simple notification sound
      try {
        const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
        oscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.2);

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
      } catch {
        // Audio not supported
      }
    }
  }, [playSound, isTyping]);

  // Call onComplete after animation
  useEffect(() => {
    if (showSkillInfo && onComplete) {
      const timer = setTimeout(onComplete, TIMING.AUTO_PROCEED_DELAY);
      return () => clearTimeout(timer);
    }
  }, [showSkillInfo, onComplete]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 shadow-xl ${className}`}
      style={{
        border: `2px solid ${colorTheme.accent}`,
      }}
    >
      {/* Particle layer */}
      {particles.length > 0 && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute rounded-full"
              style={{
                left: particle.x,
                top: particle.y,
                width: particle.size,
                height: particle.size,
                backgroundColor: particle.color,
                opacity: particle.opacity,
                transform: 'translate(-50%, -50%)',
              }}
            />
          ))}
        </div>
      )}

      {/* Background gradient */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          background: `linear-gradient(135deg, ${colorTheme.primary} 0%, ${colorTheme.secondary} 100%)`,
        }}
      />

      {/* Content */}
      <div className="relative p-6">
        {/* Coach avatar with glow */}
        <div className="flex justify-center mb-4">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-5xl animate-bounce-in"
            style={{
              background: `linear-gradient(135deg, ${colorTheme.primary} 0%, ${colorTheme.secondary} 100%)`,
              boxShadow: `0 0 30px ${colorTheme.primary}40`,
            }}
          >
            {coach.avatar}
          </div>
        </div>

        {/* Coach name with typewriter effect */}
        <div className="text-center mb-4">
          <h2
            className="text-2xl font-bold mb-1"
            style={{ color: colorTheme.primary, minHeight: '2rem' }}
          >
            {displayedName}
            {isTyping && (
              <span
                className="inline-block w-0.5 h-6 ml-1 animate-blink"
                style={{ backgroundColor: colorTheme.primary }}
              />
            )}
          </h2>
          <p className="text-muted">{coach.coachPersonality?.teaching_style_description || coach.description}</p>
        </div>

        {/* Style badges */}
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          {styleBadges.map((badge, index) => (
            <span
              key={index}
              className="px-3 py-1 rounded-full text-sm font-medium"
              style={{
                backgroundColor: `${colorTheme.accent}30`,
                color: colorTheme.primary,
                animationDelay: `${index * TIMING.STAGGER_DELAY}ms`,
              }}
            >
              {badge}
            </span>
          ))}
        </div>

        {/* Skill info (revealed after typewriter) */}
        {showSkillInfo && (
          <div
            className="animate-fade-in-up bg-white rounded-xl p-4 border shadow-sm"
            style={{ borderColor: colorTheme.accent }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${colorTheme.primary}15` }}
              >
                <svg
                  className="w-5 h-5"
                  style={{ color: colorTheme.primary }}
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
              </div>
              <div>
                <p className="text-xs text-muted">Ready to learn</p>
                <p className="font-semibold text-foreground">{skillName}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-muted">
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
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>{estimatedTime}</span>
              </div>

              <div className="flex items-center gap-2 text-muted">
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
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
                <span>Interactive learning</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Decorative corner */}
      <div
        className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-20"
        style={{ backgroundColor: colorTheme.primary }}
      />
    </div>
  );
}

export default CoachIntro;

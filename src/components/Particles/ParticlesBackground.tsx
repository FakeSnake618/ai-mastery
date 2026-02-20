'use client';

import { useEffect, useState, useMemo } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import { loadPolygonShape } from '@tsparticles/shape-polygon';
import type { ISourceOptions, Container } from '@tsparticles/engine';

interface ParticlesBackgroundProps {
  visualState?: {
    mode: 'idle' | 'speaking' | 'typing' | 'thinking';
    intensity: number;
  };
}

export default function ParticlesBackground({ visualState = { mode: 'idle', intensity: 0 } }: ParticlesBackgroundProps) {
  const [init, setInit] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Detect theme changes
  useEffect(() => {
    const checkTheme = () => {
      const dark = document.documentElement.classList.contains('dark');
      setIsDark(dark);
    };

    // Initial check
    checkTheme();

    // Watch for theme changes using MutationObserver
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          checkTheme();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // Also listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = () => {
      // Only update if using system theme
      const stored = localStorage.getItem('ai-mastery-theme');
      if (!stored || stored === 'system') {
        checkTheme();
      }
    };
    mediaQuery.addEventListener('change', handleMediaChange);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, []);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
      await loadPolygonShape(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const particlesLoaded = async (container?: Container): Promise<void> => {
    // Optional: do something with the particles container
  };

  // Adjust particle settings based on visual state
  const baseCount = visualState.mode === 'speaking' ? 100 :
                    visualState.mode === 'typing' ? 80 : 60;

  const baseSpeed = visualState.mode === 'speaking' ? 1.5 + visualState.intensity :
                    visualState.mode === 'typing' ? 1 + visualState.intensity * 0.5 : 0.5;

  // Dynamic options based on theme and visual state
  const options: ISourceOptions = useMemo(() => {
    return {
      background: {
        color: {
          value: 'transparent',
        },
      },
      fpsLimit: 60,
      interactivity: {
        events: {
          onClick: {
            enable: true,
            mode: 'push',
          },
          onHover: {
            enable: true,
            mode: 'grab',
          },
        },
        modes: {
          push: {
            quantity: 4,
          },
          grab: {
            distance: 150,
            links: {
              opacity: 0.5,
            },
          },
        },
      },
      particles: {
        color: {
          value: isDark
            ? ['#00d4aa', '#8b5cf6', '#06b6d4']  // Cyan, Purple, Teal for dark mode
            : ['#00b4a0', '#7c3aed', '#06b6d4'], // Slightly adjusted for light mode
        },
        links: {
          color: isDark ? '#00d4aa' : '#00b4a0',
          distance: 150,
          enable: true,
          opacity: isDark ? 0.3 : 0.2,
          width: 1,
        },
        move: {
          direction: 'none',
          enable: true,
          outModes: {
            default: 'bounce',
          },
          random: true,
          speed: baseSpeed,
          straight: false,
        },
        number: {
          density: {
            enable: true,
            width: 1920,
            height: 1080,
          },
          value: baseCount,
        },
        opacity: {
          value: isDark ? { min: 0.2, max: 0.6 } : { min: 0.15, max: 0.5 },
          animation: {
            enable: true,
            speed: visualState.mode === 'speaking' ? 1 : 0.5,
            sync: false,
          },
        },
        shape: {
          type: 'polygon',
          options: {
            polygon: {
              sides: 6, // Hexagons for mesh-like appearance
            },
          },
        },
        size: {
          value: { min: 1, max: 4 },
          animation: {
            enable: visualState.mode !== 'idle',
            speed: visualState.intensity * 2,
            sync: false,
          },
        },
      },
      detectRetina: true,
    };
  }, [isDark, baseCount, baseSpeed, visualState]);

  if (init) {
    return (
      <>
        {/* Visible gradient overlay for depth - more pronounced */}
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 30% 30%, rgba(0, 212, 170, 0.15) 0%, transparent 50%), radial-gradient(ellipse at 70% 70%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)'
              : 'radial-gradient(ellipse at 30% 30%, rgba(0, 180, 150, 0.1) 0%, transparent 50%), radial-gradient(ellipse at 70% 70%, rgba(124, 58, 237, 0.08) 0%, transparent 50%)',
            zIndex: 1,
          }}
        />
        <Particles
          id="tsparticles"
          particlesLoaded={particlesLoaded}
          options={options}
          className="fixed inset-0 pointer-events-none"
          style={{ zIndex: 0 }}
        />
      </>
    );
  }

  return null;
}

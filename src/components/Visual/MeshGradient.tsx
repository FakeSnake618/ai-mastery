'use client';

import { useEffect, useRef, useState } from 'react';

interface MeshGradientProps {
  visualState?: {
    mode: 'idle' | 'speaking' | 'typing' | 'thinking';
    intensity: number;
  };
}

export default function MeshGradient({ visualState = { mode: 'idle', intensity: 0 } }: MeshGradientProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const timeRef = useRef(0);
  const isDarkRef = useRef(false);
  const [mounted, setMounted] = useState(false);

  // Set mounted on client
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const checkTheme = () => {
      isDarkRef.current = document.documentElement.classList.contains('dark');
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    checkTheme();
    handleResize();

    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    window.addEventListener('resize', handleResize);

    const animate = () => {
      timeRef.current += 0.005;
      const width = canvas.width;
      const height = canvas.height;

      // Clear
      ctx.clearRect(0, 0, width, height);

      // Animated mesh gradient using multiple moving gradients
      const intensity = visualState.intensity;
      const mode = visualState.mode;

      // Breathing scale based on mode
      let breathScale = 1;
      if (mode === 'speaking') {
        breathScale = 1 + Math.sin(timeRef.current * 4) * 0.15 * intensity;
      } else if (mode === 'typing') {
        breathScale = 1 + Math.sin(timeRef.current * 3) * 0.1 * intensity;
      } else if (mode === 'thinking') {
        breathScale = 1 + Math.sin(timeRef.current * 1) * 0.05;
      } else {
        breathScale = 1 + Math.sin(timeRef.current * 0.5) * 0.02;
      }

      // Primary glow - center
      const centerX = width / 2 + Math.sin(timeRef.current * 0.5) * 50;
      const centerY = height / 2 + Math.cos(timeRef.current * 0.3) * 30;
      const primaryRadius = Math.min(width, height) * 0.4 * breathScale;

      const primaryGradient = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, primaryRadius
      );

      if (isDarkRef.current) {
        primaryGradient.addColorStop(0, 'rgba(0, 212, 170, 0.15)');
        primaryGradient.addColorStop(0.5, 'rgba(0, 212, 170, 0.05)');
        primaryGradient.addColorStop(1, 'rgba(0, 212, 170, 0)');
      } else {
        primaryGradient.addColorStop(0, 'rgba(0, 180, 150, 0.1)');
        primaryGradient.addColorStop(0.5, 'rgba(0, 180, 150, 0.03)');
        primaryGradient.addColorStop(1, 'rgba(0, 180, 150, 0)');
      }

      ctx.fillStyle = primaryGradient;
      ctx.fillRect(0, 0, width, height);

      // Secondary glow - corner
      const cornerX = width * 0.8 + Math.cos(timeRef.current * 0.4) * 30;
      const cornerY = height * 0.2 + Math.sin(timeRef.current * 0.6) * 20;
      const secondaryRadius = Math.min(width, height) * 0.3 * breathScale;

      const secondaryGradient = ctx.createRadialGradient(
        cornerX, cornerY, 0,
        cornerX, cornerY, secondaryRadius
      );

      if (isDarkRef.current) {
        secondaryGradient.addColorStop(0, 'rgba(139, 92, 246, 0.12)');
        secondaryGradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.04)');
        secondaryGradient.addColorStop(1, 'rgba(139, 92, 246, 0)');
      } else {
        secondaryGradient.addColorStop(0, 'rgba(120, 80, 220, 0.08)');
        secondaryGradient.addColorStop(0.5, 'rgba(120, 80, 220, 0.02)');
        secondaryGradient.addColorStop(1, 'rgba(120, 80, 220, 0)');
      }

      ctx.fillStyle = secondaryGradient;
      ctx.fillRect(0, 0, width, height);

      // Tertiary glow - opposite corner
      const tertiaryX = width * 0.2 + Math.sin(timeRef.current * 0.7) * 40;
      const tertiaryY = height * 0.8 + Math.cos(timeRef.current * 0.5) * 30;
      const tertiaryRadius = Math.min(width, height) * 0.25 * breathScale;

      const tertiaryGradient = ctx.createRadialGradient(
        tertiaryX, tertiaryY, 0,
        tertiaryX, tertiaryY, tertiaryRadius
      );

      if (isDarkRef.current) {
        tertiaryGradient.addColorStop(0, 'rgba(6, 182, 212, 0.1)');
        tertiaryGradient.addColorStop(0.5, 'rgba(6, 182, 212, 0.03)');
        tertiaryGradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
      } else {
        tertiaryGradient.addColorStop(0, 'rgba(6, 160, 190, 0.06)');
        tertiaryGradient.addColorStop(0.5, 'rgba(6, 160, 190, 0.02)');
        tertiaryGradient.addColorStop(1, 'rgba(6, 160, 190, 0)');
      }

      ctx.fillStyle = tertiaryGradient;
      ctx.fillRect(0, 0, width, height);

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      cancelAnimationFrame(animationRef.current);
    };
  }, [mounted, visualState]);

  if (!mounted) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-20 pointer-events-none"
    />
  );
}

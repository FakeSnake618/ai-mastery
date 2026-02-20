'use client';

import { useEffect, useRef } from 'react';

interface VoiceWaveVisualizerProps {
  isActive: boolean;
  audioLevel?: number;
}

export default function VoiceWaveVisualizer({ isActive, audioLevel = 0 }: VoiceWaveVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const timeRef = useRef(0);
  const smoothedLevelRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = document.documentElement.classList.contains('dark');

    const animate = () => {
      timeRef.current += 0.05;

      // Smooth audio level
      smoothedLevelRef.current += (audioLevel - smoothedLevelRef.current) * 0.1;

      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      if (!isActive) {
        // Draw idle state - subtle wave
        ctx.beginPath();
        ctx.moveTo(0, centerY);

        for (let x = 0; x < width; x++) {
          const y = centerY + Math.sin(x * 0.02 + timeRef.current) * 2;
          ctx.lineTo(x, y);
        }

        ctx.strokeStyle = isDark ? 'rgba(0, 212, 170, 0.3)' : 'rgba(0, 180, 150, 0.2)';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Draw active state - dynamic waves
        const level = smoothedLevelRef.current;

        // Multiple wave layers
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          ctx.moveTo(0, centerY);

          const amplitude = (10 + level * 30) * (1 - layer * 0.25);
          const frequency = 0.02 + layer * 0.01;
          const phase = timeRef.current * (1 + layer * 0.5);

          for (let x = 0; x < width; x++) {
            const y = centerY +
              Math.sin(x * frequency + phase) * amplitude +
              Math.sin(x * frequency * 2 + phase * 1.5) * amplitude * 0.3;
            ctx.lineTo(x, y);
          }

          const opacity = (0.6 - layer * 0.15) * (0.5 + level * 0.5);
          ctx.strokeStyle = `hsla(${170 + layer * 20}, 70%, ${isDark ? 60 : 50}%, ${opacity})`;
          ctx.lineWidth = 2 - layer * 0.5;
          ctx.stroke();
        }

        // Add glow effect
        ctx.shadowColor = isDark ? 'rgba(0, 212, 170, 0.5)' : 'rgba(0, 180, 150, 0.3)';
        ctx.shadowBlur = 10 + level * 20;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [isActive, audioLevel]);

  return (
    <canvas
      ref={canvasRef}
      width={200}
      height={40}
      className="w-full h-10"
    />
  );
}

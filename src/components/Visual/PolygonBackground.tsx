'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

interface VisualState {
  mode: 'idle' | 'speaking' | 'typing' | 'thinking';
  intensity: number;
}

interface PolygonBackgroundProps {
  visualState?: VisualState;
}

interface Point {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseX: number;
  baseY: number;
}

interface Triangle {
  p1: Point;
  p2: Point;
  p3: Point;
  hue: number;
}

export default function PolygonBackground({ visualState = { mode: 'idle', intensity: 0 } }: PolygonBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const pointsRef = useRef<Point[]>([]);
  const trianglesRef = useRef<Triangle[]>([]);
  const timeRef = useRef(0);
  const isDarkRef = useRef(false);
  const [mounted, setMounted] = useState(false);

  // Only render on client
  useEffect(() => {
    setMounted(true);
  }, []);

  // Check theme
  const checkTheme = useCallback(() => {
    isDarkRef.current = document.documentElement.classList.contains('dark');
  }, []);

  // Initialize points and triangles
  const initializeGrid = useCallback((width: number, height: number) => {
    const spacing = 80;
    const cols = Math.ceil(width / spacing) + 2;
    const rows = Math.ceil(height / spacing) + 2;
    const points: Point[] = [];

    // Create grid points
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = i * spacing + (j % 2 === 0 ? 0 : spacing / 2);
        const y = j * spacing * 0.866; // sqrt(3)/2 for equilateral triangles
        points.push({
          x,
          y,
          vx: 0,
          vy: 0,
          baseX: x,
          baseY: y,
        });
      }
    }

    pointsRef.current = points;

    // Create triangles from points
    const triangles: Triangle[] = [];
    for (let i = 0; i < cols - 1; i++) {
      for (let j = 0; j < rows - 1; j++) {
        const idx = i * rows + j;
        const hue1 = (i * 10 + j * 15) % 60 + 160; // Cyan to purple range
        const hue2 = (i * 10 + j * 15 + 30) % 60 + 160;

        // Upward triangle
        if (idx + rows + 1 < points.length) {
          triangles.push({
            p1: points[idx],
            p2: points[idx + 1],
            p3: points[idx + rows + 1],
            hue: hue1,
          });
        }

        // Downward triangle
        if (idx + rows < points.length && idx + rows + 1 < points.length) {
          triangles.push({
            p1: points[idx + rows],
            p2: points[idx],
            p3: points[idx + rows + 1],
            hue: hue2,
          });
        }
      }
    }

    trianglesRef.current = triangles;
  }, []);

  // Animation loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas with fade effect
    ctx.fillStyle = isDarkRef.current ? 'rgba(10, 10, 15, 0.1)' : 'rgba(250, 249, 247, 0.1)';
    ctx.fillRect(0, 0, width, height);

    timeRef.current += 0.016;

    // Update points based on visual state
    const intensity = visualState.intensity;
    const mode = visualState.mode;

    pointsRef.current.forEach((point, idx) => {
      // Organic movement
      const noiseX = Math.sin(timeRef.current * 0.5 + idx * 0.1) * 5;
      const noiseY = Math.cos(timeRef.current * 0.3 + idx * 0.15) * 5;

      // Breathing effect based on mode
      let breathScale = 1;
      if (mode === 'speaking' || mode === 'typing') {
        breathScale = 1 + Math.sin(timeRef.current * 3) * 0.1 * intensity;
      } else if (mode === 'thinking') {
        breathScale = 1 + Math.sin(timeRef.current * 1.5) * 0.05;
      }

      // Target position
      const targetX = point.baseX + noiseX * breathScale;
      const targetY = point.baseY + noiseY * breathScale;

      // Smooth movement
      point.vx += (targetX - point.x) * 0.05;
      point.vy += (targetY - point.y) * 0.05;
      point.vx *= 0.9;
      point.vy *= 0.9;
      point.x += point.vx;
      point.y += point.vy;
    });

    // Draw triangles
    trianglesRef.current.forEach((triangle) => {
      const { p1, p2, p3, hue } = triangle;

      // Calculate center for depth effect
      const centerX = (p1.x + p2.x + p3.x) / 3;
      const centerY = (p1.y + p2.y + p3.y) / 3;
      const distFromCenter = Math.sqrt(
        Math.pow(centerX - width / 2, 2) + Math.pow(centerY - height / 2, 2)
      );
      const maxDist = Math.sqrt(Math.pow(width / 2, 2) + Math.pow(height / 2, 2));
      const depthFactor = 1 - distFromCenter / maxDist;

      // Dynamic opacity based on state and position
      let baseOpacity = 0.03 + depthFactor * 0.05;
      if (mode === 'speaking') {
        baseOpacity = 0.05 + intensity * 0.1 + depthFactor * 0.08;
      } else if (mode === 'typing') {
        baseOpacity = 0.04 + Math.sin(timeRef.current * 5) * 0.02 * intensity;
      }

      // Draw triangle edges
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();

      // Stroke
      const strokeOpacity = baseOpacity * 2;
      ctx.strokeStyle = `hsla(${hue}, 70%, ${isDarkRef.current ? 60 : 50}%, ${strokeOpacity})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Fill with gradient
      const gradient = ctx.createLinearGradient(p1.x, p1.y, p3.x, p3.y);
      gradient.addColorStop(0, `hsla(${hue}, 80%, ${isDarkRef.current ? 50 : 40}%, ${baseOpacity})`);
      gradient.addColorStop(1, `hsla(${hue + 30}, 80%, ${isDarkRef.current ? 40 : 30}%, ${baseOpacity * 0.5})`);
      ctx.fillStyle = gradient;
      ctx.fill();
    });

    // Draw vertices as subtle dots
    pointsRef.current.forEach((point, idx) => {
      const opacity = 0.1 + (idx % 5 === 0 ? 0.2 : 0);
      ctx.beginPath();
      ctx.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(180, 70%, ${isDarkRef.current ? 70 : 50}%, ${opacity})`;
      ctx.fill();
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [visualState]);

  // Setup and cleanup - only run when mounted
  useEffect(() => {
    if (!mounted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initializeGrid(canvas.width, canvas.height);
    };

    // Initial setup
    checkTheme();
    handleResize();

    // Watch for theme changes
    const observer = new MutationObserver(() => checkTheme());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    window.addEventListener('resize', handleResize);

    // Start animation
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      cancelAnimationFrame(animationRef.current);
    };
  }, [mounted, animate, initializeGrid, checkTheme]);

  if (!mounted) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{ opacity: 0.8 }}
    />
  );
}

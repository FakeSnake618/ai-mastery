'use client';

import { useEffect, useRef } from 'react';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
  hue: number;
}

interface MessageRippleProps {
  trigger: boolean;
  position?: { x: number; y: number };
  onComplete?: () => void;
}

export default function MessageRipple({ trigger, position, onComplete }: MessageRippleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const ripplesRef = useRef<Ripple[]>([]);

  useEffect(() => {
    if (trigger && position) {
      // Create new ripple
      ripplesRef.current.push({
        x: position.x,
        y: position.y,
        radius: 0,
        maxRadius: 200,
        opacity: 0.6,
        hue: Math.random() * 60 + 160, // Cyan to purple
      });
    }
  }, [trigger, position]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ripplesRef.current = ripplesRef.current.filter((ripple) => {
        ripple.radius += 3;
        ripple.opacity -= 0.008;

        if (ripple.opacity <= 0) {
          if (onComplete) onComplete();
          return false;
        }

        // Draw ripple
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${ripple.hue}, 70%, 60%, ${ripple.opacity})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner glow
        const gradient = ctx.createRadialGradient(
          ripple.x, ripple.y, ripple.radius * 0.8,
          ripple.x, ripple.y, ripple.radius
        );
        gradient.addColorStop(0, `hsla(${ripple.hue}, 70%, 60%, 0)`);
        gradient.addColorStop(1, `hsla(${ripple.hue}, 70%, 60%, ${ripple.opacity * 0.3})`);
        ctx.fillStyle = gradient;
        ctx.fill();

        return true;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationRef.current);
    };
  }, [onComplete]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-10"
    />
  );
}

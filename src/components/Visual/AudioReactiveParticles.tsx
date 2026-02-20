'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hue: number;
  life: number;
  maxLife: number;
}

interface AudioReactiveParticlesProps {
  visualState?: {
    mode: 'idle' | 'speaking' | 'typing' | 'thinking';
    intensity: number;
  };
}

export default function AudioReactiveParticles({ visualState = { mode: 'idle', intensity: 0 } }: AudioReactiveParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const timeRef = useRef(0);
  const isDarkRef = useRef(false);
  const lastEmitRef = useRef(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const checkTheme = useCallback(() => {
    isDarkRef.current = document.documentElement.classList.contains('dark');
  }, []);

  // Create a new particle
  const createParticle = useCallback((width: number, height: number, intensity: number): Particle => {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 100 + 50;
    const centerX = width / 2;
    const centerY = height / 2;

    return {
      x: centerX + Math.cos(angle) * distance,
      y: centerY + Math.sin(angle) * distance,
      vx: (Math.random() - 0.5) * 2 * (1 + intensity),
      vy: (Math.random() - 0.5) * 2 * (1 + intensity),
      size: Math.random() * 3 + 1,
      hue: Math.random() * 60 + 160, // Cyan to purple range
      life: 1,
      maxLife: Math.random() * 200 + 100,
    };
  }, []);

  // Emit particles based on state
  const emitParticles = useCallback((width: number, height: number) => {
    const mode = visualState.mode;
    const intensity = visualState.intensity;
    const now = Date.now();

    let emitCount = 0;
    let emitInterval = 100;

    switch (mode) {
      case 'speaking':
        emitCount = Math.floor(intensity * 3) + 1;
        emitInterval = 50;
        break;
      case 'typing':
        emitCount = 1;
        emitInterval = 80;
        break;
      case 'thinking':
        emitCount = 1;
        emitInterval = 150;
        break;
      default:
        emitCount = Math.random() > 0.95 ? 1 : 0;
        emitInterval = 200;
    }

    if (now - lastEmitRef.current > emitInterval) {
      for (let i = 0; i < emitCount; i++) {
        particlesRef.current.push(createParticle(width, height, intensity));
      }
      lastEmitRef.current = now;
    }
  }, [visualState, createParticle]);

  // Animation loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    timeRef.current += 0.016;

    // Clear with fade
    ctx.fillStyle = 'rgba(0, 0, 0, 0)';
    ctx.clearRect(0, 0, width, height);

    // Emit new particles
    emitParticles(width, height);

    // Update and draw particles
    particlesRef.current = particlesRef.current.filter((particle) => {
      // Update life
      particle.life -= 1 / particle.maxLife;
      if (particle.life <= 0) return false;

      // Update position with organic movement
      const noise = Math.sin(timeRef.current * 2 + particle.x * 0.01) * 0.5;
      particle.vx += noise * 0.1;
      particle.vy += Math.cos(timeRef.current + particle.y * 0.01) * 0.05;
      particle.vx *= 0.99;
      particle.vy *= 0.99;
      particle.x += particle.vx;
      particle.y += particle.vy;

      // Wrap around edges
      if (particle.x < 0) particle.x = width;
      if (particle.x > width) particle.x = 0;
      if (particle.y < 0) particle.y = height;
      if (particle.y > height) particle.y = 0;

      // Draw particle
      const alpha = particle.life * 0.6;
      const glowSize = particle.size * 3;

      // Glow effect
      const gradient = ctx.createRadialGradient(
        particle.x, particle.y, 0,
        particle.x, particle.y, glowSize
      );
      gradient.addColorStop(0, `hsla(${particle.hue}, 80%, 70%, ${alpha})`);
      gradient.addColorStop(0.5, `hsla(${particle.hue}, 70%, 50%, ${alpha * 0.3})`);
      gradient.addColorStop(1, `hsla(${particle.hue}, 60%, 40%, 0)`);

      ctx.beginPath();
      ctx.arc(particle.x, particle.y, glowSize, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Core
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${particle.hue}, 90%, 80%, ${alpha})`;
      ctx.fill();

      return true;
    });

    // Draw connections between nearby particles
    const particles = particlesRef.current;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 100) {
          const alpha = (1 - dist / 100) * 0.2 * Math.min(particles[i].life, particles[j].life);
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `hsla(180, 70%, ${isDarkRef.current ? 60 : 50}%, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Limit particle count
    if (particlesRef.current.length > 150) {
      particlesRef.current = particlesRef.current.slice(-100);
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [emitParticles]);

  useEffect(() => {
    if (!mounted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    checkTheme();
    handleResize();

    const observer = new MutationObserver(() => checkTheme());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    window.addEventListener('resize', handleResize);
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      cancelAnimationFrame(animationRef.current);
    };
  }, [mounted, animate, checkTheme]);

  if (!mounted) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-5 pointer-events-none"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}

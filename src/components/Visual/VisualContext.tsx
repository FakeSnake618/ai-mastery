'use client';

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';

export interface VisualState {
  mode: 'idle' | 'speaking' | 'typing' | 'thinking';
  intensity: number;
  particleDensity: number;
  colorPhase: number;
}

interface VisualContextType {
  visualState: VisualState;
  setMode: (mode: VisualState['mode']) => void;
  setIntensity: (intensity: number) => void;
  triggerRipple: (x: number, y: number) => void;
  ripplePosition: { x: number; y: number } | null;
  clearRipple: () => void;
}

const defaultVisualState: VisualState = {
  mode: 'idle',
  intensity: 0,
  particleDensity: 0.5,
  colorPhase: 0,
};

const VisualContext = createContext<VisualContextType | undefined>(undefined);

export function VisualProvider({ children }: { children: ReactNode }) {
  const [visualState, setVisualState] = useState<VisualState>(defaultVisualState);
  const [ripplePosition, setRipplePosition] = useState<{ x: number; y: number } | null>(null);

  const setMode = useCallback((mode: VisualState['mode']) => {
    setVisualState((prev) => ({ ...prev, mode }));
  }, []);

  const setIntensity = useCallback((intensity: number) => {
    setVisualState((prev) => ({ ...prev, intensity: Math.max(0, Math.min(1, intensity)) }));
  }, []);

  const triggerRipple = useCallback((x: number, y: number) => {
    setRipplePosition({ x, y });
  }, []);

  const clearRipple = useCallback(() => {
    setRipplePosition(null);
  }, []);

  // Auto-update based on typing state
  useEffect(() => {
    if (visualState.mode === 'typing') {
      // Gradually increase intensity while typing
      const interval = setInterval(() => {
        setVisualState((prev) => ({
          ...prev,
          intensity: Math.min(1, prev.intensity + 0.1),
        }));
      }, 100);
      return () => clearInterval(interval);
    }
  }, [visualState.mode]);

  return (
    <VisualContext.Provider
      value={{
        visualState,
        setMode,
        setIntensity,
        triggerRipple,
        ripplePosition,
        clearRipple,
      }}
    >
      {children}
    </VisualContext.Provider>
  );
}

export function useVisual() {
  const context = useContext(VisualContext);
  if (!context) {
    throw new Error('useVisual must be used within a VisualProvider');
  }
  return context;
}

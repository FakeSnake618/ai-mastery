'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  ThemeMode,
  getThemePreference,
  setThemePreference,
  getSystemTheme,
  applyTheme,
  getEffectiveTheme,
  watchSystemTheme,
} from '@/lib/theme';

interface UseThemeReturn {
  /** Current theme mode preference (light/dark/system) */
  themeMode: ThemeMode;
  /** Effective theme (resolves 'system' to actual theme) */
  effectiveTheme: 'light' | 'dark';
  /** Set theme mode preference */
  setTheme: (mode: ThemeMode) => void;
  /** Toggle between light and dark (ignores system) */
  toggleTheme: () => void;
  /** System theme preference */
  systemTheme: 'light' | 'dark';
}

/**
 * React hook for theme management
 * Handles theme persistence and system preference changes
 */
export function useTheme(): UseThemeReturn {
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light');

  // Initialize theme on mount
  useEffect(() => {
    const preference = getThemePreference();
    setThemeMode(preference);
    setSystemTheme(getSystemTheme());
    applyTheme(preference);
  }, []);

  // Watch for system theme changes
  useEffect(() => {
    const cleanup = watchSystemTheme((newSystemTheme) => {
      setSystemTheme(newSystemTheme);
      // If using system preference, apply the new theme
      if (themeMode === 'system') {
        applyTheme('system');
      }
    });

    return cleanup;
  }, [themeMode]);

  // Set theme mode
  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeMode(mode);
    setThemePreference(mode);
    applyTheme(mode);
  }, []);

  // Toggle between light and dark
  const toggleTheme = useCallback(() => {
    const effectiveTheme = getEffectiveTheme(themeMode);
    const newMode = effectiveTheme === 'dark' ? 'light' : 'dark';
    setTheme(newMode);
  }, [themeMode, setTheme]);

  const effectiveTheme = getEffectiveTheme(themeMode);

  return {
    themeMode,
    effectiveTheme,
    setTheme,
    toggleTheme,
    systemTheme,
  };
}

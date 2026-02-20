/**
 * Theme Management Utilities
 * Handles light/dark/system theme preferences
 */

export type ThemeMode = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'ai-mastery-theme';

/**
 * Get the stored theme preference from localStorage
 */
export function getThemePreference(): ThemeMode {
  if (typeof window === 'undefined') return 'system';

  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return 'system';
}

/**
 * Save theme preference to localStorage
 */
export function setThemePreference(mode: ThemeMode): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(THEME_STORAGE_KEY, mode);
}

/**
 * Detect system theme preference using media query
 */
export function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Apply theme to the document element
 * Adds or removes the 'dark' class on the html element
 */
export function applyTheme(mode: ThemeMode): void {
  if (typeof window === 'undefined') return;

  const root = document.documentElement;
  const effectiveTheme = mode === 'system' ? getSystemTheme() : mode;

  if (effectiveTheme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  // Update meta theme-color for mobile browsers
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', effectiveTheme === 'dark' ? '#1a1a2e' : '#faf9f7');
  }
}

/**
 * Get the effective theme (resolves 'system' to actual theme)
 */
export function getEffectiveTheme(mode: ThemeMode): 'light' | 'dark' {
  return mode === 'system' ? getSystemTheme() : mode;
}

/**
 * Initialize theme on page load
 * Should be called early to prevent flash
 */
export function initializeTheme(): void {
  const preference = getThemePreference();
  applyTheme(preference);
}

/**
 * Setup system theme change listener
 * Returns cleanup function
 */
export function watchSystemTheme(callback: (theme: 'light' | 'dark') => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const handleChange = (e: MediaQueryListEvent) => {
    callback(e.matches ? 'dark' : 'light');
  };

  mediaQuery.addEventListener('change', handleChange);

  return () => {
    mediaQuery.removeEventListener('change', handleChange);
  };
}

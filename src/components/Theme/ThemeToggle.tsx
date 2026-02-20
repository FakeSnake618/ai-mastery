'use client';

import React from 'react';
import { useTheme } from '@/hooks/useTheme';
import { ThemeMode } from '@/lib/theme';

// Icons for each theme mode
const SunIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className="w-5 h-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
    />
  </svg>
);

const MoonIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className="w-5 h-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"
    />
  </svg>
);

const SystemIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className="w-5 h-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25"
    />
  </svg>
);

interface ThemeToggleProps {
  /** Show expanded mode selector with labels */
  showLabels?: boolean;
  /** Compact mode - just toggle between light/dark */
  compact?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Theme toggle button component
 * Supports three states: light, dark, and system
 */
export default function ThemeToggle({
  showLabels = false,
  compact = false,
  className = '',
}: ThemeToggleProps) {
  const { themeMode, effectiveTheme, setTheme, toggleTheme } = useTheme();

  // Compact mode: simple toggle button
  if (compact) {
    return (
      <button
        onClick={toggleTheme}
        className={`
          w-10 h-10 rounded-full
          flex items-center justify-center
          transition-all duration-300
          ${effectiveTheme === 'dark'
            ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }
          ${className}
        `}
        title={effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-label={`Switch to ${effectiveTheme === 'dark' ? 'light' : 'dark'} mode`}
      >
        <div className="transition-transform duration-300 hover:rotate-12">
          {effectiveTheme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </div>
      </button>
    );
  }

  // Expanded mode with labels
  if (showLabels) {
    const modes: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
      { value: 'light', label: 'Light', icon: <SunIcon /> },
      { value: 'dark', label: 'Dark', icon: <MoonIcon /> },
      { value: 'system', label: 'System', icon: <SystemIcon /> },
    ];

    return (
      <div className={`flex gap-1 p-1 rounded-xl bg-gray-100 dark:bg-gray-800 ${className}`}>
        {modes.map(({ value, label, icon }) => (
          <button
            key={value}
            onClick={() => setTheme(value)}
            className={`
              flex items-center gap-2 px-3 py-2 rounded-lg
              text-sm font-medium
              transition-all duration-200
              ${themeMode === value
                ? 'bg-white dark:bg-gray-700 text-primary shadow-sm'
                : 'text-muted hover:text-foreground'
              }
            `}
            title={`Use ${label.toLowerCase()} theme`}
            aria-pressed={themeMode === value}
          >
            {icon}
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>
    );
  }

  // Default: three-state toggle with icon only
  const modeIcons: Record<ThemeMode, React.ReactNode> = {
    light: <SunIcon />,
    dark: <MoonIcon />,
    system: <SystemIcon />,
  };

  const nextMode: Record<ThemeMode, ThemeMode> = {
    light: 'dark',
    dark: 'system',
    system: 'light',
  };

  const handleClick = () => {
    setTheme(nextMode[themeMode]);
  };

  return (
    <button
      onClick={handleClick}
      className={`
        w-10 h-10 rounded-full
        flex items-center justify-center
        transition-all duration-300
        ${effectiveTheme === 'dark'
          ? 'bg-gray-700 hover:bg-gray-600'
          : 'bg-gray-100 hover:bg-gray-200'
        }
        ${effectiveTheme === 'dark' ? 'text-gray-200' : 'text-gray-600'}
        ${className}
      `}
      title={`Theme: ${themeMode} (click to change)`}
      aria-label={`Current theme: ${themeMode}. Click to switch to ${nextMode[themeMode]}`}
    >
      <div className="transition-transform duration-300 hover:rotate-12">
        {modeIcons[themeMode]}
      </div>
    </button>
  );
}

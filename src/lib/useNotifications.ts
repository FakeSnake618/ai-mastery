'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  NotificationPreferences,
  NotificationMessage,
  isNotificationSupported,
  getPermissionStatus,
  requestPermission as requestNotificationPermission,
  getPreferences,
  savePreferences,
  showNotification,
  sendTestNotification,
  startReminderCheck,
  stopReminderCheck,
  getRandomReminderMessage,
  getPermissionStatusText,
  formatTimeForDisplay,
} from './notifications';

export interface UseNotificationsReturn {
  // State
  isSupported: boolean;
  permissionStatus: NotificationPermission;
  permissionStatusText: string;
  preferences: NotificationPreferences;

  // Actions
  requestPermission: () => Promise<NotificationPermission>;
  enableNotifications: (enabled: boolean) => void;
  setReminderTime: (time: string) => void;
  testNotification: () => boolean;
  showCustomNotification: (message: NotificationMessage) => boolean;
  formatTime: (time: string) => string;
}

/**
 * Custom hook for managing notifications
 */
export function useNotifications(): UseNotificationsReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    enabled: false,
    reminderTime: '09:00',
    lastReminderDate: null,
  });

  // Initialize on mount
  useEffect(() => {
    setIsSupported(isNotificationSupported());
    setPermissionStatus(getPermissionStatus());
    setPreferences(getPreferences());
  }, []);

  // Start/stop reminder check based on preferences
  useEffect(() => {
    if (preferences.enabled && permissionStatus === 'granted') {
      startReminderCheck();
    } else {
      stopReminderCheck();
    }

    return () => {
      stopReminderCheck();
    };
  }, [preferences.enabled, permissionStatus]);

  // Listen for permission changes
  useEffect(() => {
    if (!isSupported) return;

    const checkPermission = () => {
      setPermissionStatus(getPermissionStatus());
    };

    // Check permission periodically (some browsers don't fire events)
    const interval = setInterval(checkPermission, 5000);

    return () => clearInterval(interval);
  }, [isSupported]);

  /**
   * Request notification permission
   */
  const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
    const permission = await requestNotificationPermission();
    setPermissionStatus(permission);
    return permission;
  }, []);

  /**
   * Enable or disable notifications
   */
  const enableNotifications = useCallback((enabled: boolean) => {
    const newPreferences: NotificationPreferences = {
      ...preferences,
      enabled,
    };

    setPreferences(newPreferences);
    savePreferences(newPreferences);

    // If enabling, start reminder check
    if (enabled && permissionStatus === 'granted') {
      startReminderCheck();
    } else if (!enabled) {
      stopReminderCheck();
    }
  }, [preferences, permissionStatus]);

  /**
   * Set the reminder time
   */
  const setReminderTime = useCallback((time: string) => {
    const newPreferences: NotificationPreferences = {
      ...preferences,
      reminderTime: time,
    };

    setPreferences(newPreferences);
    savePreferences(newPreferences);
  }, [preferences]);

  /**
   * Send a test notification
   */
  const testNotification = useCallback((): boolean => {
    if (permissionStatus !== 'granted') {
      return false;
    }

    const notification = sendTestNotification();
    return notification !== null;
  }, [permissionStatus]);

  /**
   * Show a custom notification
   */
  const showCustomNotification = useCallback((message: NotificationMessage): boolean => {
    if (permissionStatus !== 'granted') {
      return false;
    }

    const notification = showNotification(message);
    return notification !== null;
  }, [permissionStatus]);

  /**
   * Format time for display
   */
  const formatTime = useCallback((time: string): string => {
    return formatTimeForDisplay(time);
  }, []);

  return {
    isSupported,
    permissionStatus,
    permissionStatusText: getPermissionStatusText(permissionStatus),
    preferences,
    requestPermission,
    enableNotifications,
    setReminderTime,
    testNotification,
    showCustomNotification,
    formatTime,
  };
}

/**
 * Simplified hook for just showing notifications
 */
export function useShowNotification() {
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');

  useEffect(() => {
    setPermissionStatus(getPermissionStatus());
  }, []);

  const show = useCallback(
    (title: string, body: string, options?: Partial<NotificationMessage>) => {
      if (permissionStatus !== 'granted') {
        return null;
      }

      return showNotification({
        title,
        body,
        tag: options?.tag,
        icon: options?.icon,
        badge: options?.badge,
      });
    },
    [permissionStatus]
  );

  const requestAndShow = useCallback(
    async (title: string, body: string, options?: Partial<NotificationMessage>) => {
      const permission = await requestNotificationPermission();
      setPermissionStatus(permission);

      if (permission !== 'granted') {
        return null;
      }

      return showNotification({
        title,
        body,
        tag: options?.tag,
        icon: options?.icon,
        badge: options?.badge,
      });
    },
    []
  );

  return {
    show,
    requestAndShow,
    permissionStatus,
    isGranted: permissionStatus === 'granted',
  };
}

/**
 * Hook for random learning reminders
 */
export function useLearningReminder() {
  const { showCustomNotification, permissionStatus, preferences } = useNotifications();

  const showRandomReminder = useCallback(() => {
    if (permissionStatus !== 'granted') {
      return false;
    }

    const message = getRandomReminderMessage();
    return showCustomNotification(message);
  }, [permissionStatus, showCustomNotification]);

  const showCustomReminder = useCallback(
    (title: string, body: string) => {
      return showCustomNotification({
        title,
        body,
        tag: 'custom-reminder',
      });
    },
    [showCustomNotification]
  );

  return {
    showRandomReminder,
    showCustomReminder,
    isEnabled: preferences.enabled,
    reminderTime: preferences.reminderTime,
  };
}

export default useNotifications;

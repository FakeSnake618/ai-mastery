// Notification utility for daily learning reminders

export interface NotificationPreferences {
  enabled: boolean;
  reminderTime: string; // Format: "HH:MM"
  lastReminderDate: string | null; // ISO date string
}

export interface NotificationMessage {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
}

const STORAGE_KEY = 'notification_preferences';
const REMINDER_CHECK_INTERVAL = 60000; // Check every minute

// Encouraging messages in Chinese
const REMINDER_MESSAGES: NotificationMessage[] = [
  {
    title: 'AI Mastery 学习提醒',
    body: '时间到啦！今天还没有学习哦，来解锁一个新技能吧！',
    tag: 'daily-reminder',
  },
  {
    title: 'AI Mastery 学习提醒',
    body: '每日AI学习时间！5分钟掌握一个AI技巧。',
    tag: 'daily-reminder',
  },
  {
    title: 'AI Mastery 学习提醒',
    body: '坚持就是胜利！今天的学习任务还在等你呢。',
    tag: 'daily-reminder',
  },
  {
    title: 'AI Mastery 学习提醒',
    body: '每天进步一点点，AI技能稳步提升！来学习吧。',
    tag: 'daily-reminder',
  },
  {
    title: 'AI Mastery 学习提醒',
    body: '你的AI助手已经准备好了，快来开始今天的学习吧！',
    tag: 'daily-reminder',
  },
  {
    title: 'AI Mastery 学习提醒',
    body: '学习是最好的投资！花几分钟提升你的AI技能。',
    tag: 'daily-reminder',
  },
];

/**
 * Check if browser notifications are supported
 */
export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * Get current notification permission status
 */
export function getPermissionStatus(): NotificationPermission {
  if (!isNotificationSupported()) {
    return 'denied';
  }
  return Notification.permission;
}

/**
 * Request notification permission from the user
 */
export async function requestPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) {
    console.warn('Notifications are not supported in this browser');
    return 'denied';
  }

  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return 'denied';
  }
}

/**
 * Get notification preferences from localStorage
 */
export function getPreferences(): NotificationPreferences {
  if (typeof window === 'undefined') {
    return {
      enabled: false,
      reminderTime: '09:00',
      lastReminderDate: null,
    };
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error reading notification preferences:', error);
  }

  return {
    enabled: false,
    reminderTime: '09:00',
    lastReminderDate: null,
  };
}

/**
 * Save notification preferences to localStorage
 */
export function savePreferences(preferences: NotificationPreferences): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error('Error saving notification preferences:', error);
  }
}

/**
 * Show a browser notification
 */
export function showNotification(message: NotificationMessage): Notification | null {
  if (!isNotificationSupported()) {
    console.warn('Notifications are not supported');
    return null;
  }

  if (Notification.permission !== 'granted') {
    console.warn('Notification permission not granted');
    return null;
  }

  try {
    const notification = new Notification(message.title, {
      body: message.body,
      icon: message.icon || '/icon-192x192.png',
      badge: message.badge || '/badge-72x72.png',
      tag: message.tag,
      requireInteraction: false,
      silent: false,
    });

    // Close notification after 10 seconds
    setTimeout(() => {
      notification.close();
    }, 10000);

    // Handle notification click
    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    return notification;
  } catch (error) {
    console.error('Error showing notification:', error);
    return null;
  }
}

/**
 * Get a random reminder message
 */
export function getRandomReminderMessage(): NotificationMessage {
  const randomIndex = Math.floor(Math.random() * REMINDER_MESSAGES.length);
  return REMINDER_MESSAGES[randomIndex];
}

/**
 * Check if it's time to show a reminder
 */
function shouldShowReminder(preferences: NotificationPreferences): boolean {
  if (!preferences.enabled || !preferences.reminderTime) {
    return false;
  }

  const now = new Date();
  const today = now.toISOString().split('T')[0];

  // Already shown reminder today
  if (preferences.lastReminderDate === today) {
    return false;
  }

  // Parse reminder time
  const [hours, minutes] = preferences.reminderTime.split(':').map(Number);
  const reminderTime = new Date();
  reminderTime.setHours(hours, minutes, 0, 0);

  // Check if current time is past the reminder time
  return now >= reminderTime;
}

/**
 * Schedule the next reminder check
 */
let checkInterval: NodeJS.Timeout | null = null;

export function startReminderCheck(): void {
  // Clear existing interval if any
  if (checkInterval) {
    clearInterval(checkInterval);
  }

  // Initial check
  checkAndShowReminder();

  // Set up periodic check
  checkInterval = setInterval(() => {
    checkAndShowReminder();
  }, REMINDER_CHECK_INTERVAL);
}

export function stopReminderCheck(): void {
  if (checkInterval) {
    clearInterval(checkInterval);
    checkInterval = null;
  }
}

/**
 * Check and show reminder if needed
 */
export function checkAndShowReminder(): boolean {
  const preferences = getPreferences();

  if (!shouldShowReminder(preferences)) {
    return false;
  }

  if (Notification.permission !== 'granted') {
    return false;
  }

  // Show notification
  const message = getRandomReminderMessage();
  const notification = showNotification(message);

  if (notification) {
    // Update last reminder date
    const today = new Date().toISOString().split('T')[0];
    savePreferences({
      ...preferences,
      lastReminderDate: today,
    });

    return true;
  }

  return false;
}

/**
 * Schedule a test notification (for testing purposes)
 */
export function sendTestNotification(): Notification | null {
  const message: NotificationMessage = {
    title: 'AI Mastery 测试通知',
    body: '如果你看到这条消息，说明通知功能正常工作！',
    tag: 'test-notification',
  };

  return showNotification(message);
}

/**
 * Calculate milliseconds until the next reminder time
 */
export function getTimeUntilNextReminder(reminderTime: string): number {
  const now = new Date();
  const [hours, minutes] = reminderTime.split(':').map(Number);

  const reminderDate = new Date();
  reminderDate.setHours(hours, minutes, 0, 0);

  // If the time has already passed today, schedule for tomorrow
  if (reminderDate <= now) {
    reminderDate.setDate(reminderDate.getDate() + 1);
  }

  return reminderDate.getTime() - now.getTime();
}

/**
 * Format time for display
 */
export function formatTimeForDisplay(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? '下午' : '上午';
  const displayHours = hours % 12 || 12;
  return `${period} ${displayHours}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Get permission status description in Chinese
 */
export function getPermissionStatusText(status: NotificationPermission): string {
  switch (status) {
    case 'granted':
      return '已开启';
    case 'denied':
      return '已拒绝';
    case 'default':
      return '未设置';
    default:
      return '未知';
  }
}

// Export the reminder messages for external use
export { REMINDER_MESSAGES };

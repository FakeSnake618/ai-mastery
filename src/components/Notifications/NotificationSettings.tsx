'use client';

import { useState, useEffect } from 'react';
import { useNotifications } from '@/lib/useNotifications';

interface NotificationSettingsProps {
  onClose?: () => void;
  embedded?: boolean; // If true, render without modal wrapper
}

export default function NotificationSettings({
  onClose,
  embedded = false,
}: NotificationSettingsProps) {
  const {
    isSupported,
    permissionStatus,
    permissionStatusText,
    preferences,
    requestPermission,
    enableNotifications,
    setReminderTime,
    testNotification,
    formatTime,
  } = useNotifications();

  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'failed' | null>(null);

  // Reset test result after a delay
  useEffect(() => {
    if (testResult) {
      const timer = setTimeout(() => {
        setTestResult(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [testResult]);

  // Handle permission request
  const handleRequestPermission = async () => {
    setIsLoading(true);
    try {
      const permission = await requestPermission();
      if (permission === 'granted') {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
      }
    } catch (error) {
      console.error('Failed to request permission:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle toggle change
  const handleToggle = async (enabled: boolean) => {
    if (enabled && permissionStatus !== 'granted') {
      // Need to request permission first
      const permission = await requestPermission();
      if (permission === 'granted') {
        enableNotifications(true);
      }
    } else {
      enableNotifications(enabled);
    }
  };

  // Handle test notification
  const handleTestNotification = () => {
    const success = testNotification();
    setTestResult(success ? 'success' : 'failed');
  };

  // Handle time change
  const handleTimeChange = (time: string) => {
    setReminderTime(time);
  };

  // Get status color
  const getStatusColor = () => {
    switch (permissionStatus) {
      case 'granted':
        return 'text-green-600 bg-green-100';
      case 'denied':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  // Get status icon
  const getStatusIcon = () => {
    switch (permissionStatus) {
      case 'granted':
        return '(granted)';
      case 'denied':
        return '(denied)';
      default:
        return '(default)';
    }
  };

  // Content component
  const Content = () => (
    <div className="space-y-6">
      {/* Browser Support Warning */}
      {!isSupported && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
          <div className="flex items-start gap-3">
            <span className="text-yellow-500 text-xl">!</span>
            <div>
              <p className="font-medium text-yellow-800">浏览器不支持</p>
              <p className="text-sm text-yellow-600 mt-1">
                您的浏览器不支持通知功能。请尝试使用 Chrome、Firefox 或 Edge 浏览器。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Permission Status */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-xl">
              {permissionStatus === 'granted' ? 'bell' : permissionStatus === 'denied' ? 'bell-off' : 'bell'}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-800">通知权限状态</p>
            <p className="text-sm text-gray-500">当前浏览器的通知权限</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()}`}>
          {permissionStatusText} {getStatusIcon()}
        </div>
      </div>

      {/* Enable/Disable Toggle */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-xl">time</span>
          </div>
          <div>
            <p className="font-medium text-gray-800">每日学习提醒</p>
            <p className="text-sm text-gray-500">在设定时间收到学习提醒通知</p>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={preferences.enabled}
            onChange={(e) => handleToggle(e.target.checked)}
            disabled={!isSupported || permissionStatus === 'denied'}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary peer-disabled:opacity-50 peer-disabled:cursor-not-allowed"></div>
        </label>
      </div>

      {/* Time Picker */}
      {preferences.enabled && (
        <div className="p-4 bg-gray-50 rounded-xl animate-fadeIn">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <span className="text-xl">clock</span>
              </div>
              <div>
                <p className="font-medium text-gray-800">提醒时间</p>
                <p className="text-sm text-gray-500">
                  每天在这个时间收到提醒
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-lg font-medium text-primary">
                {formatTime(preferences.reminderTime)}
              </span>
              <input
                type="time"
                value={preferences.reminderTime}
                onChange={(e) => handleTimeChange(e.target.value)}
                className="px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
              />
            </div>
          </div>

          {/* Quick Time Selection */}
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { time: '08:00', label: '早8点' },
              { time: '09:00', label: '早9点' },
              { time: '12:00', label: '中午' },
              { time: '18:00', label: '晚6点' },
              { time: '20:00', label: '晚8点' },
              { time: '21:00', label: '晚9点' },
            ].map(({ time, label }) => (
              <button
                key={time}
                onClick={() => handleTimeChange(time)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                  preferences.reminderTime === time
                    ? 'bg-primary text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Request Permission Button */}
      {permissionStatus === 'default' && isSupported && (
        <button
          onClick={handleRequestPermission}
          disabled={isLoading}
          className="w-full p-4 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <span className="animate-spin">loading</span>
              <span>请求权限中...</span>
            </>
          ) : (
            <>
              <span>bell</span>
              <span>开启通知权限</span>
            </>
          )}
        </button>
      )}

      {/* Permission Denied Help */}
      {permissionStatus === 'denied' && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="flex items-start gap-3">
            <span className="text-red-500 text-xl">alert-circle</span>
            <div>
              <p className="font-medium text-red-800">通知权限被拒绝</p>
              <p className="text-sm text-red-600 mt-1">
                您已拒绝通知权限。如需开启，请在浏览器设置中允许此网站发送通知。
              </p>
              <p className="text-xs text-red-500 mt-2">
                Chrome: 地址栏左侧图标 &gt; 网站设置 &gt; 通知 &gt; 允许
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Test Notification Button */}
      {permissionStatus === 'granted' && (
        <div className="space-y-3">
          <button
            onClick={handleTestNotification}
            className="w-full p-4 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
          >
            <span>zap</span>
            <span>发送测试通知</span>
          </button>

          {/* Test Result Feedback */}
          {testResult && (
            <div
              className={`p-3 rounded-lg text-center text-sm animate-fadeIn ${
                testResult === 'success'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              {testResult === 'success' ? (
                <span>测试通知发送成功！请查看系统通知。</span>
              ) : (
                <span>发送失败，请检查浏览器设置。</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Success Message */}
      {showSuccess && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-xl animate-fadeIn">
          <div className="flex items-center gap-3">
            <span className="text-green-500 text-xl">check-circle</span>
            <p className="text-green-700">通知权限已开启！</p>
          </div>
        </div>
      )}

      {/* Info Section */}
      <div className="p-4 bg-blue-50 rounded-xl">
        <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
          <span>info</span>
          关于学习提醒
        </h4>
        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
          <li>提醒只在浏览器打开时生效</li>
          <li>每天只会在设定时间提醒一次</li>
          <li>如果已经学习过，当天不会再提醒</li>
          <li>可以随时修改提醒时间或关闭提醒</li>
        </ul>
      </div>
    </div>
  );

  // If embedded, just return the content
  if (embedded) {
    return <Content />;
  }

  // Otherwise, return as a modal
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl text-white">bell</span>
            <h2 className="font-bold text-white text-lg">通知设置</h2>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
            >
              x
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 80px)' }}>
          <Content />
        </div>

        {/* Footer */}
        {onClose && (
          <div className="border-t border-gray-200 px-6 py-4">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors"
            >
              完成
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

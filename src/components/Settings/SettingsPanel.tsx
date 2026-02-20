'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/hooks/useTheme';
import { ThemeMode } from '@/lib/theme';

interface SettingsPanelProps {
  onClose: () => void;
}

export default function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { user, updateProfile, addXP } = useAppStore();
  const { themeMode, setTheme, effectiveTheme } = useTheme();

  // 本地状态
  const [displayName, setDisplayName] = useState(user.display_name);
  const [occupation, setOccupation] = useState(user.profile.occupation || '');
  const [learningStyle, setLearningStyle] = useState(user.profile.learning_style);
  const [communicationStyle, setCommunicationStyle] = useState(user.profile.communication_style);
  const [availableTime, setAvailableTime] = useState(user.profile.available_time);

  // 语音设置
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [preferDoubaoTTS, setPreferDoubaoTTS] = useState(true);

  // 通知设置
  const [dailyReminder, setDailyReminder] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');

  // 加载保存的设置
  useEffect(() => {
    const savedSettings = localStorage.getItem('app_settings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setAutoSpeak(settings.autoSpeak ?? true);
      setPreferDoubaoTTS(settings.preferDoubaoTTS ?? true);
      setDailyReminder(settings.dailyReminder ?? false);
      setReminderTime(settings.reminderTime ?? '09:00');
    }
  }, []);

  // 保存设置
  const handleSave = () => {
    // 保存到用户档案
    updateProfile({
      occupation,
      learning_style: learningStyle,
      communication_style: communicationStyle,
      available_time: availableTime,
    });

    // 保存应用设置到 localStorage
    const settings = {
      autoSpeak,
      preferDoubaoTTS,
      dailyReminder,
      reminderTime,
    };
    localStorage.setItem('app_settings', JSON.stringify(settings));

    // 更新显示名称
    if (displayName !== user.display_name) {
      // 这里可以调用 updateDisplayName 如果有的话
    }

    onClose();
  };

  // 清除所有数据
  const handleClearData = () => {
    if (confirm('确定要清除所有学习数据吗？此操作不可恢复！')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  // 导出学习数据
  const handleExportData = () => {
    const exportData = {
      user: {
        display_name: user.display_name,
        profile: user.profile,
        stats: user.stats,
        achievements: user.achievements,
      },
      savedCards: JSON.parse(localStorage.getItem('takeaway_cards') || '[]'),
      settings: JSON.parse(localStorage.getItem('app_settings') || '{}'),
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-mastery-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Theme options
  const themeOptions: { value: ThemeMode; label: string; icon: string; description: string }[] = [
    { value: 'light', label: '浅色', icon: '☀️', description: '使用浅色主题' },
    { value: 'dark', label: '深色', icon: '🌙', description: '使用深色主题，适合夜间学习' },
    { value: 'system', label: '跟随系统', icon: '💻', description: '自动跟随系统设置' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm modal-overlay">
      <div className="bg-card-bg rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden border border-card-border">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-light px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚙️</span>
            <h2 className="font-bold text-white text-lg">设置</h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ maxHeight: 'calc(90vh - 140px)' }}>
          {/* 外观设置 */}
          <section>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <span>🎨</span> 外观
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-muted mb-3">主题模式</label>
                <div className="grid grid-cols-3 gap-3">
                  {themeOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setTheme(option.value)}
                      className={`p-4 rounded-xl border-2 text-center transition-all ${
                        themeMode === option.value
                          ? 'border-primary bg-primary/10 dark:bg-primary/20'
                          : 'border-card-border hover:border-primary/50 bg-surface'
                      }`}
                    >
                      <span className="text-2xl block mb-2">{option.icon}</span>
                      <span className="text-sm font-medium block text-foreground">{option.label}</span>
                      <span className="text-xs text-muted mt-1 block">{option.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 个人信息 */}
          <section>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <span>👤</span> 个人信息
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-muted mb-1">昵称</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-input-border bg-input-bg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="你的昵称"
                />
              </div>
              <div>
                <label className="block text-sm text-muted mb-1">职业</label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-input-border bg-input-bg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="如：产品经理、学生、程序员"
                />
              </div>
            </div>
          </section>

          {/* 学习偏好 */}
          <section>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <span>📚</span> 学习偏好
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-muted mb-2">学习风格</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'hands_on', label: '动手实践', icon: '🔧' },
                    { value: 'theory_first', label: '理论先行', icon: '📖' },
                    { value: 'example_based', label: '案例学习', icon: '💡' },
                    { value: 'exploratory', label: '探索学习', icon: '🔍' },
                  ].map((style) => (
                    <button
                      key={style.value}
                      onClick={() => setLearningStyle(style.value as any)}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        learningStyle === style.value
                          ? 'border-primary bg-primary/5 dark:bg-primary/10'
                          : 'border-card-border hover:border-primary/50 bg-surface'
                      }`}
                    >
                      <span className="mr-2">{style.icon}</span>
                      <span className="text-sm text-foreground">{style.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-muted mb-2">沟通风格</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'concise', label: '简洁直接', icon: '⚡' },
                    { value: 'detailed', label: '详细解释', icon: '📝' },
                    { value: 'friendly', label: '亲切友好', icon: '😊' },
                    { value: 'professional', label: '专业严谨', icon: '🎯' },
                  ].map((style) => (
                    <button
                      key={style.value}
                      onClick={() => setCommunicationStyle(style.value as any)}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        communicationStyle === style.value
                          ? 'border-primary bg-primary/5 dark:bg-primary/10'
                          : 'border-card-border hover:border-primary/50 bg-surface'
                      }`}
                    >
                      <span className="mr-2">{style.icon}</span>
                      <span className="text-sm text-foreground">{style.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-muted mb-2">每日学习时间</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { value: '5min', label: '5分钟' },
                    { value: '15min', label: '15分钟' },
                    { value: '30min', label: '30分钟' },
                    { value: '1hour', label: '1小时' },
                  ].map((time) => (
                    <button
                      key={time.value}
                      onClick={() => setAvailableTime(time.value as any)}
                      className={`p-2 rounded-xl border-2 text-sm transition-all ${
                        availableTime === time.value
                          ? 'border-primary bg-primary/5 dark:bg-primary/10'
                          : 'border-card-border hover:border-primary/50 bg-surface'
                      }`}
                    >
                      <span className="text-foreground">{time.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 语音设置 */}
          <section>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <span>🔊</span> 语音设置
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-surface rounded-xl border border-card-border">
                <div>
                  <p className="font-medium text-foreground">自动朗读AI回复</p>
                  <p className="text-sm text-muted">AI回复后自动播放语音</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSpeak}
                    onChange={(e) => setAutoSpeak(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-surface rounded-xl border border-card-border">
                <div>
                  <p className="font-medium text-foreground">使用豆包语音合成</p>
                  <p className="text-sm text-muted">更自然的AI语音（需网络）</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferDoubaoTTS}
                    onChange={(e) => setPreferDoubaoTTS(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </section>

          {/* 学习提醒 */}
          <section>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <span>⏰</span> 学习提醒
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-surface rounded-xl border border-card-border">
                <div>
                  <p className="font-medium text-foreground">每日学习提醒</p>
                  <p className="text-sm text-muted">在设定时间提醒你学习</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dailyReminder}
                    onChange={(e) => setDailyReminder(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              {dailyReminder && (
                <div className="flex items-center gap-4 px-4">
                  <label className="text-sm text-muted">提醒时间：</label>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-input-border bg-input-bg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              )}
            </div>
          </section>

          {/* 数据管理 */}
          <section>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <span>💾</span> 数据管理
            </h3>
            <div className="space-y-3">
              <button
                onClick={handleExportData}
                className="w-full p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors flex items-center justify-center gap-2 border border-blue-200 dark:border-blue-800"
              >
                <span>📤</span>
                <span>导出学习数据</span>
              </button>
              <button
                onClick={handleClearData}
                className="w-full p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors flex items-center justify-center gap-2 border border-red-200 dark:border-red-800"
              >
                <span>🗑️</span>
                <span>清除所有数据</span>
              </button>
            </div>
          </section>

          {/* 当前状态 */}
          <section className="bg-surface rounded-xl p-4 border border-card-border">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <span>📊</span> 当前状态
            </h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">{user.stats.xp}</p>
                <p className="text-sm text-muted">经验值</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-warning">{user.stats.streak_days}</p>
                <p className="text-sm text-muted">连续天数</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-success">{user.stats.total_practice_count}</p>
                <p className="text-sm text-muted">练习次数</p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="border-t border-card-border px-6 py-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-card-border text-muted hover:bg-surface-hover transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-dark transition-colors"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  );
}

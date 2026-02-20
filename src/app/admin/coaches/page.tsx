'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import CoachConfigForm from '@/components/Admin/CoachConfigForm';
import {
  CoachConfig,
  loadCoachConfigs,
  saveCoachConfigs,
  resetCoachConfigs,
  exportCoachConfigs,
  importCoachConfigs,
  getDomainDisplayName,
} from '@/lib/coachConfig';

export default function CoachesPage() {
  const [configs, setConfigs] = useState<CoachConfig[]>([]);
  const [editingConfig, setEditingConfig] = useState<CoachConfig | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEnabled, setFilterEnabled] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Load configs on mount
  useEffect(() => {
    const loaded = loadCoachConfigs();
    setConfigs(loaded);
  }, []);

  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle save config
  const handleSaveConfig = useCallback((config: CoachConfig) => {
    const updatedConfigs = configs.map(c => (c.id === config.id ? config : c));
    setConfigs(updatedConfigs);
    saveCoachConfigs(updatedConfigs);
    setShowForm(false);
    setEditingConfig(null);
    showNotification('success', `${config.name} 配置已保存`);
  }, [configs]);

  // Handle reset configs
  const handleResetConfigs = () => {
    if (confirm('确定要重置所有教练配置到默认值吗？此操作不可恢复！')) {
      const defaults = resetCoachConfigs();
      setConfigs(defaults);
      showNotification('success', '所有配置已重置为默认值');
    }
  };

  // Handle export
  const handleExport = () => {
    const json = exportCoachConfigs();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coach-configs-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('success', '配置已导出');
  };

  // Handle import
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          const text = await file.text();
          const imported = importCoachConfigs(text);
          if (imported) {
            setConfigs(imported);
            showNotification('success', '配置已导入');
          } else {
            showNotification('error', '配置文件格式无效');
          }
        } catch (err) {
          showNotification('error', '导入失败，请检查文件格式');
        }
      }
    };
    input.click();
  };

  // Handle test coach
  const handleTestCoach = async (config: CoachConfig) => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: '你好，请介绍一下你自己' }],
          user_id: 'test_user',
          current_teacher_id: config.id,
          test_mode: true,
          system_prompt_override: config.systemPromptTemplate
            .replace('{name}', config.name)
            .replace('{domain}', getDomainDisplayName(config.domain)),
        }),
      });

      if (response.ok) {
        showNotification('success', `${config.name} 测试成功`);
      } else {
        showNotification('error', '测试失败，请检查API配置');
      }
    } catch (err) {
      showNotification('error', '测试失败，请检查网络连接');
    }
  };

  // Toggle coach enabled
  const toggleEnabled = (id: string) => {
    const updatedConfigs = configs.map(c =>
      c.id === id ? { ...c, enabled: !c.enabled } : c
    );
    setConfigs(updatedConfigs);
    saveCoachConfigs(updatedConfigs);
    const config = updatedConfigs.find(c => c.id === id);
    showNotification('success', `${config?.name} 已${config?.enabled ? '启用' : '禁用'}`);
  };

  // Filter configs
  const filteredConfigs = configs.filter(config => {
    const matchesSearch = config.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      config.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterEnabled === 'all' ||
      (filterEnabled === 'enabled' && config.enabled) ||
      (filterEnabled === 'disabled' && !config.enabled);
    return matchesSearch && matchesFilter;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">教练配置</h1>
            <p className="text-gray-500 mt-1">配置AI教练的性格、提示词和语音设置</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleImport}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors text-sm"
            >
              导入
            </button>
            <button
              onClick={handleExport}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors text-sm"
            >
              导出
            </button>
            <button
              onClick={handleResetConfigs}
              className="px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition-colors text-sm"
            >
              重置
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                placeholder="搜索教练名称或描述..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2">
            {[
              { value: 'all', label: '全部' },
              { value: 'enabled', label: '已启用' },
              { value: 'disabled', label: '已禁用' },
            ].map(filter => (
              <button
                key={filter.value}
                onClick={() => setFilterEnabled(filter.value as typeof filterEnabled)}
                className={`px-4 py-2 rounded-xl text-sm transition-colors ${
                  filterEnabled === filter.value
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Coach Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredConfigs.map(config => (
            <div
              key={config.id}
              className={`bg-white rounded-2xl border overflow-hidden transition-all card-hover ${
                config.enabled ? 'border-card-border' : 'border-gray-200 opacity-75'
              }`}
            >
              {/* Card Header */}
              <div className={`px-6 py-4 ${config.enabled ? 'bg-gradient-to-r from-primary/5 to-primary-light/5' : 'bg-gray-50'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                      config.enabled ? 'bg-primary/10' : 'bg-gray-200'
                    }`}>
                      {config.avatar}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{config.name}</h3>
                      <p className="text-xs text-gray-500">{getDomainDisplayName(config.domain)}</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.enabled}
                      onChange={() => toggleEnabled(config.id)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              {/* Card Body */}
              <div className="px-6 py-4">
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{config.description}</p>

                {/* Personality Preview */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">亲切</span>
                    <span className="font-medium text-primary">{config.personality.friendliness}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${config.personality.friendliness}%` }}
                    />
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-gray-100 rounded-lg text-xs text-gray-600">
                    {config.responseStyle === 'concise' && '⚡ 简洁'}
                    {config.responseStyle === 'detailed' && '📝 详细'}
                    {config.responseStyle === 'socratic' && '🤔 苏格拉底'}
                    {config.responseStyle === 'direct' && '🎯 直接'}
                  </span>
                  <span className="px-2 py-1 bg-blue-50 rounded-lg text-xs text-blue-600">
                    🎙️ {config.voice.provider === 'doubao' ? '豆包TTS' : '浏览器'}
                  </span>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-6 py-4 border-t border-gray-100 flex gap-2">
                <button
                  onClick={() => handleTestCoach(config)}
                  className="flex-1 py-2 rounded-xl border border-primary text-primary hover:bg-primary/5 transition-colors text-sm"
                >
                  测试
                </button>
                <button
                  onClick={() => {
                    setEditingConfig(config);
                    setShowForm(true);
                  }}
                  className="flex-1 py-2 rounded-xl bg-primary text-white hover:bg-primary-dark transition-colors text-sm"
                >
                  编辑
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredConfigs.length === 0 && (
          <div className="text-center py-12">
            <span className="text-4xl block mb-4">🔍</span>
            <p className="text-gray-500">没有找到匹配的教练配置</p>
          </div>
        )}

        {/* Configuration Form Modal */}
        {showForm && editingConfig && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <CoachConfigForm
              config={editingConfig}
              onSave={handleSaveConfig}
              onCancel={() => {
                setShowForm(false);
                setEditingConfig(null);
              }}
              onTest={handleTestCoach}
            />
          </div>
        )}

        {/* Notification */}
        {notification && (
          <div
            className={`fixed bottom-6 right-6 px-6 py-3 rounded-xl shadow-lg animate-slide-up ${
              notification.type === 'success'
                ? 'bg-success text-white'
                : 'bg-error text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              <span>{notification.type === 'success' ? '✓' : '✕'}</span>
              <span>{notification.message}</span>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

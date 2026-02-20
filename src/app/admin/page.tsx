'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import Link from 'next/link';

interface MetricsSummary {
  firstSkillCompletionRate: number;
  averageLearningDuration: number;
  xpPerSession: number;
  skillsCompleted: number;
  averageRating: number;
  totalEvents: number;
}

export default function AdminPage() {
  const [metrics, setMetrics] = useState<MetricsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        const response = await fetch('/api/metrics?days=7', {
          headers: {
            'Authorization': 'Bearer admin-secret',
          },
        });

        if (response.ok) {
          const data = await response.json();
          setMetrics({
            firstSkillCompletionRate: data.metrics?.firstSkillCompletionRate?.rate || 0,
            averageLearningDuration: data.metrics?.averageLearningDuration || 0,
            xpPerSession: data.metrics?.xpPerSession || 0,
            skillsCompleted: data.summary?.eventsByType?.['skill_complete'] || 0,
            averageRating: 0, // Calculate from distribution
            totalEvents: data.summary?.totalEvents || 0,
          });
        }
      } catch (error) {
        console.error('Failed to fetch metrics:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchMetrics();
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">管理概览</h1>
          <p className="text-gray-500 mt-1">查看系统状态和快速操作</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-6 border border-card-border card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">教练数量</p>
                <p className="text-3xl font-bold text-primary mt-1">6</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <span className="text-2xl">🎓</span>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">6个学习领域</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-card-border card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">技能总数</p>
                <p className="text-3xl font-bold text-success mt-1">24</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <span className="text-2xl">🌳</span>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">平均每个领域4个技能</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-card-border card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">配置状态</p>
                <p className="text-3xl font-bold text-warning mt-1">OK</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <span className="text-2xl">✅</span>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">所有配置正常</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-card-border card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">语音服务</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">4</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <span className="text-2xl">🎙️</span>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">可用音色数量</p>
          </div>
        </div>

        {/* Metrics Summary Section */}
        <div className="bg-white rounded-xl p-6 border border-card-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Metrics Summary</h2>
            <Link
              href="/admin/metrics"
              className="text-sm text-primary hover:text-primary-dark flex items-center gap-1"
            >
              View Full Dashboard
              <span>&rarr;</span>
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            </div>
          ) : metrics ? (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-primary">
                  {metrics.firstSkillCompletionRate.toFixed(0)}%
                </p>
                <p className="text-xs text-gray-500 mt-1">Completion Rate</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-blue-600">
                  {metrics.averageLearningDuration.toFixed(0)}min
                </p>
                <p className="text-xs text-gray-500 mt-1">Avg Duration</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-yellow-600">
                  {metrics.xpPerSession.toFixed(0)}
                </p>
                <p className="text-xs text-gray-500 mt-1">XP/Session</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-green-600">
                  {metrics.skillsCompleted}
                </p>
                <p className="text-xs text-gray-500 mt-1">Skills (7d)</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-gray-700">
                  {metrics.totalEvents}
                </p>
                <p className="text-xs text-gray-500 mt-1">Total Events</p>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No metrics data available yet
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 border border-card-border">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">快速操作</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <a
              href="/admin/coaches"
              className="p-4 rounded-xl bg-primary/5 hover:bg-primary/10 transition-colors text-center"
            >
              <span className="text-2xl block mb-2">🎓</span>
              <span className="text-sm font-medium text-gray-700">配置教练</span>
            </a>
            <a
              href="/admin/skills"
              className="p-4 rounded-xl bg-success/5 hover:bg-success/10 transition-colors text-center"
            >
              <span className="text-2xl block mb-2">🌳</span>
              <span className="text-sm font-medium text-gray-700">管理技能</span>
            </a>
            <a
              href="/admin/users"
              className="p-4 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors text-center"
            >
              <span className="text-2xl block mb-2">👥</span>
              <span className="text-sm font-medium text-gray-700">用户管理</span>
            </a>
            <a
              href="/admin/metrics"
              className="p-4 rounded-xl bg-purple-50 hover:bg-purple-100 transition-colors text-center"
            >
              <span className="text-2xl block mb-2">📊</span>
              <span className="text-sm font-medium text-gray-700">Metrics Dashboard</span>
            </a>
            <a
              href="/admin/settings"
              className="p-4 rounded-xl bg-warning/5 hover:bg-warning/10 transition-colors text-center"
            >
              <span className="text-2xl block mb-2">⚙️</span>
              <span className="text-sm font-medium text-gray-700">系统设置</span>
            </a>
          </div>
        </div>

        {/* Coach Overview */}
        <div className="bg-white rounded-xl p-6 border border-card-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">教练概览</h2>
            <a
              href="/admin/coaches"
              className="text-sm text-primary hover:text-primary-dark"
            >
              查看全部 &rarr;
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: '小P', domain: '提示词基础', icon: '🎯', color: 'primary' },
              { name: '小文', domain: '职场写作', icon: '📝', color: 'success' },
              { name: '小智', domain: '学习辅导', icon: '📚', color: 'blue-600' },
              { name: '小数', domain: '数据分析', icon: '📊', color: 'warning' },
              { name: '小幻', domain: 'PPT制作', icon: '📽️', color: 'pink-500' },
              { name: '小动', domain: '自动化', icon: '⚙️', color: 'gray-600' },
            ].map((coach, index) => (
              <div
                key={index}
                className="p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors text-center"
              >
                <span className="text-3xl block mb-2">{coach.icon}</span>
                <p className="font-medium text-sm text-gray-800">{coach.name}</p>
                <p className="text-xs text-gray-500">{coach.domain}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl p-6 border border-card-border">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">最近活动</h2>
          <div className="space-y-3">
            {[
              { action: '更新了教练配置', target: '提示词教练·小P', time: '2分钟前', icon: '📝' },
              { action: '导出了配置文件', target: 'coach-config.json', time: '1小时前', icon: '📤' },
              { action: '重置了教练配置', target: '学习教练·小智', time: '3小时前', icon: '🔄' },
              { action: '测试了语音合成', target: '豆包TTS', time: '昨天', icon: '🔊' },
            ].map((activity, index) => (
              <div
                key={index}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <span>{activity.icon}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800">{activity.action}</p>
                  <p className="text-xs text-gray-500">{activity.target}</p>
                </div>
                <span className="text-xs text-gray-400">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

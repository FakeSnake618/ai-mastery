'use client';

import { DOMAIN_COLORS } from '@/lib/skillTreeLayout';

export function SkillTreeLegend() {
  const statusItems = [
    { icon: '🔒', label: 'Locked', color: 'bg-gray-300', description: 'Complete prerequisites first' },
    { icon: '🔓', label: 'Available', color: 'bg-purple-400', description: 'Ready to start' },
    { icon: '🔄', label: 'In Progress', color: 'bg-amber-400', description: 'Currently learning' },
    { icon: '✅', label: 'Mastered', color: 'bg-emerald-400', description: 'Completed and glowing' },
  ];

  const domains = [
    { id: 'prompting_basics', name: 'Prompting Basics', emoji: '💬' },
    { id: 'work_writing', name: 'Work Writing', emoji: '✍️' },
    { id: 'learning', name: 'Learning', emoji: '📚' },
    { id: 'data_analysis', name: 'Data Analysis', emoji: '📊' },
    { id: 'ppt_making', name: 'PPT Making', emoji: '📽️' },
    { id: 'automation', name: 'Automation', emoji: '🤖' },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 space-y-4 text-sm">
      {/* Status Legend */}
      <div>
        <h4 className="font-semibold text-gray-700 mb-2">Status</h4>
        <div className="space-y-1">
          {statusItems.map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <div className={`w-4 h-4 rounded ${item.color} flex items-center justify-center text-[10px]`}>
                {item.icon}
              </div>
              <span className="font-medium">{item.label}</span>
              <span className="text-gray-400 text-xs">{item.description}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Domain Legend */}
      <div>
        <h4 className="font-semibold text-gray-700 mb-2">Domains</h4>
        <div className="grid grid-cols-2 gap-1">
          {domains.map(domain => {
            const colors = DOMAIN_COLORS[domain.id];
            return (
              <div key={domain.id} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: colors.primary }}
                />
                <span className="text-xs">{domain.emoji}</span>
                <span className="text-xs text-gray-600">{domain.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dependency Lines */}
      <div>
        <h4 className="font-semibold text-gray-700 mb-2">Dependencies</h4>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-gray-400" />
            <span className="text-xs text-gray-500">Normal connection</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-purple-500 animate-pulse" />
            <span className="text-xs text-gray-500">Learning path (animated)</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="text-xs text-gray-400 border-t pt-2">
        <p>Scroll to zoom | Drag to pan</p>
        <p>Click a skill to start learning</p>
      </div>
    </div>
  );
}

'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { SkillNodeData } from '@/lib/skillTreeLayout';
import { SKILL_PREREQUISITES } from '@/lib/store';
import { getSkillName } from '../../../content/skillMetadata';

// Status configuration
const STATUS_CONFIG = {
  locked: {
    bgClass: 'bg-gray-100',
    borderClass: 'border-gray-300',
    textClass: 'text-gray-500',
    icon: '🔒',
    glow: false,
    filter: 'grayscale(0.8) opacity-60',
  },
  available: {
    bgClass: 'bg-purple-50',
    borderClass: 'border-purple-300',
    textClass: 'text-purple-700',
    icon: '🔓',
    glow: false,
    filter: '',
  },
  in_progress: {
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-400',
    textClass: 'text-amber-700',
    icon: '🔄',
    glow: false,
    filter: '',
  },
  mastered: {
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-400',
    textClass: 'text-emerald-700',
    icon: '✅',
    glow: true,
    filter: '',
  },
};

function SkillNodeComponent({ data, selected }: NodeProps<SkillNodeData>) {
  const config = STATUS_CONFIG[data.status];

  // Get prerequisite info for tooltip
  const prerequisites = data.prerequisites;
  const prereqNames = prerequisites.map(id => getSkillName(id));

  return (
    <div
      className={`
        relative group
        ${config.bgClass}
        ${config.filter}
        rounded-xl
        border-2
        ${config.borderClass}
        ${selected ? 'ring-2 ring-purple-500 ring-offset-2' : ''}
        transition-all
        duration-300
        hover:scale-105
        hover:shadow-lg
        cursor-pointer
        min-w-[130px]
        ${config.glow ? 'animate-skill-glow' : ''}
      `}
      title={prerequisites.length > 0 ? `Prerequisites: ${prereqNames.join(', ')}` : ''}
    >
      {/* Input handle for edges */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />

      {/* Output handle for edges */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />

      {/* Glow effect for mastered skills */}
      {config.glow && (
        <div className="absolute inset-0 rounded-xl bg-emerald-400/20 animate-pulse" />
      )}

      {/* Content */}
      <div className="relative p-3 flex flex-col items-center gap-1">
        {/* Emoji icon */}
        <span className="text-xl">{data.emoji}</span>

        {/* Status icon */}
        <span className="absolute top-1 right-1 text-xs">{config.icon}</span>

        {/* Skill name */}
        <span className={`text-xs font-medium text-center line-clamp-2 ${config.textClass}`}>
          {data.title}
        </span>

        {/* Level indicator */}
        <div className="flex gap-0.5 mt-1">
          {[1, 2, 3].map(level => (
            <div
              key={level}
              className={`w-2 h-2 rounded-full ${
                level <= data.level
                  ? data.status === 'mastered'
                    ? 'bg-emerald-400'
                    : data.status === 'in_progress'
                    ? 'bg-amber-400'
                    : 'bg-purple-400'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Hover tooltip */}
      <div className="
        absolute
        bottom-full
        left-1/2
        -translate-x-1/2
        mb-2
        w-48
        p-2
        bg-gray-900
        text-white
        text-xs
        rounded-lg
        opacity-0
        group-hover:opacity-100
        pointer-events-none
        transition-opacity
        z-50
        shadow-xl
      ">
        <div className="font-semibold mb-1">{data.title}</div>
        <div className="text-gray-300 text-[10px] mb-2">{data.description}</div>
        {prerequisites.length > 0 && (
          <div className="text-gray-400 text-[10px] border-t border-gray-700 pt-1">
            Requires: {prereqNames.join(', ')}
          </div>
        )}
        <div className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45" />
      </div>

      {/* Unlock animation overlay */}
      {data.status === 'available' && (
        <div className="absolute inset-0 rounded-xl border-2 border-purple-400 animate-pulse" />
      )}
    </div>
  );
}

export const SkillNode = memo(SkillNodeComponent);

'use client';

import { memo, useState } from 'react';
import { NodeProps } from 'reactflow';
import { DOMAIN_COLORS } from '@/lib/skillTreeLayout';

export interface DomainClusterData {
  id: string;
  name: string;
  emoji: string;
  color: string;
  nodeIds: string[];
  collapsed?: boolean;
  onToggleCollapse?: (id: string) => void;
}

function DomainClusterComponent({ data }: NodeProps<DomainClusterData>) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const colors = DOMAIN_COLORS[data.id];

  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
    data.onToggleCollapse?.(data.id);
  };

  return (
    <div
      className="
        relative
        rounded-2xl
        border-2
        border-dashed
        p-4
        min-w-[350px]
        min-h-[500px]
        transition-all
        duration-300
      "
      style={{
        borderColor: colors.primary,
        backgroundColor: `${colors.primary}08`,
      }}
    >
      {/* Domain header */}
      <div
        className="
          absolute
          -top-4
          left-4
          px-3
          py-1
          rounded-full
          flex
          items-center
          gap-2
          text-sm
          font-semibold
          shadow-md
          cursor-pointer
          hover:scale-105
          transition-transform
        "
        style={{
          backgroundColor: colors.primary,
          color: 'white',
        }}
        onClick={handleToggle}
      >
        <span>{data.emoji}</span>
        <span>{data.name}</span>
        <span className="text-xs opacity-80">
          {isCollapsed ? '▶' : '▼'}
        </span>
      </div>

      {/* Decorative elements */}
      <div
        className="absolute top-0 right-0 w-20 h-20 rounded-full blur-2xl opacity-20"
        style={{ backgroundColor: colors.primary }}
      />
      <div
        className="absolute bottom-0 left-0 w-16 h-16 rounded-full blur-2xl opacity-15"
        style={{ backgroundColor: colors.primary }}
      />
    </div>
  );
}

export const DomainCluster = memo(DomainClusterComponent);

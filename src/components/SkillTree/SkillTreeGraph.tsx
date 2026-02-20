'use client';

import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  NodeTypes,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { SkillNode } from './SkillNode';
import { SkillTreeLegend } from './SkillTreeLegend';
import { SkillPreviewPopup } from './SkillPreviewPopup';
import {
  calculateNodePositions,
  updateNodesWithStatus,
  highlightPathToSkill,
  getSkillViewportCenter,
  SkillNodeData,
} from '@/lib/skillTreeLayout';
import { useAppStore, SKILL_PREREQUISITES, canUnlockSkill } from '@/lib/store';
import { getSkillName, DOMAIN_INFO } from '../../../content/skillMetadata';

// Custom node types
const nodeTypes: NodeTypes = {
  skillNode: SkillNode,
};

interface SkillTreeGraphProps {
  onSelectSkill: (skillId: string) => void;
}

function SkillTreeGraphInner({ onSelectSkill }: SkillTreeGraphProps) {
  const { user, currentSkillId } = useAppStore();
  const reactFlowInstance = useReactFlow();

  // Calculate initial layout
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => calculateNodePositions(),
    []
  );

  // State for nodes and edges
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Selected skill for preview popup
  const [selectedSkill, setSelectedSkill] = useState<SkillNodeData | null>(null);
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });

  // Animation state for skill unlock
  const [unlockingSkillId, setUnlockingSkillId] = useState<string | null>(null);

  // Update nodes with current progress status
  useEffect(() => {
    const updatedNodes = updateNodesWithStatus(
      nodes as Node<SkillNodeData>[],
      user.progress
    );
    setNodes(updatedNodes);
  }, [user.progress, setNodes]);

  // Highlight path when skill is selected
  useEffect(() => {
    if (currentSkillId) {
      const highlightedEdges = highlightPathToSkill(
        edges,
        currentSkillId,
        nodes as Node<SkillNodeData>[]
      );
      setEdges(highlightedEdges);

      // Zoom to selected skill
      const viewport = getSkillViewportCenter(currentSkillId, nodes as Node<SkillNodeData>[]);
      reactFlowInstance.setCenter(viewport.x, viewport.y, { zoom: viewport.zoom, duration: 800 });
    }
  }, [currentSkillId, nodes, edges, setEdges, reactFlowInstance]);

  // Handle node click
  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node<SkillNodeData>) => {
      event.stopPropagation();

      // Calculate popup position
      const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
      setPopupPosition({ x: bounds.right + 10, y: bounds.top });
      setSelectedSkill(node.data);
    },
    []
  );

  // Handle starting a skill
  const handleStartSkill = useCallback(
    (skillId: string) => {
      // Trigger unlock animation
      setUnlockingSkillId(skillId);

      // Clear animation after delay
      setTimeout(() => {
        setUnlockingSkillId(null);
      }, 500);

      // Close popup
      setSelectedSkill(null);

      // Call parent handler
      onSelectSkill(skillId);
    },
    [onSelectSkill]
  );

  // Handle pane click to close popup
  const onPaneClick = useCallback(() => {
    setSelectedSkill(null);
  }, []);

  // Minimap node color
  const minimapNodeColor = useCallback((node: Node<SkillNodeData>) => {
    switch (node.data?.status) {
      case 'mastered':
        return '#10b981';
      case 'in_progress':
        return '#f59e0b';
      case 'available':
        return '#a855f7';
      default:
        return '#9ca3af';
    }
  }, []);

  return (
    <div className="w-full h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={2}
        defaultEdgeOptions={{
          type: 'smoothstep',
          style: { stroke: '#94a3b8', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#e5e7eb" gap={20} size={1} />

        <Controls
          className="bg-white rounded-lg shadow-lg border border-gray-200"
          showZoom={true}
          showFitView={true}
          showInteractive={false}
        />

        <MiniMap
          nodeColor={minimapNodeColor}
          className="bg-white rounded-lg shadow-lg border border-gray-200"
          maskColor="rgba(0, 0, 0, 0.1)"
          pannable
          zoomable
        />
      </ReactFlow>

      {/* Legend */}
      <div className="absolute bottom-4 left-4">
        <SkillTreeLegend />
      </div>

      {/* Skill Preview Popup */}
      {selectedSkill && (
        <div
          className="fixed z-50"
          style={{
            left: popupPosition.x,
            top: popupPosition.y,
          }}
        >
          <SkillPreviewPopup
            skill={selectedSkill}
            progress={user.progress}
            onStart={() => handleStartSkill(selectedSkill.skillId)}
            onClose={() => setSelectedSkill(null)}
          />
        </div>
      )}

      {/* Unlock animation overlay */}
      {unlockingSkillId && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="animate-skill-unlock-popup">
            <div className="bg-purple-500 text-white px-6 py-3 rounded-xl shadow-2xl text-lg font-bold">
              Skill Unlocked!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SkillTreeGraph(props: SkillTreeGraphProps) {
  return (
    <ReactFlowProvider>
      <SkillTreeGraphInner {...props} />
    </ReactFlowProvider>
  );
}

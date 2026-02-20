// Skill Tree Layout - Calculates node positions for the skill tree graph visualization

import { SKILL_PREREQUISITES } from './store';
import { SKILLS, SKILL_MAP, DOMAIN_INFO } from '../../content/skillMetadata';
import { Node, Edge } from 'reactflow';

export interface SkillNodeData {
  skillId: string;
  title: string;
  description: string;
  emoji: string;
  domain: string;
  level: number;
  status: 'locked' | 'in_progress' | 'mastered' | 'available';
  canUnlock: boolean;
  prerequisites: string[];
}

export interface DomainCluster {
  id: string;
  name: string;
  emoji: string;
  color: string;
  nodeIds: string[];
  position: { x: number; y: number };
}

// Domain ordering for layout
const DOMAIN_ORDER = [
  'prompting_basics',
  'work_writing',
  'learning',
  'data_analysis',
  'ppt_making',
  'automation',
];

// Domain colors matching the design
export const DOMAIN_COLORS: Record<string, { primary: string; light: string; gradient: string }> = {
  prompting_basics: { primary: '#3b82f6', light: '#93c5fd', gradient: 'from-blue-500 to-blue-600' },
  work_writing: { primary: '#22c55e', light: '#86efac', gradient: 'from-green-500 to-green-600' },
  learning: { primary: '#a855f7', light: '#d8b4fe', gradient: 'from-purple-500 to-purple-600' },
  data_analysis: { primary: '#f97316', light: '#fdba74', gradient: 'from-orange-500 to-orange-600' },
  ppt_making: { primary: '#ec4899', light: '#f9a8d4', gradient: 'from-pink-500 to-pink-600' },
  automation: { primary: '#06b6d4', light: '#67e8f9', gradient: 'from-cyan-500 to-cyan-600' },
};

// Layout configuration
const LAYOUT_CONFIG = {
  // Node dimensions
  nodeWidth: 140,
  nodeHeight: 60,

  // Horizontal spacing between domains
  domainSpacingX: 400,

  // Vertical spacing between skill levels
  levelSpacingY: 100,

  // Horizontal spacing between skills in same level
  skillSpacingX: 160,

  // Starting position
  startX: 100,
  startY: 150,

  // Domain header offset
  domainHeaderOffset: 120,
};

// Calculate the level of a skill based on prerequisites (depth from root)
function calculateSkillLevel(skillId: string, memo: Map<string, number> = new Map()): number {
  if (memo.has(skillId)) {
    return memo.get(skillId)!;
  }

  const prerequisites = SKILL_PREREQUISITES[skillId] || [];

  if (prerequisites.length === 0) {
    memo.set(skillId, 0);
    return 0;
  }

  const maxPrereqLevel = Math.max(
    ...prerequisites.map(prereq => calculateSkillLevel(prereq, memo))
  );

  const level = maxPrereqLevel + 1;
  memo.set(skillId, level);
  return level;
}

// Get all skills grouped by domain and level
function getSkillsByDomainAndLevel(): Record<string, Map<number, typeof SKILLS>> {
  const result: Record<string, Map<number, typeof SKILLS>> = {};
  const levelMemo = new Map<string, number>();

  for (const domain of DOMAIN_ORDER) {
    const domainSkills = SKILLS.filter(s => s.domain === domain);
    const levelMap = new Map<number, typeof SKILLS>();

    for (const skill of domainSkills) {
      const level = calculateSkillLevel(skill.id, levelMemo);
      if (!levelMap.has(level)) {
        levelMap.set(level, []);
      }
      levelMap.get(level)!.push(skill);
    }

    result[domain] = levelMap;
  }

  return result;
}

// Calculate node positions for all skills
export function calculateNodePositions(): {
  nodes: Node<SkillNodeData>[];
  edges: Edge[];
  clusters: DomainCluster[];
} {
  const nodes: Node<SkillNodeData>[] = [];
  const edges: Edge[] = [];
  const clusters: DomainCluster[] = [];

  const skillsByDomain = getSkillsByDomainAndLevel();
  let currentX = LAYOUT_CONFIG.startX;

  for (const domainId of DOMAIN_ORDER) {
    const domainInfo = DOMAIN_INFO[domainId];
    const domainLevelMap = skillsByDomain[domainId];
    const colors = DOMAIN_COLORS[domainId];

    // Track domain bounds for cluster
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const domainNodeIds: string[] = [];

    // Create nodes for each skill in this domain
    const domainNodes: Node<SkillNodeData>[] = [];

    for (const [level, skills] of domainLevelMap) {
      const levelWidth = skills.length * LAYOUT_CONFIG.skillSpacingX;
      const startXForLevel = currentX + (LAYOUT_CONFIG.domainSpacingX - levelWidth) / 2;

      skills.forEach((skill, index) => {
        const x = startXForLevel + index * LAYOUT_CONFIG.skillSpacingX;
        const y = LAYOUT_CONFIG.startY + level * LAYOUT_CONFIG.levelSpacingY;

        // Update bounds
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x + LAYOUT_CONFIG.nodeWidth);
        maxY = Math.max(maxY, y + LAYOUT_CONFIG.nodeHeight);

        const node: Node<SkillNodeData> = {
          id: skill.id,
          type: 'skillNode',
          position: { x, y },
          data: {
            skillId: skill.id,
            title: skill.title,
            description: skill.description,
            emoji: skill.emoji,
            domain: domainId,
            level: skill.level,
            status: 'locked',
            canUnlock: false,
            prerequisites: SKILL_PREREQUISITES[skill.id] || [],
          },
        };

        domainNodes.push(node);
        domainNodeIds.push(skill.id);
      });
    }

    // Add domain cluster
    clusters.push({
      id: domainId,
      name: domainInfo.name,
      emoji: domainInfo.emoji,
      color: colors.primary,
      nodeIds: domainNodeIds,
      position: {
        x: minX - 30,
        y: minY - LAYOUT_CONFIG.domainHeaderOffset,
      },
    });

    nodes.push(...domainNodes);
    currentX += LAYOUT_CONFIG.domainSpacingX;
  }

  // Create edges from prerequisites
  for (const [skillId, prerequisites] of Object.entries(SKILL_PREREQUISITES)) {
    for (const prereqId of prerequisites) {
      edges.push({
        id: `${prereqId}-${skillId}`,
        source: prereqId,
        target: skillId,
        type: 'smoothstep',
        animated: false,
        style: { stroke: '#94a3b8', strokeWidth: 2 },
      });
    }
  }

  return { nodes, edges, clusters };
}

// Update node data with status information
export function updateNodesWithStatus(
  nodes: Node<SkillNodeData>[],
  progress: Record<string, Record<string, string>>
): Node<SkillNodeData>[] {
  return nodes.map(node => {
    const skillId = node.data.skillId;
    const domain = node.data.domain;

    // Get status from progress
    let status: 'locked' | 'in_progress' | 'mastered' | 'available' = 'locked';
    const domainProgress = progress[domain];

    if (domainProgress && domainProgress[skillId]) {
      status = domainProgress[skillId] as 'locked' | 'in_progress' | 'mastered';
    }

    // Check if skill can be unlocked
    const prerequisites = SKILL_PREREQUISITES[skillId] || [];
    let canUnlock = prerequisites.length === 0;

    if (!canUnlock) {
      canUnlock = prerequisites.every(prereqId => {
        // Find the domain for this prerequisite
        for (const d of Object.values(progress)) {
          if (d[prereqId] === 'mastered') {
            return true;
          }
        }
        return false;
      });
    }

    // Determine display status
    let displayStatus: 'locked' | 'in_progress' | 'mastered' | 'available' = status;
    if (status === 'locked' && canUnlock) {
      displayStatus = 'available';
    }

    return {
      ...node,
      data: {
        ...node.data,
        status: displayStatus,
        canUnlock,
      },
    };
  });
}

// Highlight edges for selected skill path
export function highlightPathToSkill(
  edges: Edge[],
  targetSkillId: string,
  allNodes: Node<SkillNodeData>[]
): Edge[] {
  // Find all prerequisite skill IDs recursively
  const pathSkillIds = new Set<string>();
  const queue = [targetSkillId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (pathSkillIds.has(currentId)) continue;
    pathSkillIds.add(currentId);

    const prereqs = SKILL_PREREQUISITES[currentId] || [];
    queue.push(...prereqs);
  }

  return edges.map(edge => {
    const isInPath = pathSkillIds.has(edge.source) && pathSkillIds.has(edge.target);
    return {
      ...edge,
      animated: isInPath,
      style: {
        stroke: isInPath ? '#7c3aed' : '#94a3b8',
        strokeWidth: isInPath ? 3 : 2,
      },
    };
  });
}

// Get viewport center for a skill
export function getSkillViewportCenter(
  skillId: string,
  nodes: Node<SkillNodeData>[]
): { x: number; y: number; zoom: number } {
  const node = nodes.find(n => n.id === skillId);
  if (!node) {
    return { x: 0, y: 0, zoom: 1 };
  }

  return {
    x: node.position.x + LAYOUT_CONFIG.nodeWidth / 2,
    y: node.position.y + LAYOUT_CONFIG.nodeHeight / 2,
    zoom: 1.5,
  };
}

// Calculate total graph dimensions
export function getGraphDimensions(): { width: number; height: number } {
  return {
    width: DOMAIN_ORDER.length * LAYOUT_CONFIG.domainSpacingX + LAYOUT_CONFIG.startX,
    height: 4 * LAYOUT_CONFIG.levelSpacingY + LAYOUT_CONFIG.startY + 200,
  };
}

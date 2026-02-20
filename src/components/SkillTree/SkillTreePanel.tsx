'use client';

import { useState } from 'react';
import { useAppStore, canUnlockSkill, SKILL_PREREQUISITES } from '@/lib/store';
import { SkillStatus, Domain } from '@/types';
import { getSkillName, SKILLS, DOMAIN_INFO } from '../../../content/skillMetadata';
import { SkillTreeGraph } from './SkillTreeGraph';

// Domain definitions
const domains: Domain[] = [
  {
    domain_id: 'prompting_basics',
    name: 'AI提示词基础',
    description: '掌握与AI高效沟通的底层能力',
    icon: '🎯',
    skills: ['pb_01', 'pb_02', 'pb_03', 'pb_04', 'pb_05', 'pb_06', 'pb_07', 'pb_08', 'pb_09', 'pb_10', 'pb_11', 'pb_12'],
  },
  {
    domain_id: 'work_writing',
    name: '用AI搞定职场写作',
    description: '用AI写邮件/周报/方案/简历',
    icon: '✍️',
    skills: ['ww_01', 'ww_02', 'ww_03', 'ww_04', 'ww_05', 'ww_06', 'ww_07', 'ww_08', 'ww_09', 'ww_10', 'ww_11', 'ww_12'],
  },
  {
    domain_id: 'learning',
    name: '用AI加速学习',
    description: '用AI做笔记/复习/出题/调研',
    icon: '📚',
    skills: ['la_01', 'la_02', 'la_03', 'la_04', 'la_05', 'la_06', 'la_07', 'la_08', 'la_09', 'la_10', 'la_11', 'la_12'],
  },
  {
    domain_id: 'data_analysis',
    name: '用AI玩转数据和表格',
    description: '用AI清洗数据/做图表/建看板',
    icon: '📊',
    skills: ['ds_01', 'ds_02', 'ds_03', 'ds_04', 'ds_05', 'ds_06', 'ds_07', 'ds_08', 'ds_09', 'ds_10', 'ds_11', 'ds_12'],
  },
  {
    domain_id: 'ppt_making',
    name: '用AI做演示和表达',
    description: '用AI做PPT/讲故事/做汇报',
    icon: '📽️',
    skills: ['pp_01', 'pp_02', 'pp_03', 'pp_04', 'pp_05', 'pp_06', 'pp_07', 'pp_08', 'pp_09', 'pp_10', 'pp_11', 'pp_12'],
  },
  {
    domain_id: 'automation',
    name: '用AI实现自动化',
    description: '用AI写脚本/接API/做小工具',
    icon: '🤖',
    skills: ['ac_01', 'ac_02', 'ac_03', 'ac_04', 'ac_05', 'ac_06', 'ac_07', 'ac_08', 'ac_09', 'ac_10', 'ac_11', 'ac_12'],
  },
];

// View mode type
type ViewMode = 'graph' | 'list';

function SkillNode({
  skillId,
  status,
  isCurrent,
  canUnlock,
  onClick,
}: {
  skillId: string;
  status: SkillStatus;
  isCurrent: boolean;
  canUnlock: boolean;
  onClick: () => void;
}) {
  const displayStatus = status === 'locked' && canUnlock ? 'available' : status;

  const statusClasses: Record<string, string> = {
    locked: 'skill-node locked bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600 cursor-not-allowed',
    available: 'skill-node bg-primary/5 dark:bg-primary/10 border-primary/30 hover:bg-primary/10 dark:hover:bg-primary/20 cursor-pointer',
    in_progress: 'skill-node in-progress bg-warning/10 dark:bg-warning/20 border-warning',
    mastered: 'skill-node mastered bg-success/10 dark:bg-success/20 border-success',
  };

  const statusIcons: Record<string, string> = {
    locked: '🔒',
    available: '🔓',
    in_progress: '🔄',
    mastered: '✅',
  };

  const skillName = getSkillName(skillId);

  return (
    <button
      onClick={onClick}
      disabled={status === 'locked' && !canUnlock}
      className={`
        relative w-full p-2 rounded-lg border-2 text-left
        ${statusClasses[displayStatus]}
        ${isCurrent ? 'ring-2 ring-primary ring-offset-2 dark:ring-offset-background' : ''}
        transition-all
      `}
      title={status === 'locked' && !canUnlock ? '需要先完成前置技能' : skillName}
    >
      <div className="flex items-center gap-2">
        <span className="text-lg">
          {statusIcons[displayStatus]}
        </span>
        <span className="text-xs font-medium truncate text-foreground">{skillName}</span>
      </div>
    </button>
  );
}

function DomainSection({
  domain,
  progress,
  allProgress,
  currentSkillId,
  onSelectSkill,
}: {
  domain: Domain;
  progress: Record<string, SkillStatus>;
  allProgress: Record<string, Record<string, SkillStatus>>;
  currentSkillId: string | null;
  onSelectSkill: (skillId: string) => void;
}) {
  const masteredCount = domain.skills.filter((s) => progress[s] === 'mastered').length;
  const domainInfo = DOMAIN_INFO[domain.domain_id];

  return (
    <div className="bg-card-bg rounded-xl shadow-sm border border-card-border p-4 card-hover">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{domain.icon}</span>
          <div>
            <h3 className="font-semibold text-foreground">{domain.name}</h3>
            <p className="text-xs text-muted">{domain.description}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-lg font-bold text-primary">{masteredCount}</span>
          <span className="text-sm text-muted">/{domain.skills.length}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full mb-4 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary to-primary-light transition-all duration-500"
          style={{ width: `${(masteredCount / domain.skills.length) * 100}%` }}
        />
      </div>

      {/* Skills grid */}
      <div className="grid grid-cols-3 gap-2">
        {domain.skills.map((skillId) => {
          const status = progress[skillId] || 'locked';
          const canUnlock = canUnlockSkill(skillId, allProgress);

          return (
            <SkillNode
              key={skillId}
              skillId={skillId}
              status={status}
              canUnlock={canUnlock}
              isCurrent={currentSkillId === skillId}
              onClick={() => onSelectSkill(skillId)}
            />
          );
        })}
      </div>
    </div>
  );
}

function ListView({
  onSelectSkill,
}: {
  onSelectSkill: (skillId: string) => void;
}) {
  const { user, currentSkillId } = useAppStore();

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {domains.map((domain) => (
        <DomainSection
          key={domain.domain_id}
          domain={domain}
          progress={user.progress[domain.domain_id] || {}}
          allProgress={user.progress}
          currentSkillId={currentSkillId}
          onSelectSkill={onSelectSkill}
        />
      ))}
    </div>
  );
}

export default function SkillTreePanel() {
  const {
    user,
    showSkillTree,
    setShowSkillTree,
    currentSkillId,
    setCurrentSkill,
    setCurrentTeacher,
    updateSkillStatus,
  } = useAppStore();

  // View mode state - default to graph
  const [viewMode, setViewMode] = useState<ViewMode>('graph');

  if (!showSkillTree) return null;

  const handleSelectSkill = (skillId: string) => {
    const domainMap: Record<string, string> = {
      pb: 'prompting_basics',
      ww: 'work_writing',
      la: 'learning',
      ds: 'data_analysis',
      pp: 'ppt_making',
      ac: 'automation',
    };

    const prefix = skillId.split('_')[0];
    const domain = domainMap[prefix];

    if (!domain) return;

    const status = user.progress[domain]?.[skillId];
    const canUnlock = canUnlockSkill(skillId, user.progress);

    if (status === 'locked' && !canUnlock) {
      const prerequisites = SKILL_PREREQUISITES[skillId] || [];
      const prereqNames = prerequisites.map((id) => getSkillName(id));
      alert(`需要先完成前置技能: ${prereqNames.join(', ')}`);
      return;
    }

    if (status === 'locked' && canUnlock) {
      updateSkillStatus(domain, skillId, 'in_progress');
    }

    const teacherMap: Record<string, string> = {
      pb: 'prompting_coach',
      ww: 'work_writing_coach',
      la: 'learning_coach',
      ds: 'data_coach',
      pp: 'ppt_coach',
      ac: 'automation_coach',
    };

    setCurrentTeacher(teacherMap[prefix] || 'prompting_coach');
    setCurrentSkill(skillId);
    setShowSkillTree(false);
  };

  // Calculate total mastered skills
  let totalMastered = 0;
  Object.values(user.progress).forEach((domainProgress) => {
    Object.values(domainProgress).forEach((status) => {
      if (status === 'mastered') totalMastered++;
    });
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm modal-overlay">
      <div className="bg-background rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col border border-card-border">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-card-border">
          <div>
            <h2 className="text-2xl font-bold gradient-text">Skill Tree</h2>
            <p className="text-sm text-muted">
              Mastered {totalMastered} / 72 skills
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* View toggle */}
            <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('graph')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'graph'
                    ? 'bg-card-bg shadow-sm text-primary'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                Graph
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'list'
                    ? 'bg-card-bg shadow-sm text-primary'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                List
              </button>
            </div>

            <button
              onClick={() => setShowSkillTree(false)}
              className="w-10 h-10 rounded-full hover:bg-surface flex items-center justify-center text-muted"
            >
              x
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 p-6 bg-gradient-to-r from-primary/5 to-primary-light/5 dark:from-primary/10 dark:to-primary-light/10">
          <div className="text-center">
            <p className="text-3xl font-bold text-primary">{user.stats.xp}</p>
            <p className="text-sm text-muted">Experience</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-warning">{user.stats.streak_days}</p>
            <p className="text-sm text-muted">Day Streak</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-success">{user.stats.total_practice_count}</p>
            <p className="text-sm text-muted">Sessions</p>
          </div>
        </div>

        {/* Main content area */}
        {viewMode === 'graph' ? (
          <div className="flex-1 h-[500px]">
            <SkillTreeGraph onSelectSkill={handleSelectSkill} />
          </div>
        ) : (
          <>
            {/* Legend for list view */}
            <div className="flex justify-center gap-6 px-6 py-2 bg-surface text-xs text-muted">
              <span>Locked</span>
              <span>Available</span>
              <span>In Progress</span>
              <span>Mastered</span>
            </div>
            <ListView onSelectSkill={handleSelectSkill} />
          </>
        )}
      </div>
    </div>
  );
}

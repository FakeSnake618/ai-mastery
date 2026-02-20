'use client';

import { SkillNodeData, DOMAIN_COLORS } from '@/lib/skillTreeLayout';
import { SKILL_PREREQUISITES, canUnlockSkill } from '@/lib/store';
import { SKILL_MAP, getSkillName } from '../../../content/skillMetadata';

interface SkillPreviewPopupProps {
  skill: SkillNodeData;
  progress: Record<string, Record<string, string>>;
  onStart: () => void;
  onClose: () => void;
}

export function SkillPreviewPopup({ skill, progress, onStart, onClose }: SkillPreviewPopupProps) {
  const prerequisites = SKILL_PREREQUISITES[skill.skillId] || [];
  const prereqDetails = prerequisites.map(id => {
    const skillMeta = SKILL_MAP[id];
    let status: 'locked' | 'in_progress' | 'mastered' = 'locked';

    // Find status
    for (const domain of Object.values(progress)) {
      if (domain[id]) {
        status = domain[id] as 'locked' | 'in_progress' | 'mastered';
        break;
      }
    }

    return {
      id,
      name: skillMeta?.title || id,
      status,
    };
  });

  const allPrereqsMet = prerequisites.length === 0 || prereqDetails.every(p => p.status === 'mastered');
  const canStart = skill.status === 'available' || skill.status === 'in_progress';

  const colors = DOMAIN_COLORS[skill.domain];

  return (
    <div className="absolute z-50 bg-white rounded-xl shadow-2xl p-4 w-72 animate-slide-up">
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 text-sm"
      >
        x
      </button>

      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
          style={{ backgroundColor: `${colors.primary}20` }}
        >
          {skill.emoji}
        </div>
        <div>
          <h3 className="font-bold text-gray-800">{skill.title}</h3>
          <p className="text-xs text-gray-500">Level {skill.level}</p>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 mb-3">{skill.description}</p>

      {/* Prerequisites */}
      {prerequisites.length > 0 && (
        <div className="mb-3">
          <h4 className="text-xs font-semibold text-gray-500 mb-1">Prerequisites:</h4>
          <div className="space-y-1">
            {prereqDetails.map(prereq => (
              <div key={prereq.id} className="flex items-center gap-2 text-xs">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                  prereq.status === 'mastered'
                    ? 'bg-emerald-100 text-emerald-600'
                    : prereq.status === 'in_progress'
                    ? 'bg-amber-100 text-amber-600'
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  {prereq.status === 'mastered' ? '✓' : prereq.status === 'in_progress' ? '...' : 'x'}
                </span>
                <span className={prereq.status === 'mastered' ? 'text-gray-700' : 'text-gray-400'}>
                  {prereq.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status indicator */}
      <div className="mb-3 p-2 rounded-lg bg-gray-50">
        {skill.status === 'mastered' && (
          <div className="flex items-center gap-2 text-emerald-600 text-sm">
            <span>✅</span>
            <span>Mastered! Great work!</span>
          </div>
        )}
        {skill.status === 'in_progress' && (
          <div className="flex items-center gap-2 text-amber-600 text-sm">
            <span>🔄</span>
            <span>Currently in progress</span>
          </div>
        )}
        {skill.status === 'available' && (
          <div className="flex items-center gap-2 text-purple-600 text-sm">
            <span>🔓</span>
            <span>Ready to start!</span>
          </div>
        )}
        {skill.status === 'locked' && !allPrereqsMet && (
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <span>🔒</span>
            <span>Complete prerequisites to unlock</span>
          </div>
        )}
      </div>

      {/* Action button */}
      {canStart ? (
        <button
          onClick={onStart}
          className="w-full py-2 px-4 rounded-lg font-semibold text-white transition-all hover:scale-105"
          style={{ backgroundColor: colors.primary }}
        >
          {skill.status === 'in_progress' ? 'Continue Learning' : 'Start Learning'}
        </button>
      ) : (
        <button
          disabled
          className="w-full py-2 px-4 rounded-lg font-semibold text-gray-400 bg-gray-100 cursor-not-allowed"
        >
          Locked
        </button>
      )}
    </div>
  );
}

// Coach Transition Animation Configuration
// Defines animation sequences, timing constants, and easing functions

// Timing constants (in milliseconds)
export const TIMING = {
  // Old coach exit animation
  COACH_EXIT_DURATION: 400,

  // New coach entrance animation
  COACH_ENTER_DURATION: 500,

  // Fade animations
  FADE_IN_DURATION: 300,
  FADE_OUT_DURATION: 250,

  // Skill info reveal
  SKILL_REVEAL_DELAY: 200,
  SKILL_REVEAL_DURATION: 400,

  // Button pulse animation
  BUTTON_PULSE_DELAY: 600,

  // Particle burst
  PARTICLE_BURST_DURATION: 800,

  // Typewriter effect
  TYPEWRITER_SPEED: 50, // ms per character

  // Auto-proceed timeout
  AUTO_PROCEED_DELAY: 5000,

  // Stagger delay for sequential animations
  STAGGER_DELAY: 100,
} as const;

// Easing functions
export const EASING = {
  // Smooth deceleration (ease-out)
  EASE_OUT: 'cubic-bezier(0.16, 1, 0.3, 1)',

  // Smooth acceleration (ease-in)
  EASE_IN: 'cubic-bezier(0.7, 0, 0.84, 0)',

  // Smooth both ways (ease-in-out)
  EASE_IN_OUT: 'cubic-bezier(0.87, 0, 0.13, 1)',

  // Bouncy effect
  BOUNCE: 'cubic-bezier(0.34, 1.56, 0.64, 1)',

  // Spring effect
  SPRING: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',

  // Quick snap
  SNAP: 'cubic-bezier(0.2, 0, 0.38, 0.2)',

  // Gentle smooth
  GENTLE: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
} as const;

// Animation keyframes as CSS class names
export const ANIMATION_CLASSES = {
  // Slide animations
  SLIDE_OUT_LEFT: 'animate-slide-out-left',
  SLIDE_IN_RIGHT: 'animate-slide-in-right',
  SLIDE_IN_UP: 'animate-slide-in-up',

  // Fade animations
  FADE_IN: 'animate-fade-in',
  FADE_OUT: 'animate-fade-out',
  FADE_IN_UP: 'animate-fade-in-up',
  FADE_IN_SCALE: 'animate-fade-in-scale',

  // Special effects
  PULSE: 'animate-pulse-glow',
  BOUNCE_IN: 'animate-bounce-in',
  SHAKE: 'animate-shake',
  GLOW_PULSE: 'animate-glow-pulse',

  // Particle effects
  PARTICLE_BURST: 'animate-particle-burst',

  // Text effects
  TYPEWRITER: 'animate-typewriter',
} as const;

// Transition phases
export type TransitionPhase =
  | 'idle'           // No transition
  | 'old-farewell'   // Old coach saying goodbye
  | 'transition'     // Visual transition between coaches
  | 'new-intro'      // New coach introduction
  | 'skill-reveal'   // Skill information reveal
  | 'ready';         // Ready for user to proceed

// Animation sequence configuration
export interface AnimationSequence {
  phase: TransitionPhase;
  duration: number;
  delay?: number;
}

// Default transition sequence
export const TRANSITION_SEQUENCE: AnimationSequence[] = [
  { phase: 'old-farewell', duration: TIMING.FADE_OUT_DURATION, delay: 0 },
  { phase: 'transition', duration: TIMING.COACH_EXIT_DURATION + TIMING.COACH_ENTER_DURATION },
  { phase: 'new-intro', duration: TIMING.COACH_ENTER_DURATION },
  { phase: 'skill-reveal', duration: TIMING.SKILL_REVEAL_DURATION, delay: TIMING.SKILL_REVEAL_DELAY },
  { phase: 'ready', duration: 0 },
];

// Generate CSS animation string
export function createAnimation(
  duration: number,
  easing: string = EASING.EASE_OUT,
  delay: number = 0,
  fillMode: 'forwards' | 'both' | 'none' = 'forwards'
): string {
  const parts = [`${duration}ms`, easing];
  if (delay > 0) parts.push(`${delay}ms`);
  parts.push(fillMode);
  return parts.join(' ');
}

// Calculate total transition time
export function getTotalTransitionTime(): number {
  return (
    TIMING.COACH_EXIT_DURATION +
    TIMING.COACH_ENTER_DURATION +
    TIMING.SKILL_REVEAL_DELAY +
    TIMING.SKILL_REVEAL_DURATION
  );
}

// Particle burst configuration
export interface ParticleConfig {
  count: number;
  spread: number; // degrees
  speed: number;  // pixels per second
  colors: string[];
  size: number;   // pixels
  lifetime: number; // milliseconds
}

export const DEFAULT_PARTICLE_CONFIG: ParticleConfig = {
  count: 20,
  spread: 360,
  speed: 200,
  colors: ['#7c3aed', '#a78bfa', '#f59e0b', '#10b981', '#ef4444'],
  size: 8,
  lifetime: TIMING.PARTICLE_BURST_DURATION,
};

// Coach-specific particle colors
export const COACH_PARTICLE_COLORS: Record<string, string[]> = {
  orchestrator: ['#7c3aed', '#a78bfa', '#c4b5fd'],
  prompting_coach: ['#3b82f6', '#60a5fa', '#93c5fd'],
  work_writing_coach: ['#10b981', '#34d399', '#6ee7b7'],
  learning_coach: ['#8b5cf6', '#a78bfa', '#c4b5fd'],
  data_coach: ['#f59e0b', '#fbbf24', '#fcd34d'],
  ppt_coach: ['#ec4899', '#f472b6', '#f9a8d4'],
  automation_coach: ['#06b6d4', '#22d3ee', '#67e8f9'],
};

// Get particle colors for a coach
export function getCoachParticleColors(coachId: string): string[] {
  return COACH_PARTICLE_COLORS[coachId] || DEFAULT_PARTICLE_CONFIG.colors;
}

// Voice sample phrases for preview
export const VOICE_PREVIEW_PHRASES: Record<string, string> = {
  orchestrator: '你好！我是AI教学委员，让我帮你找到最适合的学习路径。',
  prompting_coach: '嗨！我是小P，准备好学习提示词的奥秘了吗？',
  work_writing_coach: '你好！我是小W，让我帮你写出专业高效的文档。',
  learning_coach: '嗨！我是小L，一起用AI加速你的学习吧！',
  data_coach: '你好！我是小D，数据分析其实很有趣的！',
  ppt_coach: '嗨！我是小PPT，让我们一起做出惊艳的演示文稿！',
  automation_coach: '你好！我是小A，自动化能让你的工作更轻松。',
};

// Animation state for tracking progress
export interface AnimationState {
  currentPhase: TransitionPhase;
  progress: number; // 0-100
  isPlaying: boolean;
  startTime: number | null;
}

// Initial animation state
export const INITIAL_ANIMATION_STATE: AnimationState = {
  currentPhase: 'idle',
  progress: 0,
  isPlaying: false,
  startTime: null,
};

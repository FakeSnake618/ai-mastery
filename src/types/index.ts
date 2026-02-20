// User Profile Types
export interface UserProfile {
  user_id: string;
  display_name: string;
  profile: {
    occupation: string;
    ai_experience: 'beginner' | 'intermediate' | 'advanced';
    learning_style: 'hands_on' | 'conceptual' | 'example_driven';
    communication_style: 'concise' | 'detailed' | 'visual';
    pain_points: string[];
    available_time: string;
    personality_tags: string[];
    // Extended profile fields
    inferred_interests: string[];
    learning_goals: string[];
    preferred_domains: string[];
  };
  progress: Record<string, Record<string, SkillStatus>>;
  stats: {
    total_skills_mastered: number;
    total_practice_count: number;
    streak_days: number;
    xp: number;
    session_count: number;
    last_session_date: string | null;
  };
  achievements: string[]; // 已解锁的成就ID列表
}

export type SkillStatus = 'locked' | 'in_progress' | 'mastered';

// Teacher Types
export interface Teacher {
  teacher_id: string;
  display_name: string;
  avatar: string;
  personality: string;
  domains: string[];
  skill_ids: string[];
  tools_allowed: string[];
  teaching_style: string;
  prompt_version: string;
}

// Skill Card Types
export interface SkillCard {
  skill_id: string;
  domain: string;
  level: number;
  title: string;
  meta: {
    what_user_learns: string;
    NOT_what_it_teaches: string;
    time_estimate: string;
    prerequisite_skills: string[];
  };
  diagnose: {
    opening_question: string;
    follow_up_if_no_example: string;
    assessment_criteria: string[];
  };
  explain: {
    key_idea: string;
    teaching_points: string[];
    max_explain_time: string;
  };
  demo: {
    bad_prompt: string;
    good_prompt: string;
    comparison_note: string;
  };
  practice: {
    instruction: string;
    what_user_does: string;
    what_coach_does: string;
    success_criteria: string[];
  };
  feedback_rubric: {
    dimensions: Array<{
      name: string;
      check: string;
      weight: number;
    }>;
    mastery_threshold: string;
    common_mistakes: string[];
  };
  retry: {
    instruction: string;
    max_retries: number;
  };
  recap: {
    summary_template: string;
    takeaway_card: string;
    next_skill_suggestion: string;
  };
  spaced_review: {
    review_after_days: number[];
    review_task: string;
  };
}

// Chat Message Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  teacher_id?: string;
  skill_id?: string;
  action?: OrchestratorAction;
  metadata?: {
    step?: TeachingStep;
    progress?: number;
    attemptCount?: number;
    retryCount?: number;
    demo_output?: {
      bad: string;
      good: string;
    };
    evaluation?: EvaluationResult;
  };
}

export type TeachingStep = 'diagnose' | 'explain' | 'demo' | 'practice' | 'feedback' | 'recap';

// Orchestrator Action Types
export interface OrchestratorAction {
  action: 'ASK_CLARIFY' | 'ROUTE_TEACHER' | 'UPDATE_PROFILE' | 'SUGGEST_REVIEW';
  message_to_user: string;
  profile_update?: Partial<UserProfile['profile']>;
  selected_teacher_id?: string;
  selected_skill_id?: string;
  reasoning: string;
}

// Evaluation Types
export interface EvaluationResult {
  skill_id: string;
  status: 'mastered' | 'in_progress';
  rubric_results: Array<{
    dimension: string;
    pass: boolean;
    note: string;
  }>;
  confidence: number;
  feedback_to_user: string;
  next_recommendation?: {
    next_skill_id: string;
    reason: string;
  };
}

// Domain Types
export interface Domain {
  domain_id: string;
  name: string;
  description: string;
  icon: string;
  skills: string[];
}

// API Types
export interface ChatRequest {
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;
  user_id: string;
  current_teacher_id: string;
  current_skill_id?: string;
  teaching_step?: TeachingStep;
  user_profile: UserProfile;
}

export interface ChatResponse {
  content: string;
  action?: OrchestratorAction;
  teacher_switch?: {
    new_teacher_id: string;
    skill_id: string;
  };
  skill_unlock?: {
    skill_id: string;
    status: SkillStatus;
  };
  demo_output?: {
    bad: string;
    good: string;
  };
  evaluation?: EvaluationResult;
}

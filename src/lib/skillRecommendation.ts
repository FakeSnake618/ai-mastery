// Skill Recommendation System
// Provides personalized skill recommendations based on user profile and behavior

import { UserProfile, SkillStatus } from '@/types';
import { SkillPerformance, LearningPreferences } from './adaptiveLearning';

// ============================================
// Types and Interfaces
// ============================================

export interface UserNeeds {
  primaryPainPoint: string;
  secondaryPainPoints: string[];
  urgencyLevel: 'low' | 'medium' | 'high';
  contextClues: string[];
  mentionedDomains: string[];
}

export interface SkillRecommendation {
  skillId: string;
  domain: string;
  relevanceScore: number;
  reasons: string[];
  estimatedBenefit: string;
  priority: 'essential' | 'recommended' | 'optional';
}

export interface RecommendationContext {
  userProfile: UserProfile;
  currentProgress: Record<string, Record<string, SkillStatus>>;
  skillPerformances: SkillPerformance[];
  learningPreferences: LearningPreferences;
  conversationHistory: Array<{ role: string; content: string }>;
}

// ============================================
// Skill Metadata
// ============================================

const SKILL_DOMAINS: Record<string, string> = {
  // prompting_basics
  pb_01: 'prompting_basics',
  pb_02: 'prompting_basics',
  pb_03: 'prompting_basics',
  pb_04: 'prompting_basics',
  pb_05: 'prompting_basics',
  pb_06: 'prompting_basics',
  pb_07: 'prompting_basics',
  pb_08: 'prompting_basics',
  pb_09: 'prompting_basics',
  pb_10: 'prompting_basics',
  pb_11: 'prompting_basics',
  pb_12: 'prompting_basics',
  // work_writing
  ww_01: 'work_writing',
  ww_02: 'work_writing',
  ww_03: 'work_writing',
  ww_04: 'work_writing',
  ww_05: 'work_writing',
  ww_06: 'work_writing',
  ww_07: 'work_writing',
  ww_08: 'work_writing',
  ww_09: 'work_writing',
  ww_10: 'work_writing',
  ww_11: 'work_writing',
  ww_12: 'work_writing',
  // learning
  la_01: 'learning',
  la_02: 'learning',
  la_03: 'learning',
  la_04: 'learning',
  la_05: 'learning',
  la_06: 'learning',
  la_07: 'learning',
  la_08: 'learning',
  la_09: 'learning',
  la_10: 'learning',
  la_11: 'learning',
  la_12: 'learning',
  // data_analysis
  ds_01: 'data_analysis',
  ds_02: 'data_analysis',
  ds_03: 'data_analysis',
  ds_04: 'data_analysis',
  ds_05: 'data_analysis',
  ds_06: 'data_analysis',
  ds_07: 'data_analysis',
  ds_08: 'data_analysis',
  ds_09: 'data_analysis',
  ds_10: 'data_analysis',
  ds_11: 'data_analysis',
  ds_12: 'data_analysis',
  // ppt_making
  pp_01: 'ppt_making',
  pp_02: 'ppt_making',
  pp_03: 'ppt_making',
  pp_04: 'ppt_making',
  pp_05: 'ppt_making',
  pp_06: 'ppt_making',
  pp_07: 'ppt_making',
  pp_08: 'ppt_making',
  pp_09: 'ppt_making',
  pp_10: 'ppt_making',
  pp_11: 'ppt_making',
  pp_12: 'ppt_making',
  // automation
  ac_01: 'automation',
  ac_02: 'automation',
  ac_03: 'automation',
  ac_04: 'automation',
  ac_05: 'automation',
  ac_06: 'automation',
  ac_07: 'automation',
  ac_08: 'automation',
  ac_09: 'automation',
  ac_10: 'automation',
  ac_11: 'automation',
  ac_12: 'automation',
};

const SKILL_NAMES: Record<string, string> = {
  pb_01: '建立AI思维模型',
  pb_02: '提示词四要素',
  pb_03: '角色设定与背景',
  pb_04: '约束与输出格式',
  pb_05: 'Few-shot示例',
  pb_06: '迭代式对话',
  pb_07: '自检清单/Rubric',
  pb_08: '事实核查意识',
  pb_09: '隐私与脱敏',
  pb_10: '工具化工作流',
  pb_11: '长文处理',
  pb_12: '个人提示词库',
  ww_01: '用AI理清表达',
  la_01: 'AI辅助学习基础',
  ds_01: '数据解读入门',
  pp_01: 'PPT大纲生成',
  ac_01: '自动化思维',
};

const PAIN_POINT_SKILL_MAP: Record<string, string[]> = {
  '写作效率低': ['pb_02', 'ww_01'],
  '邮件写不好': ['pb_02', 'ww_01'],
  '文档整理难': ['pb_02', 'pb_11'],
  '数据分析复杂': ['pb_02', 'ds_01'],
  'PPT制作耗时': ['pb_02', 'pp_01'],
  '不知道怎么提问': ['pb_01', 'pb_02'],
  'AI回答不满意': ['pb_02', 'pb_03'],
  '学习效率低': ['pb_01', 'la_01'],
  '重复性工作多': ['pb_01', 'ac_01'],
  '信息过载': ['pb_01', 'pb_11'],
  '缺乏创意': ['pb_03', 'pb_05'],
  '时间不够': ['pb_01', 'pb_10'],
};

const DOMAIN_KEYWORDS: Record<string, string[]> = {
  work_writing: ['写作', '邮件', '文档', '报告', '总结', '文案', '沟通', '表达'],
  learning: ['学习', '知识', '理解', '课程', '笔记', '复习', '考试'],
  data_analysis: ['数据', '分析', '报表', '统计', '图表', 'Excel', '趋势'],
  ppt_making: ['PPT', '演示', '汇报', '幻灯片', '展示', '演讲'],
  automation: ['自动化', '效率', '批量', '重复', '流程', '工具'],
};

const TIME_SKILL_RECOMMENDATIONS: Record<string, string[]> = {
  '5min': ['pb_01'],
  '15min': ['pb_01', 'pb_02', 'ww_01', 'la_01', 'ds_01', 'pp_01', 'ac_01'],
  '30min': ['pb_01', 'pb_02', 'pb_03', 'ww_01', 'la_01'],
  '1hour+': ['pb_01', 'pb_02', 'pb_03', 'pb_04', 'pb_05'],
};

// ============================================
// User Needs Analysis
// ============================================

export function analyzeUserNeeds(
  conversationHistory: Array<{ role: string; content: string }>
): UserNeeds {
  const userMessages = conversationHistory
    .filter(m => m.role === 'user')
    .map(m => m.content.toLowerCase());

  const allText = userMessages.join(' ');

  // Detect mentioned domains
  const mentionedDomains: string[] = [];
  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    if (keywords.some(kw => allText.includes(kw))) {
      mentionedDomains.push(domain);
    }
  }

  // Detect pain points
  const detectedPainPoints: string[] = [];
  for (const [painPoint] of Object.entries(PAIN_POINT_SKILL_MAP)) {
    if (allText.includes(painPoint)) {
      detectedPainPoints.push(painPoint);
    }
  }

  // Detect urgency
  const urgencyKeywords = {
    high: ['急', '紧急', '马上', '立刻', '今天', '明天', 'deadline', '截止'],
    medium: ['最近', '这周', '比较', '有点'],
    low: ['有空', '慢慢', '以后', '将来'],
  };

  let urgencyLevel: 'low' | 'medium' | 'high' = 'medium';
  for (const [level, keywords] of Object.entries(urgencyKeywords)) {
    if (keywords.some(kw => allText.includes(kw))) {
      urgencyLevel = level as 'low' | 'medium' | 'high';
      break;
    }
  }

  // Extract context clues
  const contextClues: string[] = [];
  const contextPatterns = [
    /我是(.{2,10})/,
    /我在(.{2,10})工作/,
    /我的工作(?:是|包括)(.{2,20})/,
    /我需要(?:帮|协助)(.{2,20})/,
    /我想(?:学|了解|知道)(.{2,20})/,
  ];

  for (const pattern of contextPatterns) {
    const match = allText.match(pattern);
    if (match) {
      contextClues.push(match[0]);
    }
  }

  return {
    primaryPainPoint: detectedPainPoints[0] || '',
    secondaryPainPoints: detectedPainPoints.slice(1),
    urgencyLevel,
    contextClues,
    mentionedDomains,
  };
}

// ============================================
// Skill Relevance Calculation
// ============================================

export function calculateSkillRelevance(
  skillId: string,
  context: RecommendationContext
): number {
  let score = 0;
  const { userProfile, currentProgress, skillPerformances } = context;

  // Check if already mastered
  const domain = SKILL_DOMAINS[skillId];
  const status = currentProgress[domain]?.[skillId];
  if (status === 'mastered') {
    return 0;
  }

  // Base score for in-progress skills
  if (status === 'in_progress') {
    score += 50;
  }

  // Pain point matching
  for (const painPoint of userProfile.profile.pain_points) {
    const relatedSkills = PAIN_POINT_SKILL_MAP[painPoint] || [];
    if (relatedSkills.includes(skillId)) {
      score += 30;
    }
  }

  // Experience level matching
  const beginnerSkills = ['pb_01', 'pb_02'];
  const intermediateSkills = ['pb_03', 'pb_04', 'pb_05', 'pb_06'];
  const advancedSkills = ['pb_07', 'pb_08', 'pb_09', 'pb_10', 'pb_11', 'pb_12'];

  if (userProfile.profile.ai_experience === 'beginner' && beginnerSkills.includes(skillId)) {
    score += 20;
  } else if (userProfile.profile.ai_experience === 'intermediate' && intermediateSkills.includes(skillId)) {
    score += 15;
  } else if (userProfile.profile.ai_experience === 'advanced' && advancedSkills.includes(skillId)) {
    score += 10;
  }

  // Time availability matching
  const availableTime = userProfile.profile.available_time;
  const timeRecommended = TIME_SKILL_RECOMMENDATIONS[availableTime] || [];
  if (timeRecommended.includes(skillId)) {
    score += 15;
  }

  // Learning style matching
  const performance = skillPerformances.find(p => p.skillId === skillId);
  if (performance?.detectedStyle) {
    const styleMatch = performance.detectedStyle ===
      mapLearningStyle(userProfile.profile.learning_style);
    if (styleMatch) {
      score += 10;
    }
  }

  // Prioritize foundational skills for new users
  if (userProfile.stats.total_skills_mastered === 0 && skillId === 'pb_01') {
    score += 40;
  }

  return Math.min(100, score);
}

function mapLearningStyle(style: string): string {
  const mapping: Record<string, string> = {
    'hands_on': 'kinesthetic',
    'conceptual': 'reading',
    'example_driven': 'visual',
  };
  return mapping[style] || style;
}

// ============================================
// Skill Recommendation
// ============================================

export function recommendNextSkill(
  context: RecommendationContext
): SkillRecommendation | null {
  const { userProfile, currentProgress } = context;
  const userNeeds = analyzeUserNeeds(context.conversationHistory);

  // Get all available skills
  const allSkills = Object.keys(SKILL_DOMAINS);

  // Filter out mastered skills
  const availableSkills = allSkills.filter(skillId => {
    const domain = SKILL_DOMAINS[skillId];
    return currentProgress[domain]?.[skillId] !== 'mastered';
  });

  if (availableSkills.length === 0) {
    return null;
  }

  // Calculate relevance scores
  const scoredSkills = availableSkills.map(skillId => ({
    skillId,
    score: calculateSkillRelevance(skillId, context),
    domain: SKILL_DOMAINS[skillId],
  }));

  // Sort by score
  scoredSkills.sort((a, b) => b.score - a.score);

  // Get top recommendation
  const topSkill = scoredSkills[0];
  if (!topSkill) {
    return null;
  }

  // Generate reasons
  const reasons: string[] = [];
  const skillName = SKILL_NAMES[topSkill.skillId] || topSkill.skillId;

  if (userProfile.stats.total_skills_mastered === 0) {
    reasons.push('作为入门技能，帮助你建立正确的AI思维');
  }

  for (const painPoint of userProfile.profile.pain_points) {
    const relatedSkills = PAIN_POINT_SKILL_MAP[painPoint] || [];
    if (relatedSkills.includes(topSkill.skillId)) {
      reasons.push(`直接解决你的痛点：「${painPoint}」`);
      break;
    }
  }

  if (userNeeds.mentionedDomains.includes(topSkill.domain)) {
    reasons.push('与你提到的需求场景高度相关');
  }

  if (topSkill.score >= 80) {
    reasons.push('根据你的情况，这是最值得优先学习的技能');
  }

  // Determine priority
  let priority: 'essential' | 'recommended' | 'optional' = 'recommended';
  if (topSkill.score >= 70 || userProfile.stats.total_skills_mastered === 0) {
    priority = 'essential';
  } else if (topSkill.score < 40) {
    priority = 'optional';
  }

  // Estimate benefit
  const estimatedBenefit = generateBenefitDescription(topSkill.skillId, userProfile);

  return {
    skillId: topSkill.skillId,
    domain: topSkill.domain,
    relevanceScore: topSkill.score,
    reasons: reasons.length > 0 ? reasons : ['这个技能能帮助你更好地使用AI'],
    estimatedBenefit,
    priority,
  };
}

function generateBenefitDescription(skillId: string, userProfile: UserProfile): string {
  const baseBenefits: Record<string, string> = {
    pb_01: '建立正确的AI思维方式，为后续学习打下坚实基础',
    pb_02: '掌握提示词的核心结构，让AI回复质量提升50%以上',
    pb_03: '学会角色设定，让AI输出更专业、更符合需求',
    pb_04: '精确控制输出格式，减少后期调整时间',
    pb_05: '通过示例引导AI，获得更精准的结果',
  };

  const benefit = baseBenefits[skillId];
  if (benefit) {
    if (userProfile.profile.available_time === '5min') {
      return benefit + '（快速入门版）';
    }
    return benefit;
  }

  return '提升你的AI使用效率';
}

// ============================================
// Personalized Greeting
// ============================================

export function getPersonalizedGreeting(
  userProfile: UserProfile,
  sessionCount: number,
  lastSessionDate: string | null
): string {
  const hour = new Date().getHours();
  const displayName = userProfile.display_name || '学习者';

  // Time-based greeting
  let timeGreeting: string;
  if (hour < 6) {
    timeGreeting = '夜深了';
  } else if (hour < 12) {
    timeGreeting = '早上好';
  } else if (hour < 14) {
    timeGreeting = '中午好';
  } else if (hour < 18) {
    timeGreeting = '下午好';
  } else {
    timeGreeting = '晚上好';
  }

  // First visit
  if (sessionCount === 0) {
    return `${timeGreeting}！欢迎来到AI驾驭力学习平台！

我是你的AI学习助手，会根据你的情况推荐最适合的学习内容。

在我推荐课程之前，让我先更好地了解你：你平时工作或生活中，有什么任务特别耗时？或者有什么事觉得AI可以帮你做得更好？`;
  }

  // Returning user
  const daysSinceLastSession = calculateDaysSinceLastSession(lastSessionDate);

  if (daysSinceLastSession === 0) {
    // Same day return
    return `${timeGreeting}，${displayName}！很高兴又见到你。

你最近学习得怎么样？今天想继续之前的课程，还是探索一些新的内容？`;
  }

  if (daysSinceLastSession === 1) {
    return `${timeGreeting}，${displayName}！欢迎回来！

你已经坚持学习${userProfile.stats.streak_days}天了，继续保持！有什么想学的吗？`;
  }

  if (daysSinceLastSession > 7) {
    return `${timeGreeting}，${displayName}！好久不见！

上次见面已经是${daysSinceLastSession}天前了。没关系，现在重新开始也不晚。想继续之前的进度还是重新规划学习路径？`;
  }

  // Regular return
  const progressSummary = generateProgressSummary(userProfile);
  return `${timeGreeting}，${displayName}！欢迎回来！

${progressSummary}

今天想学点什么？`;
}

function calculateDaysSinceLastSession(lastSessionDate: string | null): number {
  if (!lastSessionDate) {
    return 999;
  }

  const lastDate = new Date(lastSessionDate);
  const today = new Date();
  const diffTime = today.getTime() - lastDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}

function generateProgressSummary(userProfile: UserProfile): string {
  const mastered = userProfile.stats.total_skills_mastered;
  const xp = userProfile.stats.xp;
  const streak = userProfile.stats.streak_days;

  if (mastered === 0) {
    return '你已经迈出了第一步，继续加油！';
  }

  const parts: string[] = [];

  if (mastered > 0) {
    parts.push(`已掌握${mastered}个技能`);
  }

  if (streak > 1) {
    parts.push(`连续学习${streak}天`);
  }

  if (xp > 0) {
    parts.push(`累计${xp}XP`);
  }

  if (parts.length === 0) {
    return '让我们开始今天的学习吧！';
  }

  return `目前${parts.join('，')}。`;
}

// ============================================
// Export utilities
// ============================================

export function getSkillDomain(skillId: string): string {
  return SKILL_DOMAINS[skillId] || 'unknown';
}

export function getSkillNameById(skillId: string): string {
  return SKILL_NAMES[skillId] || skillId;
}

export function getRecommendedSkillsForPainPoint(painPoint: string): string[] {
  return PAIN_POINT_SKILL_MAP[painPoint] || [];
}

export function getSkillsForDomain(domain: string): string[] {
  return Object.entries(SKILL_DOMAINS)
    .filter(([, d]) => d === domain)
    .map(([skillId]) => skillId);
}

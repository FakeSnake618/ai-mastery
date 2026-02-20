// Profile Analyzer
// Extracts insights from user messages and detects patterns

import { UserProfile } from '@/types';

// ============================================
// Types and Interfaces
// ============================================

export interface ProfileInsight {
  type: 'occupation' | 'experience' | 'pain_point' | 'goal' | 'preference';
  value: string;
  confidence: number;
  source: string;
}

export interface PainPointDetection {
  painPoint: string;
  category: 'efficiency' | 'quality' | 'knowledge' | 'time' | 'creativity';
  severity: 'low' | 'medium' | 'high';
  relatedSkills: string[];
}

export interface ExperienceLevelIndicators {
  level: 'beginner' | 'intermediate' | 'advanced';
  indicators: string[];
  confidence: number;
}

export interface LearningPathSuggestion {
  pathId: string;
  name: string;
  description: string;
  skills: string[];
  estimatedDays: number;
  reason: string;
}

// ============================================
// Occupation Keywords
// ============================================

const OCCUPATION_KEYWORDS: Record<string, string[]> = {
  '产品经理': ['产品', 'PRD', '需求', '用户', '功能', '迭代', '版本'],
  '程序员': ['代码', '开发', '编程', 'bug', 'git', '需求', '测试'],
  '设计师': ['设计', 'UI', '视觉', '原型', 'Figma', '界面'],
  '运营': ['运营', '活动', '用户', '增长', '转化', '数据'],
  '市场营销': ['营销', '推广', '品牌', '投放', '流量', '转化'],
  '销售': ['销售', '客户', '业绩', '转化', '商机', '跟进'],
  'HR/人事': ['招聘', '员工', '培训', 'HR', '人事', '绩效'],
  '财务': ['财务', '报表', '预算', '成本', '审计', '会计'],
  '教师/教育': ['教学', '学生', '课程', '教育', '培训', '学习'],
  '学生': ['学习', '考试', '作业', '论文', '课程', '研究'],
  '自由职业': ['自由', '接单', '项目', '客户', '时间'],
  '管理者': ['管理', '团队', '决策', '会议', '战略', '目标'],
};

const AI_EXPERIENCE_INDICATORS = {
  beginner: {
    keywords: ['没用过', '不会', '不了解', '第一次', '新手', '小白', '入门'],
    behaviors: ['basic_questions', 'confusion', 'hesitation'],
    toolUsage: ['无', '听说过但没用过'],
  },
  intermediate: {
    keywords: ['用过', '会用', '了解', '有时', '偶尔', '尝试'],
    behaviors: ['practical_questions', 'comparison_requests', 'specific_tasks'],
    toolUsage: ['ChatGPT', 'Claude', '文心一言', '通义千问'],
  },
  advanced: {
    keywords: ['熟练', '精通', '经常', '每天', '提示词', 'prompt', 'API'],
    behaviors: ['advanced_questions', 'optimization_requests', 'integration_needs'],
    toolUsage: ['API调用', '自定义提示词', '工作流集成'],
  },
};

const PAIN_POINT_PATTERNS: Array<{
  pattern: RegExp;
  painPoint: string;
  category: PainPointDetection['category'];
  relatedSkills: string[];
}> = [
  {
    pattern: /(?:写|撰写|写不出|不会写).*(?:邮件|文档|报告|总结|文案)/,
    painPoint: '写作效率低',
    category: 'efficiency',
    relatedSkills: ['pb_02', 'ww_01'],
  },
  {
    pattern: /(?:AI|ai).*(?:回答|回复|结果).*(?:不满意|不好|不对|不准)/,
    painPoint: 'AI回答不满意',
    category: 'quality',
    relatedSkills: ['pb_02', 'pb_03'],
  },
  {
    pattern: /(?:不知道|不懂|不会).*(?:怎么问|如何提问|怎么用)/,
    painPoint: '不知道怎么提问',
    category: 'knowledge',
    relatedSkills: ['pb_01', 'pb_02'],
  },
  {
    pattern: /(?:时间|效率).*(?:不够|少|紧|忙)/,
    painPoint: '时间不够',
    category: 'time',
    relatedSkills: ['pb_01', 'pb_10'],
  },
  {
    pattern: /(?:重复|批量|自动).*(?:工作|任务|操作)/,
    painPoint: '重复性工作多',
    category: 'efficiency',
    relatedSkills: ['pb_01', 'ac_01'],
  },
  {
    pattern: /(?:数据|表格|分析).*(?:不会|难|复杂|不懂)/,
    painPoint: '数据分析复杂',
    category: 'knowledge',
    relatedSkills: ['pb_02', 'ds_01'],
  },
  {
    pattern: /(?:PPT|ppt|演示|汇报).*(?:不会|难|慢|耗时)/,
    painPoint: 'PPT制作耗时',
    category: 'time',
    relatedSkills: ['pb_02', 'pp_01'],
  },
  {
    pattern: /(?:没|缺乏|需要).*(?:创意|灵感|想法)/,
    painPoint: '缺乏创意',
    category: 'creativity',
    relatedSkills: ['pb_03', 'pb_05'],
  },
  {
    pattern: /(?:学习|理解|掌握).*(?:效率低|慢|困难)/,
    painPoint: '学习效率低',
    category: 'efficiency',
    relatedSkills: ['pb_01', 'la_01'],
  },
  {
    pattern: /(?:信息|内容).*(?:太多|过载|整理)/,
    painPoint: '信息过载',
    category: 'efficiency',
    relatedSkills: ['pb_01', 'pb_11'],
  },
];

const LEARNING_GOAL_PATTERNS: Array<{
  pattern: RegExp;
  goal: string;
  domain: string;
}> = [
  {
    pattern: /(?:提高|提升|改善).*(?:写作|文档|邮件)/,
    goal: '提高写作效率',
    domain: 'work_writing',
  },
  {
    pattern: /(?:学会|掌握).*(?:数据分析|数据)/,
    goal: '掌握数据分析',
    domain: 'data_analysis',
  },
  {
    pattern: /(?:做|制作|生成).*(?:PPT|演示|汇报)/,
    goal: '提升PPT制作效率',
    domain: 'ppt_making',
  },
  {
    pattern: /(?:提高|提升).*(?:学习|效率)/,
    goal: '提高学习效率',
    domain: 'learning',
  },
  {
    pattern: /(?:自动化|批量|流程).*(?:工作|任务)/,
    goal: '实现工作自动化',
    domain: 'automation',
  },
  {
    pattern: /(?:学会|掌握).*(?:提示词|prompt)/,
    goal: '掌握提示词技巧',
    domain: 'prompting_basics',
  },
];

// ============================================
// Profile Extraction
// ============================================

export function extractProfileFromMessage(
  message: string,
  currentProfile: UserProfile['profile']
): ProfileInsight[] {
  const insights: ProfileInsight[] = [];
  const lowerMessage = message.toLowerCase();

  // Extract occupation
  for (const [occupation, keywords] of Object.entries(OCCUPATION_KEYWORDS)) {
    if (keywords.some(kw => lowerMessage.includes(kw))) {
      insights.push({
        type: 'occupation',
        value: occupation,
        confidence: 0.7,
        source: 'keyword_match',
      });
      break;
    }
  }

  // Extract pain points
  for (const { pattern, painPoint } of PAIN_POINT_PATTERNS) {
    if (pattern.test(message)) {
      insights.push({
        type: 'pain_point',
        value: painPoint,
        confidence: 0.8,
        source: 'pattern_match',
      });
    }
  }

  // Extract learning goals
  for (const { pattern, goal, domain } of LEARNING_GOAL_PATTERNS) {
    if (pattern.test(message)) {
      insights.push({
        type: 'goal',
        value: goal,
        confidence: 0.75,
        source: 'pattern_match',
      });

      insights.push({
        type: 'preference',
        value: domain,
        confidence: 0.6,
        source: 'inferred_from_goal',
      });
    }
  }

  // Extract experience indicators
  for (const [level, indicators] of Object.entries(AI_EXPERIENCE_INDICATORS)) {
    if (indicators.keywords.some(kw => lowerMessage.includes(kw))) {
      insights.push({
        type: 'experience',
        value: level,
        confidence: level === 'beginner' ? 0.9 : 0.7,
        source: 'keyword_match',
      });
      break;
    }
  }

  return insights;
}

// ============================================
// Pain Point Detection
// ============================================

export function detectPainPoints(
  messages: string[]
): PainPointDetection[] {
  const detections: PainPointDetection[] = [];
  const allText = messages.join(' ').toLowerCase();

  for (const { pattern, painPoint, category, relatedSkills } of PAIN_POINT_PATTERNS) {
    if (pattern.test(allText)) {
      // Calculate severity based on frequency and context
      const matchCount = (allText.match(pattern) || []).length;
      let severity: PainPointDetection['severity'] = 'medium';

      if (matchCount >= 2 || allText.includes('很') || allText.includes('非常')) {
        severity = 'high';
      } else if (allText.includes('有点') || allText.includes('稍微')) {
        severity = 'low';
      }

      detections.push({
        painPoint,
        category,
        severity,
        relatedSkills,
      });
    }
  }

  // Sort by severity
  const severityOrder = { high: 0, medium: 1, low: 2 };
  detections.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return detections;
}

// ============================================
// Experience Level Detection
// ============================================

export function inferExperienceLevel(
  messages: string[],
  currentLevel?: string
): ExperienceLevelIndicators {
  const allText = messages.join(' ').toLowerCase();
  const indicators: string[] = [];
  const levelScores: Record<string, number> = {
    beginner: 0,
    intermediate: 0,
    advanced: 0,
  };

  // Check keywords for each level
  for (const [level, levelIndicators] of Object.entries(AI_EXPERIENCE_INDICATORS)) {
    for (const keyword of levelIndicators.keywords) {
      if (allText.includes(keyword)) {
        levelScores[level] += 1;
        indicators.push(`使用词汇「${keyword}」`);
      }
    }

    // Check tool usage
    for (const tool of levelIndicators.toolUsage) {
      if (allText.includes(tool.toLowerCase())) {
        levelScores[level] += 2;
        indicators.push(`提到「${tool}」`);
      }
    }
  }

  // Determine the most likely level
  let maxLevel = 'beginner';
  let maxScore = 0;

  for (const [level, score] of Object.entries(levelScores)) {
    if (score > maxScore) {
      maxScore = score;
      maxLevel = level;
    }
  }

  // If no clear indicators, default to current level or beginner
  if (maxScore === 0) {
    maxLevel = currentLevel || 'beginner';
  }

  // Calculate confidence
  const totalScore = Object.values(levelScores).reduce((a, b) => a + b, 0);
  const confidence = totalScore > 0 ? (maxScore / totalScore) * 100 : 50;

  return {
    level: maxLevel as 'beginner' | 'intermediate' | 'advanced',
    indicators,
    confidence: Math.min(100, confidence),
  };
}

// ============================================
// Learning Path Suggestion
// ============================================

const LEARNING_PATHS: LearningPathSuggestion[] = [
  {
    pathId: 'foundation',
    name: 'AI基础入门',
    description: '建立正确的AI思维模型，掌握提示词基础',
    skills: ['pb_01', 'pb_02'],
    estimatedDays: 3,
    reason: '适合刚开始接触AI的学习者',
  },
  {
    pathId: 'writing_mastery',
    name: '写作效率提升',
    description: '用AI提升各类写作任务的效率和质量',
    skills: ['pb_01', 'pb_02', 'pb_03', 'ww_01', 'ww_02'],
    estimatedDays: 7,
    reason: '适合需要频繁进行写作工作的用户',
  },
  {
    pathId: 'data_analyst',
    name: '数据分析助手',
    description: '学会用AI处理和分析数据，生成洞察报告',
    skills: ['pb_01', 'pb_02', 'ds_01', 'ds_02'],
    estimatedDays: 7,
    reason: '适合需要处理数据和报表的用户',
  },
  {
    pathId: 'presentation_pro',
    name: 'PPT高效制作',
    description: '用AI快速生成专业的演示文稿',
    skills: ['pb_01', 'pb_02', 'pp_01', 'pp_02'],
    estimatedDays: 5,
    reason: '适合经常需要制作PPT的用户',
  },
  {
    pathId: 'learning_accelerator',
    name: '学习加速器',
    description: '用AI提高学习效率，快速掌握新知识',
    skills: ['pb_01', 'pb_02', 'la_01', 'la_02'],
    estimatedDays: 5,
    reason: '适合学生和终身学习者',
  },
  {
    pathId: 'automation_starter',
    name: '自动化入门',
    description: '了解如何用AI实现工作流程自动化',
    skills: ['pb_01', 'pb_02', 'pb_10', 'ac_01'],
    estimatedDays: 7,
    reason: '适合想要减少重复性工作的用户',
  },
  {
    pathId: 'advanced_prompting',
    name: '提示词进阶',
    description: '掌握高级提示词技巧，解锁AI的完整潜力',
    skills: ['pb_03', 'pb_04', 'pb_05', 'pb_06', 'pb_07'],
    estimatedDays: 10,
    reason: '适合有一定基础，想要进阶的用户',
  },
];

export function suggestLearningPath(
  userProfile: UserProfile,
  painPoints: PainPointDetection[]
): LearningPathSuggestion {
  // Calculate path scores based on user profile
  const pathScores: Record<string, number> = {};

  for (const path of LEARNING_PATHS) {
    let score = 0;

    // Score based on pain points
    for (const detection of painPoints) {
      const overlapSkills = detection.relatedSkills.filter(s => path.skills.includes(s));
      score += overlapSkills.length * 20;
    }

    // Score based on learning goals
    for (const goal of userProfile.profile.learning_goals || []) {
      if (path.name.includes(goal) || path.description.includes(goal)) {
        score += 15;
      }
    }

    // Score based on domain preferences
    for (const domain of userProfile.profile.preferred_domains || []) {
      if (path.pathId.includes(domain) || path.reason.includes(domain)) {
        score += 10;
      }
    }

    // Score based on experience level
    if (userProfile.profile.ai_experience === 'beginner' && path.pathId === 'foundation') {
      score += 30;
    }

    // Score based on available time
    if (userProfile.profile.available_time === '5min' && path.skills.length <= 2) {
      score += 10;
    }

    pathScores[path.pathId] = score;
  }

  // Find the best path
  let bestPath = LEARNING_PATHS[0];
  let bestScore = 0;

  for (const path of LEARNING_PATHS) {
    if ((pathScores[path.pathId] || 0) > bestScore) {
      bestScore = pathScores[path.pathId] || 0;
      bestPath = path;
    }
  }

  // Generate personalized reason
  let personalizedReason = bestPath.reason;
  if (painPoints.length > 0) {
    personalizedReason = `基于你的痛点「${painPoints[0].painPoint}」，${bestPath.reason}`;
  }

  return {
    ...bestPath,
    reason: personalizedReason,
  };
}

// ============================================
// Utility Functions
// ============================================

export function mergeProfileInsights(
  currentProfile: UserProfile['profile'],
  insights: ProfileInsight[]
): Partial<UserProfile['profile']> {
  const updates: Partial<UserProfile['profile']> = {};

  for (const insight of insights) {
    if (insight.confidence < 0.6) continue;

    switch (insight.type) {
      case 'occupation':
        if (!currentProfile.occupation) {
          updates.occupation = insight.value;
        }
        break;

      case 'experience':
        if (insight.confidence > 0.7) {
          updates.ai_experience = insight.value as UserProfile['profile']['ai_experience'];
        }
        break;

      case 'pain_point':
        if (!currentProfile.pain_points.includes(insight.value)) {
          updates.pain_points = [...currentProfile.pain_points, insight.value];
        }
        break;

      case 'goal':
        // Add to learning goals if not present
        const currentGoals = (currentProfile as any).learning_goals || [];
        if (!currentGoals.includes(insight.value)) {
          (updates as any).learning_goals = [...currentGoals, insight.value];
        }
        break;

      case 'preference':
        // Add to preferred domains if not present
        const currentDomains = (currentProfile as any).preferred_domains || [];
        if (!currentDomains.includes(insight.value)) {
          (updates as any).preferred_domains = [...currentDomains, insight.value];
        }
        break;
    }
  }

  return updates;
}

export function analyzeConversationTone(messages: string[]): {
  tone: 'formal' | 'casual' | 'urgent';
  engagement: 'high' | 'medium' | 'low';
} {
  const allText = messages.join(' ').toLowerCase();

  // Detect tone
  let tone: 'formal' | 'casual' | 'urgent' = 'casual';

  if (allText.includes('请') || allText.includes('您') || allText.includes('麻烦')) {
    tone = 'formal';
  }

  if (allText.includes('急') || allText.includes('马上') || allText.includes('快')) {
    tone = 'urgent';
  }

  // Detect engagement
  const questionCount = (allText.match(/[？?]/g) || []).length;
  const messageLength = messages.reduce((sum, m) => sum + m.length, 0);
  const avgMessageLength = messageLength / Math.max(1, messages.length);

  let engagement: 'high' | 'medium' | 'low' = 'medium';

  if (questionCount >= 3 && avgMessageLength > 30) {
    engagement = 'high';
  } else if (questionCount < 1 && avgMessageLength < 15) {
    engagement = 'low';
  }

  return { tone, engagement };
}

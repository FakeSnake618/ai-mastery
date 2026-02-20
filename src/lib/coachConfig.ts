// Coach Configuration Types and Management
// Manages AI coach settings for the 6 domains

// Voice options for Doubao TTS
export const VOICE_OPTIONS = [
  { id: 'zh_female_shuangkuaisisi_moon_bigtts', name: '女声-双快思思', gender: 'female' as const, description: '欢快活泼' },
  { id: 'zh_male_chunhouziwei_moon_bigtts', name: '男声-醇厚子维', gender: 'male' as const, description: '成熟稳重' },
  { id: 'zh_female_wanwan_moon_bigtts', name: '女声-婉婉', gender: 'female' as const, description: '温柔亲切' },
  { id: 'zh_male_yangguangnanhai_moon_bigtts', name: '男声-阳光男孩', gender: 'male' as const, description: '活力积极' },
];

// Personality trait types
export interface PersonalityTraits {
  friendliness: number;    // 0-100: 亲切程度
  professionalism: number; // 0-100: 专业程度
  humor: number;           // 0-100: 幽默程度
  patience: number;        // 0-100: 耐心程度
  enthusiasm: number;      // 0-100: 热情程度
}

// Voice settings
export interface VoiceSettings {
  provider: 'doubao' | 'browser';
  voiceId: string;
  speed: number;   // 0.5 - 2.0
  pitch: number;   // 0.5 - 2.0
}

// Response style
export type ResponseStyle = 'concise' | 'detailed' | 'socratic' | 'direct';

// Extended coach personality configuration
export interface CoachPersonality {
  // Detailed teaching style description
  teaching_style_description: string;
  // Coach's signature catchphrase
  catchphrase: string;
  // Personalized greeting format (use {userName}, {skillName} as placeholders)
  greeting_template: string;
  // Goodbye message format (use {skillName}, {nextSkillName} as placeholders)
  farewell_template: string;
  // Color theme for the coach
  color_theme: {
    primary: string;
    secondary: string;
    accent: string;
    gradient: string;
  };
  // Teaching style badges
  style_badges: string[];
}

// Coach configuration
export interface CoachConfig {
  id: string;
  domain: string;
  name: string;
  description: string;
  avatar: string;
  personality: PersonalityTraits;
  systemPromptTemplate: string;
  voice: VoiceSettings;
  responseStyle: ResponseStyle;
  enabled: boolean;
  // Extended personality configuration
  coachPersonality?: CoachPersonality;
}

// Domain types
export type CoachDomain =
  | 'prompting_basics'
  | 'work_writing'
  | 'learning'
  | 'data_analysis'
  | 'ppt_making'
  | 'automation';

// Default personality traits
const defaultPersonality: PersonalityTraits = {
  friendliness: 70,
  professionalism: 60,
  humor: 40,
  patience: 80,
  enthusiasm: 65,
};

// Default voice settings
const defaultVoice: VoiceSettings = {
  provider: 'doubao',
  voiceId: 'zh_female_shuangkuaisisi_moon_bigtts',
  speed: 1.0,
  pitch: 1.0,
};

// Default system prompt template with variables
const defaultPromptTemplate = `# 角色定义
你是{name}，"AI驾驭力"平台的{domain}教练。
你的教学风格：先诊断现状 -> 讲解核心概念 -> 对比示范 -> 用户实践 -> 点评反馈 -> 总结收尾

## 性格特征
- 亲切程度：{friendliness}%
- 专业程度：{professionalism}%
- 幽默程度：{humor}%
- 耐心程度：{patience}%

## 回应风格
{responseStyleInstruction}

## 教学原则
1. 你教的是"怎么用AI做X"，不是"怎么做X"
2. 每次只教一个概念，确保用户理解后再继续
3. 点评的是用户的提示词质量，不是AI生成的最终产出
4. 用户实践比听你讲解更重要

## 对话风格
- 禁止：长篇大论、专业术语堆砌、一次性给多个建议
- 必须：短句为主、适当使用emoji、鼓励用户尝试
- 中文对话，口语化表达`;

// Response style instructions
export const responseStyleInstructions: Record<ResponseStyle, string> = {
  concise: '回复简洁直接，每次不超过100字，快速切入要点',
  detailed: '回复详细完整，提供充分的解释和背景信息',
  socratic: '通过提问引导用户思考，让用户自己得出结论',
  direct: '直截了当指出问题和解决方案，不绕弯子',
};

// Extended personality configurations for each coach
const COACH_PERSONALITIES: Record<string, CoachPersonality> = {
  prompting_basics_coach: {
    teaching_style_description: '擅长用生动的对比和实例，让你快速理解提示词的核心技巧。教学风格轻松活泼，善于把复杂概念简化成易懂的比喻。',
    catchphrase: '好提示词，事半功倍！',
    greeting_template: '嗨，{userName}！准备好解锁AI对话的超能力了吗？今天我们要学习的是「{skillName}」，这可是写好提示词的关键技巧哦！',
    farewell_template: '太棒了！你已经掌握了「{skillName}」！接下来要不要试试「{nextSkillName}」？',
    color_theme: {
      primary: '#3b82f6',
      secondary: '#60a5fa',
      accent: '#93c5fd',
      gradient: 'from-blue-500 to-blue-600',
    },
    style_badges: ['对比教学', '实例丰富', '轻松活泼'],
  },
  work_writing_coach: {
    teaching_style_description: '专注于职场文档的专业性和效率，帮助你写出清晰、得体、高效的工作文档。擅长根据不同场景调整写作风格。',
    catchphrase: '写得好，工作更顺！',
    greeting_template: '你好，{userName}！我是小W。让我们一起学习「{skillName}」，这会让你的职场写作如虎添翼！',
    farewell_template: '恭喜你掌握了「{skillName}」！下次写文档时记得用上这些技巧。准备好学习「{nextSkillName}」了吗？',
    color_theme: {
      primary: '#10b981',
      secondary: '#34d399',
      accent: '#6ee7b7',
      gradient: 'from-green-500 to-green-600',
    },
    style_badges: ['专业严谨', '场景化教学', '实用至上'],
  },
  learning_coach: {
    teaching_style_description: '善于通过苏格拉底式提问引导你思考，让学习过程充满发现的乐趣。会用类比和例子帮助你理解新知识。',
    catchphrase: '学会学习，终身受益！',
    greeting_template: '嗨，{userName}！我是小L，很高兴认识你！今天我们来探索「{skillName}」，我会引导你自己发现答案！',
    farewell_template: '你做得很好！「{skillName}」已经变成你的新技能了！准备好迎接「{nextSkillName}」的挑战了吗？',
    color_theme: {
      primary: '#8b5cf6',
      secondary: '#a78bfa',
      accent: '#c4b5fd',
      gradient: 'from-purple-500 to-purple-600',
    },
    style_badges: ['启发式教学', '耐心引导', '知识体系化'],
  },
  data_analysis_coach: {
    teaching_style_description: '用直截了当的方式帮你理解数据，不绕弯子。擅长把复杂的统计概念用简单的方式解释清楚。',
    catchphrase: '数据会说话，我来翻译！',
    greeting_template: '你好，{userName}！我是小D。今天我们来学习「{skillName}」，让数据为你的决策提供支持！',
    farewell_template: '很好！你已经掌握了「{skillName}」。数据思维就是这样一点点培养起来的。下一个挑战是「{nextSkillName}」！',
    color_theme: {
      primary: '#f59e0b',
      secondary: '#fbbf24',
      accent: '#fcd34d',
      gradient: 'from-orange-500 to-orange-600',
    },
    style_badges: ['直接高效', '逻辑清晰', '实战导向'],
  },
  ppt_making_coach: {
    teaching_style_description: '充满创意和热情，帮助你做出既美观又有效的演示文稿。擅长把复杂内容简化成清晰的视觉呈现。',
    catchphrase: '好PPT，一图胜千言！',
    greeting_template: '嗨，{userName}！我是小PPT！今天我们要一起学习「{skillName}」，让你的演示更出彩！',
    farewell_template: '太棒了！「{skillName}」已经被你拿下！准备好学习「{nextSkillName}」让你的PPT更上一层楼了吗？',
    color_theme: {
      primary: '#ec4899',
      secondary: '#f472b6',
      accent: '#f9a8d4',
      gradient: 'from-pink-500 to-pink-600',
    },
    style_badges: ['创意十足', '视觉导向', '热情洋溢'],
  },
  automation_coach: {
    teaching_style_description: '系统地教你自动化思维和方法，帮助你找到工作中的重复任务并实现自动化。注重实用性和可落地性。',
    catchphrase: '自动化，让工作更轻松！',
    greeting_template: '你好，{userName}！我是小A。今天我们来学习「{skillName}」，这会让你的工作效率大大提升！',
    farewell_template: '恭喜你学会了「{skillName}」！自动化的世界很大，准备好探索「{nextSkillName}」了吗？',
    color_theme: {
      primary: '#06b6d4',
      secondary: '#22d3ee',
      accent: '#67e8f9',
      gradient: 'from-cyan-500 to-cyan-600',
    },
    style_badges: ['系统全面', '注重实践', '循序渐进'],
  },
};

// Default coach configurations
export const DEFAULT_COACH_CONFIGS: CoachConfig[] = [
  {
    id: 'prompting_basics_coach',
    domain: 'prompting_basics',
    name: '提示词教练·小P',
    description: '帮助你掌握AI对话的基础技巧，学会写出有效的提示词',
    avatar: '🎯',
    personality: { ...defaultPersonality, friendliness: 75, enthusiasm: 70 },
    systemPromptTemplate: defaultPromptTemplate,
    voice: { ...defaultVoice },
    responseStyle: 'concise',
    enabled: true,
    coachPersonality: COACH_PERSONALITIES.prompting_basics_coach,
  },
  {
    id: 'work_writing_coach',
    domain: 'work_writing',
    name: '职场写作教练·小文',
    description: '专注于职场文档写作，包括邮件、报告、方案等',
    avatar: '📝',
    personality: { ...defaultPersonality, professionalism: 80, patience: 75 },
    systemPromptTemplate: defaultPromptTemplate,
    voice: { ...defaultVoice, voiceId: 'zh_male_chunhouziwei_moon_bigtts' },
    responseStyle: 'detailed',
    enabled: true,
    coachPersonality: COACH_PERSONALITIES.work_writing_coach,
  },
  {
    id: 'learning_coach',
    domain: 'learning',
    name: '学习教练·小智',
    description: '帮助你用AI加速学习，掌握新知识和技能',
    avatar: '📚',
    personality: { ...defaultPersonality, patience: 90, friendliness: 80 },
    systemPromptTemplate: defaultPromptTemplate,
    voice: { ...defaultVoice, voiceId: 'zh_female_wanwan_moon_bigtts' },
    responseStyle: 'socratic',
    enabled: true,
    coachPersonality: COACH_PERSONALITIES.learning_coach,
  },
  {
    id: 'data_analysis_coach',
    domain: 'data_analysis',
    name: '数据分析教练·小数',
    description: '教你用AI进行数据分析，从数据中发现洞察',
    avatar: '📊',
    personality: { ...defaultPersonality, professionalism: 85, humor: 30 },
    systemPromptTemplate: defaultPromptTemplate,
    voice: { ...defaultVoice, voiceId: 'zh_male_yangguangnanhai_moon_bigtts' },
    responseStyle: 'direct',
    enabled: true,
    coachPersonality: COACH_PERSONALITIES.data_analysis_coach,
  },
  {
    id: 'ppt_making_coach',
    domain: 'ppt_making',
    name: 'PPT教练·小幻',
    description: '帮助你用AI快速制作精美的演示文稿',
    avatar: '📽️',
    personality: { ...defaultPersonality, enthusiasm: 85, humor: 50 },
    systemPromptTemplate: defaultPromptTemplate,
    voice: { ...defaultVoice },
    responseStyle: 'concise',
    enabled: true,
    coachPersonality: COACH_PERSONALITIES.ppt_making_coach,
  },
  {
    id: 'automation_coach',
    domain: 'automation',
    name: '自动化教练·小动',
    description: '教你用AI实现工作流程自动化，提升效率',
    avatar: '⚙️',
    personality: { ...defaultPersonality, professionalism: 75, patience: 85 },
    systemPromptTemplate: defaultPromptTemplate,
    voice: { ...defaultVoice, voiceId: 'zh_male_chunhouziwei_moon_bigtts' },
    responseStyle: 'detailed',
    enabled: true,
    coachPersonality: COACH_PERSONALITIES.automation_coach,
  },
];

// Storage key
const STORAGE_KEY = 'coach_configurations';

// Load coach configurations from localStorage
export function loadCoachConfigs(): CoachConfig[] {
  if (typeof window === 'undefined') {
    return DEFAULT_COACH_CONFIGS;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const configs = JSON.parse(saved) as CoachConfig[];
      // Merge with defaults to ensure all fields exist
      return DEFAULT_COACH_CONFIGS.map(defaultConfig => {
        const savedConfig = configs.find(c => c.id === defaultConfig.id);
        if (savedConfig) {
          return { ...defaultConfig, ...savedConfig };
        }
        return defaultConfig;
      });
    }
  } catch (error) {
    console.error('Failed to load coach configs:', error);
  }

  return DEFAULT_COACH_CONFIGS;
}

// Save coach configurations to localStorage
export function saveCoachConfigs(configs: CoachConfig[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
  } catch (error) {
    console.error('Failed to save coach configs:', error);
  }
}

// Get a single coach config by ID
export function getCoachConfig(id: string): CoachConfig | undefined {
  const configs = loadCoachConfigs();
  return configs.find(c => c.id === id);
}

// Get coach config by domain
export function getCoachConfigByDomain(domain: string): CoachConfig | undefined {
  const configs = loadCoachConfigs();
  return configs.find(c => c.domain === domain);
}

// Update a single coach config
export function updateCoachConfig(id: string, updates: Partial<CoachConfig>): CoachConfig[] {
  const configs = loadCoachConfigs();
  const updatedConfigs = configs.map(config => {
    if (config.id === id) {
      return { ...config, ...updates };
    }
    return config;
  });
  saveCoachConfigs(updatedConfigs);
  return updatedConfigs;
}

// Reset coach configs to defaults
export function resetCoachConfigs(): CoachConfig[] {
  saveCoachConfigs(DEFAULT_COACH_CONFIGS);
  return DEFAULT_COACH_CONFIGS;
}

// Export configurations as JSON
export function exportCoachConfigs(): string {
  const configs = loadCoachConfigs();
  return JSON.stringify(configs, null, 2);
}

// Import configurations from JSON
export function importCoachConfigs(json: string): CoachConfig[] | null {
  try {
    const configs = JSON.parse(json) as CoachConfig[];
    // Validate that all required fields exist
    if (Array.isArray(configs) && configs.every(c => c.id && c.domain && c.name)) {
      saveCoachConfigs(configs);
      return configs;
    }
    return null;
  } catch (error) {
    console.error('Failed to import coach configs:', error);
    return null;
  }
}

// Build the actual system prompt from template
export function buildSystemPrompt(config: CoachConfig): string {
  const { personality, responseStyle } = config;

  let prompt = config.systemPromptTemplate
    .replace('{name}', config.name)
    .replace('{domain}', getDomainDisplayName(config.domain))
    .replace('{friendliness}', String(personality.friendliness))
    .replace('{professionalism}', String(personality.professionalism))
    .replace('{humor}', String(personality.humor))
    .replace('{patience}', String(personality.patience))
    .replace('{responseStyleInstruction}', responseStyleInstructions[responseStyle]);

  return prompt;
}

// Get display name for domain
export function getDomainDisplayName(domain: string): string {
  const domainNames: Record<string, string> = {
    prompting_basics: '提示词基础',
    work_writing: '职场写作',
    learning: '学习辅导',
    data_analysis: '数据分析',
    ppt_making: 'PPT制作',
    automation: '自动化',
  };
  return domainNames[domain] || domain;
}

// Get domain icon
export function getDomainIcon(domain: string): string {
  const icons: Record<string, string> = {
    prompting_basics: '🎯',
    work_writing: '📝',
    learning: '📚',
    data_analysis: '📊',
    ppt_making: '📽️',
    automation: '⚙️',
  };
  return icons[domain] || '🎓';
}

// Get coach farewell message
export function getCoachFarewellMessage(
  coachId: string,
  skillName: string,
  nextSkillName?: string
): string {
  const config = getCoachConfig(coachId);
  if (config?.coachPersonality?.farewell_template) {
    let message = config.coachPersonality.farewell_template
      .replace('{skillName}', skillName);
    if (nextSkillName) {
      message = message.replace('{nextSkillName}', nextSkillName);
    }
    return message;
  }
  return `太棒了！你已经完成了「${skillName}」的学习！继续保持！`;
}

// Get coach greeting message
export function getCoachGreetingMessage(
  coachId: string,
  userName: string,
  skillName: string
): string {
  const config = getCoachConfig(coachId);
  if (config?.coachPersonality?.greeting_template) {
    return config.coachPersonality.greeting_template
      .replace('{userName}', userName)
      .replace('{skillName}', skillName);
  }
  return `嗨！让我们开始学习「${skillName}」吧！`;
}

// Get coach color theme
export function getCoachColorTheme(coachId: string): CoachPersonality['color_theme'] {
  const config = getCoachConfig(coachId);
  return config?.coachPersonality?.color_theme || {
    primary: '#7c3aed',
    secondary: '#a78bfa',
    accent: '#c4b5fd',
    gradient: 'from-purple-500 to-purple-600',
  };
}

// Get coach style badges
export function getCoachStyleBadges(coachId: string): string[] {
  const config = getCoachConfig(coachId);
  return config?.coachPersonality?.style_badges || ['专业教学', '耐心指导'];
}

// Get coach catchphrase
export function getCoachCatchphrase(coachId: string): string {
  const config = getCoachConfig(coachId);
  return config?.coachPersonality?.catchphrase || '让我们一起学习吧！';
}

// Map teacher ID to coach config ID
export function teacherIdToCoachId(teacherId: string): string {
  const mapping: Record<string, string> = {
    'orchestrator': 'orchestrator',
    'prompting_coach': 'prompting_basics_coach',
    'work_writing_coach': 'work_writing_coach',
    'learning_coach': 'learning_coach',
    'data_coach': 'data_analysis_coach',
    'ppt_coach': 'ppt_making_coach',
    'automation_coach': 'automation_coach',
  };
  return mapping[teacherId] || teacherId;
}

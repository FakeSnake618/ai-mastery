// ============================================
// 用户意图分类器
// User Intent Classifier
// ============================================

export type IntentType =
  | 'greeting'        // 问候
  | 'curiosity'       // 好奇心/询问能力
  | 'need'             // 明确需求
  | 'help_request'    // 请求帮助/学习
  | 'pain_point'      // 表达痛点
  | 'skill_query'     // 查询技能
  | 'demo_request'    // 请求演示
  | 'practice_want'   // 想练习
  | 'feedback_ask'    // 请求反馈
  | 'confusion'       // 困惑/不懂
  | 'frustration'     // 沮丧/不满
  | 'off_topic'       // 离线话题
  | 'technical_issue' // 技术问题
  | 'meta_question'   // 元问题(关于AI)
  | 'silence'         // 沉默/无输入
  | 'unknown';        // 未知

export interface IntentResult {
  intent: IntentType;
  confidence: number;      // 0-1
  matchedKeywords: string[];
  extractedEntities: {
    domains?: string[];
    skills?: string[];
    emotions?: string[];
    timeIndicators?: string[];
  };
  suggestedResponse: string;
}

// ============================================
// 意图配置
// ============================================

const INTENT_PATTERNS: Record<IntentType, {
  keywords: string[];
  patterns: RegExp[];
  priority: number;
  response: string;
}> = {
  greeting: {
    keywords: ['你好', '嗨', 'hi', 'hello', '您好', 'hey', '哈喽', '早上好', '晚上好', '晚安', '您好'],
    patterns: [/^(你好|嗨|hi|hello|hey|哈喽)$/i],
    priority: 10,
    response: 'greeting',
  },

  // 新增：好奇心 - 询问AI能做什么
  curiosity: {
    keywords: ['能教什么', '有什么可以学', '有哪些', '学什么', '能做什么', '有什么', '好奇', '想了解下', '想看看'],
    patterns: [/(能|可)(以|以)?教?什么/i, /(有什么|有哪些).*(可以|能)(学|做)/i, /^我想?(了解|看看|知道)/i],
    priority: 9,
    response: 'introduce',
  },

  // 新增：明确需求 - 用户说想做什么
  need: {
    keywords: ['想做', '我要', '帮我', '想学', '想用', '学做', '做ppt', '写邮件', '做图表', '数据分析'],
    patterns: [/(我想|我要|帮我).*(做|学|写|用)/i, /.*(ppt|PPT)/i],
    priority: 9,
    response: 'confirm_need',
  },

  help_request: {
    keywords: ['帮', '教', '学', '想学习', '如何', '怎么', '怎样', '开始', '入门', '零基础', '小白', '提升'],
    patterns: [/(我想)?(学习|了解|掌握|提高).*(AI|prompt|提示词)/i, /^(如何|怎么|怎样)/i, /从零开始/i],
    priority: 8,
    response: 'help',
  },

  pain_point: {
    keywords: ['累', '慢', '效率低', '太慢', '太难', '头疼', '麻烦', '耗时', '写不好', '不会', '做不来', '压力大', '焦虑', '烦恼', '不顺手', '搞不定'],
    patterns: [/(效率|速度|质量).*(低|差|慢|不好)/i, /(太|很|非常|实在).*(难|累|烦|慢|糟)/i, /不会(写|做|用)/i, /.*太.*了/i],
    priority: 8,
    response: 'empathize',
  },

  skill_query: {
    keywords: ['什么是', '技能', '能力', '课程', '内容', '学什么', '有哪些', '能教什么', '知识'],
    patterns: [/什么是.*(提示词|prompt|AI)/i, /(有哪些|有什么).*(技能|课程|能力)/i, /可以学.*(什么|哪些)/i],
    priority: 7,
    response: 'explain',
  },

  demo_request: {
    keywords: ['演示', '例子', '看看', '展示', '给我看', '案例', 'sample', 'example'],
    patterns: [/(给我)?(演示|展示|看看|举例).*(一下|吗)/i, /^(演示|展示|举例)/i],
    priority: 6,
    response: 'demo',
  },

  practice_want: {
    keywords: ['试试', '我要练习', '想练习', '动手', '实操', '实践', '做一下', '试试看'],
    patterns: [/(想|要|让我).*(练习|试试|动手|实践)/i, /^(试试|动手|实践)/i],
    priority: 6,
    response: 'practice',
  },

  feedback_ask: {
    keywords: ['评价', '怎么样', '看我', '如何', '评价一下', '给点意见', '反馈', '建议'],
    patterns: [/(评价|看看|给点).*(我|的|这)/i, /^(怎么样|如何)/i, /(觉得|感觉).*(怎样|如何)/i],
    priority: 5,
    response: 'feedback',
  },

  confusion: {
    keywords: ['不懂', '不清楚', '什么是', '什么意思', '不太理解', '迷惑', '晕', '复杂', '复杂'],
    patterns: [/(不懂|不清楚|不明白|不理解|什么是).*/i, /^(什|怎).*意思/i, /太.*(复杂|难|晕)/i],
    priority: 5,
    response: 'clarify',
  },

  frustration: {
    keywords: ['生气', '不满', '太差', '垃圾', '没用', '失望', '糟糕', '烦死了', '受够了'],
    patterns: [/(生气|不满|失望|烦|受够了|垃圾|没用)/i, /^(太|真).*(差|烂|糟)/i],
    priority: 10, // 最高优先级
    response: 'apology',
  },

  off_topic: {
    keywords: ['天气', '新闻', '今天', '吃了吗', '聊聊', '休息', '随便', '天气'],
    patterns: [/^(今天|天气|新闻|吃了吗|聊聊|随便)/i, /(天气|新闻|股票|球赛)/i],
    priority: 1,
    response: 'graceful_redirect',
  },

  technical_issue: {
    keywords: ['坏了', '不行', '错误', 'bug', 'Error', '闪退', '卡', '加载', '网络', '失败'],
    patterns: [/(系统|页面|应用|网站).*(问题|故障|坏|不行)/i, /Error|Bug/i, /^(加载|卡|慢|闪)/i],
    priority: 9,
    response: 'technical_help',
  },

  meta_question: {
    keywords: ['你是谁', '你怎么', '你是什么', '谁创造的', '你怎么想', '你有意识', 'AI'],
    patterns: [/^(你|AI).*(是谁|怎么|什么)/i, /谁创造.*你/i, /你有.*(意识|感情|思想)/i],
    priority: 3,
    response: 'meta',
  },

  silence: {
    keywords: [],
    patterns: [/^$/],
    priority: 0,
    response: 'prompt',
  },

  unknown: {
    keywords: [],
    patterns: [],
    priority: 0,
    response: 'clarify',
  },
};

// ============================================
// 领域和技能关键词映射
// ============================================

const DOMAIN_KEYWORDS: Record<string, string[]> = {
  work_writing: ['邮件', '报告', '文档', '写作', '文稿', '职场', '工作', '办公'],
  data_analysis: ['数据', '分析', '图表', 'Excel', '表格', '统计', '可视化'],
  ppt_making: ['PPT', '演示', '幻灯片', '汇报', '演讲', '制作'],
  learning: ['学习', '考试', '笔记', '阅读', '理解', '记忆', '学业'],
  automation: ['自动化', '批量', '重复', '效率', '流程', '脚本', '整理'],
  prompting_basics: ['提示词', 'prompt', '提问', '问', '对话', '聊天'],
};

const SKILL_KEYWORDS: Record<string, string[]> = {
  pb_01: ['思维', '模型', 'AI怎么想', '原理'],
  pb_02: ['四要素', '要素', '结构'],
  pb_03: ['角色', '设定', '背景'],
  pb_04: ['约束', '格式', '限制'],
  pb_05: ['示例', 'few-shot', '例子'],
  pb_06: ['迭代', '对话', '轮次'],
  ww_01: ['表达', '理清', '思路'],
  ds_01: ['数据', '解读', '基础'],
  pp_01: ['大纲', '生成', 'PPT'],
};

// 情感关键词
const EMOTION_KEYWORDS = {
  positive: ['开心', '高兴', '满意', '不错', '好', '棒', '赞', '喜欢'],
  negative: ['生气', '不满', '失望', '沮丧', '难过', '郁闷', '烦', '累', '压力'],
  neutral: ['一般', '普通', '正常', '还行'],
  urgent: ['急', '赶紧', '马上', '立刻', ' deadline', '截止'],
};

// ============================================
// 分类函数
// ============================================

export function classifyIntent(userInput: string): IntentResult {
  if (!userInput || userInput.trim() === '') {
    return {
      intent: 'silence',
      confidence: 1,
      matchedKeywords: [],
      extractedEntities: {},
      suggestedResponse: 'prompt',
    };
  }

  const input = userInput.trim().toLowerCase();
  const inputLower = userInput.trim();

  let bestMatch: IntentType = 'unknown';
  let bestConfidence = 0;
  const allMatchedKeywords: string[] = [];

  // 按优先级遍历所有意图
  const sortedIntents = (Object.keys(INTENT_PATTERNS) as IntentType[])
    .filter(i => i !== 'silence' && i !== 'unknown')
    .sort((a, b) => INTENT_PATTERNS[b].priority - INTENT_PATTERNS[a].priority);

  for (const intentType of sortedIntents) {
    const config = INTENT_PATTERNS[intentType];
    let matched = false;
    let confidence = 0;

    // 检查关键词匹配
    for (const keyword of config.keywords) {
      if (inputLower.includes(keyword)) {
        matched = true;
        allMatchedKeywords.push(keyword);
        confidence += 0.3;
      }
    }

    // 检查正则匹配
    for (const pattern of config.patterns) {
      if (pattern.test(inputLower)) {
        matched = true;
        confidence += 0.5;
      }
    }

    // 更新最佳匹配
    if (matched && confidence > bestConfidence) {
      bestConfidence = Math.min(confidence, 1);
      bestMatch = intentType;
    }
  }

  // 如果没有匹配，返回 unknown
  if (bestConfidence === 0) {
    // 尝试提取实体
    const entities = extractEntities(userInput);

    // 检查是否包含学习意图（即使没有明确关键词）
    if (entities.domains && entities.domains.length > 0) {
      return {
        intent: 'help_request',
        confidence: 0.5,
        matchedKeywords: [],
        extractedEntities: entities,
        suggestedResponse: 'help',
      };
    }

    return {
      intent: 'unknown',
      confidence: 0.3,
      matchedKeywords: [],
      extractedEntities: extractEntities(userInput),
      suggestedResponse: 'clarify',
    };
  }

  // 返回结果
  return {
    intent: bestMatch,
    confidence: Math.max(bestConfidence, 0.5),
    matchedKeywords: [...new Set(allMatchedKeywords)],
    extractedEntities: extractEntities(userInput),
    suggestedResponse: INTENT_PATTERNS[bestMatch].response,
  };
}

// ============================================
// 实体提取
// ============================================

function extractEntities(input: string) {
  const entities: IntentResult['extractedEntities'] = {};

  // 提取领域
  const domains: string[] = [];
  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    for (const keyword of keywords) {
      if (input.includes(keyword)) {
        domains.push(domain);
        break;
      }
    }
  }
  if (domains.length > 0) entities.domains = domains;

  // 提取技能
  const skills: string[] = [];
  for (const [skill, keywords] of Object.entries(SKILL_KEYWORDS)) {
    for (const keyword of keywords) {
      if (input.includes(keyword)) {
        skills.push(skill);
        break;
      }
    }
  }
  if (skills.length > 0) entities.skills = skills;

  // 提取情感
  const emotions: string[] = [];
  for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    for (const keyword of keywords) {
      if (input.includes(keyword)) {
        emotions.push(emotion);
        break;
      }
    }
  }
  if (emotions.length > 0) entities.emotions = emotions;

  // 提取时间指示
  const timeIndicators: string[] = [];
  const timePatterns = [
    { pattern: /现在|此刻|目前/, value: 'now' },
    { pattern: /今天|今日/, value: 'today' },
    { pattern: /明天|明日/, value: 'tomorrow' },
    { pattern: /这周|本周/, value: 'this_week' },
    { pattern: /有空|有时间/, value: 'available' },
  ];
  for (const { pattern, value } of timePatterns) {
    if (pattern.test(input)) {
      timeIndicators.push(value);
    }
  }
  if (timeIndicators.length > 0) entities.timeIndicators = timeIndicators;

  return entities;
}

// ============================================
// 批量分类（用于历史消息）
// ============================================

export function classifyConversationIntents(
  messages: Array<{ role: string; content: string }>
): IntentResult[] {
  return messages
    .filter(m => m.role === 'user')
    .map(m => classifyIntent(m.content));
}

// ============================================
// 辅助函数：获取意图的中文名称
// ============================================

export function getIntentName(intent: IntentType): string {
  const names: Partial<Record<IntentType, string>> = {
    greeting: '问候',
    curiosity: '好奇心',
    need: '明确需求',
    help_request: '请求帮助',
    pain_point: '表达痛点',
    skill_query: '查询技能',
    demo_request: '请求演示',
    practice_want: '想练习',
    feedback_ask: '请求反馈',
    confusion: '困惑',
    frustration: '沮丧',
    off_topic: '离线话题',
    technical_issue: '技术问题',
    meta_question: '元问题',
    silence: '沉默',
    unknown: '未知',
  };
  return names[intent] || '未知';
}

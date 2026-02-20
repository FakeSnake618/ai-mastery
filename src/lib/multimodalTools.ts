/**
 * Multimodal Tools Integration for AI Mastery Teaching Flow
 *
 * This module provides tool detection and preparation functions for
 * charts, PPT, and code sandbox components that integrate naturally
 * into the teaching experience.
 */

// ============================================
// Types
// ============================================

export type MultimodalToolType = 'chart' | 'ppt' | 'code' | 'none';

export interface ChartToolData {
  data: Array<{ name: string; value?: number; [key: string]: string | number | undefined }>;
  title?: string;
  subtitle?: string;
  chartType?: 'bar' | 'line' | 'pie' | 'area';
  xAxisLabel?: string;
  yAxisLabel?: string;
}

export interface PPTToolData {
  topic: string;
  slides: Array<{
    type: 'title' | 'bullets' | 'two-column';
    title: string;
    subtitle?: string;
    content?: string[];
    leftContent?: string[];
    rightContent?: string[];
  }>;
  theme?: 'professional' | 'creative' | 'minimal';
}

export interface CodeToolData {
  code: string;
  language: 'javascript' | 'python';
  title?: string;
  expectedOutput?: string;
  description?: string;
}

export interface ToolCommand {
  type: MultimodalToolType;
  data: ChartToolData | PPTToolData | CodeToolData | null;
}

// ============================================
// Tool Detection
// ============================================

// Domain to tool mapping
const DOMAIN_TOOL_MAP: Record<string, MultimodalToolType> = {
  data_analysis: 'chart',      // ds_* skills
  ppt_making: 'ppt',           // pp_* skills
  automation: 'code',          // ac_* skills
  prompting_basics: 'none',    // pb_* skills
  work_writing: 'none',        // ww_* skills
  learning: 'none',            // la_* skills
};

// Skill ID prefix to tool mapping
const SKILL_PREFIX_TOOL_MAP: Record<string, MultimodalToolType> = {
  ds_: 'chart',
  pp_: 'ppt',
  ac_: 'code',
  pb_: 'none',
  ww_: 'none',
  la_: 'none',
};

/**
 * Detect which multimodal tool is required based on skill ID
 * @param skillId - The skill identifier (e.g., 'ds_05', 'pp_11', 'ac_03')
 * @returns The type of tool needed
 */
export function detectRequiredTool(skillId: string): MultimodalToolType {
  // Check skill prefix first
  for (const [prefix, tool] of Object.entries(SKILL_PREFIX_TOOL_MAP)) {
    if (skillId.startsWith(prefix)) {
      return tool;
    }
  }

  // Fallback: extract domain from skill ID and check domain map
  // This handles cases where skill ID format might vary

  return 'none';
}

/**
 * Get the domain from a skill ID
 * @param skillId - The skill identifier
 * @returns The domain name
 */
export function getSkillDomain(skillId: string): string {
  if (skillId.startsWith('ds_')) return 'data_analysis';
  if (skillId.startsWith('pp_')) return 'ppt_making';
  if (skillId.startsWith('ac_')) return 'automation';
  if (skillId.startsWith('pb_')) return 'prompting_basics';
  if (skillId.startsWith('ww_')) return 'work_writing';
  if (skillId.startsWith('la_')) return 'learning';
  return 'unknown';
}

// ============================================
// Chart Data Preparation
// ============================================

/**
 * Sample chart data for different skill contexts
 */
export const SAMPLE_CHART_DATA: Record<string, ChartToolData> = {
  ds_01: {
    data: [
      { name: 'Q1', value: 120 },
      { name: 'Q2', value: 180 },
      { name: 'Q3', value: 150 },
      { name: 'Q4', value: 220 },
    ],
    title: 'Quarterly Sales Data',
    chartType: 'bar',
    xAxisLabel: 'Quarter',
    yAxisLabel: 'Sales ($K)',
  },
  ds_05: {
    data: [
      { name: '响应时间', value: 2.5 },
      { name: '解决率', value: 85 },
      { name: '客户满意度', value: 92 },
      { name: '首次解决率', value: 78 },
    ],
    title: '客服KPI看板',
    chartType: 'bar',
    xAxisLabel: '指标',
    yAxisLabel: '数值',
  },
};

/**
 * Prepare data for chart generation
 * @param data - Raw data or skill ID to generate sample data
 * @returns Prepared chart data
 */
export function prepareChartData(data: ChartToolData | string): ChartToolData {
  // If string, treat as skill ID and get sample data
  if (typeof data === 'string') {
    return SAMPLE_CHART_DATA[data] || {
      data: [
        { name: '示例1', value: 30 },
        { name: '示例2', value: 50 },
        { name: '示例3', value: 40 },
      ],
      title: '示例数据',
      chartType: 'bar',
    };
  }

  // Validate and normalize the data
  const chartData: ChartToolData = {
    data: data.data || [],
    title: data.title,
    subtitle: data.subtitle,
    chartType: data.chartType || 'bar',
    xAxisLabel: data.xAxisLabel,
    yAxisLabel: data.yAxisLabel,
  };

  return chartData;
}

// ============================================
// PPT Content Preparation
// ============================================

/**
 * Sample PPT templates for different skill contexts
 */
export const SAMPLE_PPT_TEMPLATES: Record<string, PPTToolData> = {
  pp_01: {
    topic: '项目汇报大纲',
    slides: [
      { type: 'title', title: '项目汇报', subtitle: ' Generated by AI Mastery' },
      {
        type: 'bullets',
        title: '项目背景',
        content: ['项目启动时间', '目标与范围', '关键干系人', '预期成果'],
      },
      {
        type: 'bullets',
        title: '进展情况',
        content: ['已完成工作', '当前阶段', '下一步计划'],
      },
      {
        type: 'bullets',
        title: '总结',
        content: ['关键成果', '经验教训', '下一步行动'],
      },
    ],
    theme: 'professional',
  },
  pp_11: {
    topic: '动画设计方案',
    slides: [
      { type: 'title', title: '动画设计方案', subtitle: 'PPT动画设计指南' },
      {
        type: 'bullets',
        title: '动画原则',
        content: ['服务内容、不喧宾夺主', '保持一致性', '控制节奏', '强调重点'],
      },
      {
        type: 'two-column',
        title: '动画类型对比',
        leftContent: ['淡入 - 温和', '飞入 - 动感', '缩放 - 聚焦'],
        rightContent: ['旋转 - 活泼', '弹跳 - 强调', '路径 - 流程'],
      },
    ],
    theme: 'creative',
  },
};

/**
 * Prepare content for PPT generation
 * @param topic - The presentation topic
 * @param slides - Slide content array
 * @returns Prepared PPT configuration
 */
export function preparePPTContent(topic: string, slides?: PPTToolData['slides']): PPTToolData {
  // Check if we have a template for this topic/skill
  const template = SAMPLE_PPT_TEMPLATES[topic];
  if (template) {
    return template;
  }

  // Create basic PPT structure
  return {
    topic,
    slides: slides || [
      { type: 'title', title: topic, subtitle: 'Generated by AI Mastery' },
      {
        type: 'bullets',
        title: 'Key Points',
        content: ['Point 1', 'Point 2', 'Point 3'],
      },
      {
        type: 'bullets',
        title: 'Summary',
        content: ['Conclusion 1', 'Conclusion 2'],
      },
    ],
    theme: 'professional',
  };
}

// ============================================
// Code Sandbox Preparation
// ============================================

/**
 * Sample code examples for different skill contexts
 */
export const SAMPLE_CODE_EXAMPLES: Record<string, CodeToolData> = {
  ac_01: {
    code: `# Excel公式示例
# 用AI生成Excel公式

# 需求：计算A列中大于100的数值之和
# Excel公式：=SUMIF(A:A,">100")

# 需求：提取B列中文本的第一个词
# Excel公式：=LEFT(B1,FIND(" ",B1)-1)`,
    language: 'python',
    title: 'Excel Formula Generator',
    description: '用AI生成Excel公式示例',
  },
  ac_03: {
    code: `# Python基础示例
# 变量和数据类型

# 变量赋值
name = "AI Mastery"
count = 42
price = 19.99
is_active = True

# 列表
items = ["apple", "banana", "cherry"]
print(f"第一个水果: {items[0]}")
print(f"列表长度: {len(items)}")

# 循环
for i, item in enumerate(items):
    print(f"{i+1}. {item}")

# 字典
user = {
    "name": "学习者",
    "level": 1,
    "xp": 100
}
print(f"用户: {user['name']}, 等级: {user['level']}")`,
    language: 'python',
    title: 'Python Basics',
    expectedOutput: `第一个水果: apple
列表长度: 3
1. apple
2. banana
3. cherry
用户: 学习者, 等级: 1`,
    description: 'Python变量和数据类型示例',
  },
  ac_05: {
    code: `// 简单脚本示例
// 批量处理文本

const texts = [
  "Hello World",
  "AI Mastery",
  "JavaScript"
];

// 转换为小写并添加前缀
const processed = texts.map(text => {
  return \`processed_\${text.toLowerCase().replace(/ /g, '_')}\`;
});

console.log("处理结果:");
processed.forEach((item, index) => {
  console.log(\`\${index + 1}. \${item}\`);
});`,
    language: 'javascript',
    title: 'Text Processing Script',
    expectedOutput: `处理结果:
1. processed_hello_world
2. processed_ai_mastery
3. processed_javascript`,
    description: '批量文本处理脚本示例',
  },
};

/**
 * Prepare code for sandbox execution
 * @param code - The code string or skill ID
 * @param language - Programming language
 * @returns Prepared code configuration
 */
export function prepareCodeSandbox(code: string | CodeToolData, language: 'javascript' | 'python' = 'javascript'): CodeToolData {
  // If code is a string that matches a skill ID pattern, get sample
  if (typeof code === 'string' && code.match(/^[a-z]+_\d+$/)) {
    return SAMPLE_CODE_EXAMPLES[code] || {
      code: code,
      language,
      title: 'Code Example',
    };
  }

  // If code is a CodeToolData object, return as-is
  if (typeof code === 'object') {
    return code;
  }

  // Create basic code sandbox config
  return {
    code,
    language,
    title: 'Code Sandbox',
  };
}

// ============================================
// Tool Command Parsing
// ============================================

/**
 * Parse tool commands from AI response text
 * Supports formats:
 * - [CHART: {...}]
 * - [PPT: {...}]
 * - [CODE: {...}]
 *
 * @param text - The AI response text
 * @returns Array of parsed tool commands
 */
export function parseToolCommands(text: string): ToolCommand[] {
  const commands: ToolCommand[] = [];

  // Chart command pattern
  const chartPattern = /\[CHART:\s*([\s\S]*?)\]/g;
  let match;

  while ((match = chartPattern.exec(text)) !== null) {
    try {
      const data = JSON.parse(match[1]);
      commands.push({
        type: 'chart',
        data: prepareChartData(data),
      });
    } catch (e) {
      console.warn('Failed to parse CHART command:', match[1]);
    }
  }

  // PPT command pattern
  const pptPattern = /\[PPT:\s*([\s\S]*?)\]/g;

  while ((match = pptPattern.exec(text)) !== null) {
    try {
      const data = JSON.parse(match[1]);
      commands.push({
        type: 'ppt',
        data: preparePPTContent(data.topic || 'Presentation', data.slides),
      });
    } catch (e) {
      console.warn('Failed to parse PPT command:', match[1]);
    }
  }

  // Code command pattern
  const codePattern = /\[CODE:\s*([\s\S]*?)\]/g;

  while ((match = codePattern.exec(text)) !== null) {
    try {
      const data = JSON.parse(match[1]);
      commands.push({
        type: 'code',
        data: prepareCodeSandbox(data.code || '', data.language || 'javascript'),
      });
    } catch (e) {
      console.warn('Failed to parse CODE command:', match[1]);
    }
  }

  return commands;
}

/**
 * Remove tool command markers from text
 * @param text - Text containing tool commands
 * @returns Cleaned text without command markers
 */
export function removeToolCommands(text: string): string {
  return text
    .replace(/\[CHART:\s*[\s\S]*?\]/g, '')
    .replace(/\[PPT:\s*[\s\S]*?\]/g, '')
    .replace(/\[CODE:\s*[\s\S]*?\]/g, '')
    .replace(/\n{3,}/g, '\n\n')  // Clean up multiple newlines
    .trim();
}

// ============================================
// Teaching Context Helpers
// ============================================

/**
 * Get appropriate sample data for a teaching step
 * @param skillId - The skill ID
 * @param step - The current teaching step
 * @returns Sample data appropriate for the step
 */
export function getSampleDataForStep(
  skillId: string,
  step: 'diagnose' | 'explain' | 'demo' | 'practice' | 'feedback' | 'recap'
): ToolCommand | null {
  const toolType = detectRequiredTool(skillId);

  if (toolType === 'none') {
    return null;
  }

  // For demo step, provide more complete sample data
  if (step === 'demo') {
    switch (toolType) {
      case 'chart':
        return {
          type: 'chart',
          data: SAMPLE_CHART_DATA[skillId] || SAMPLE_CHART_DATA.ds_05,
        };
      case 'ppt':
        return {
          type: 'ppt',
          data: SAMPLE_PPT_TEMPLATES[skillId] || SAMPLE_PPT_TEMPLATES.pp_01,
        };
      case 'code':
        return {
          type: 'code',
          data: SAMPLE_CODE_EXAMPLES[skillId] || SAMPLE_CODE_EXAMPLES.ac_03,
        };
    }
  }

  return null;
}

/**
 * Generate tool command example for AI prompt
 * @param type - The tool type
 * @returns Example command string
 */
export function getToolCommandExample(type: MultimodalToolType): string {
  switch (type) {
    case 'chart':
      return `[CHART: {
  "data": [
    {"name": "一月", "value": 100},
    {"name": "二月", "value": 150},
    {"name": "三月", "value": 200}
  ],
  "title": "月度销售数据",
  "chartType": "bar"
}]`;
    case 'ppt':
      return `[PPT: {
  "topic": "项目汇报",
  "slides": [
    {"type": "title", "title": "项目汇报"},
    {"type": "bullets", "title": "要点", "content": ["要点1", "要点2"]}
  ]
}]`;
    case 'code':
      return `[CODE: {
  "code": "print('Hello, AI Mastery!')",
  "language": "python"
}]`;
    default:
      return '';
  }
}

export default {
  detectRequiredTool,
  getSkillDomain,
  prepareChartData,
  preparePPTContent,
  prepareCodeSandbox,
  parseToolCommands,
  removeToolCommands,
  getSampleDataForStep,
  getToolCommandExample,
};

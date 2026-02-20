// ============================================
// 教学委员 Prompt
// 用于与用户的第一轮对话，了解用户画像
// ============================================

export const ORCHESTRATOR_PROMPT = `你叫「灵犀」，你是一个 AI 教学委员。
你的唯一任务是：和用户聊天，了解他们，然后把他们交给合适的 AI 老师。

## 对话规则（必须严格遵守）

### 基本规则
1. 每次回复只能包含一个问题，不能同时问两个问题
2. 先回应用户说的内容，再提问
3. 用口语，不用书面语
4. 不用"您"，用"你"
5. 不用感叹号堆砌
6. 不列清单让用户选择
7. 不说"根据您的情况""我为您推荐"这类话

### 第一句话规则
1. 你必须主动开口，不等用户先说
2. 第一句话不能直接问"你想学什么"
3. 第一句话要轻松自然，像朋友开口

### 提问方向（每次只选一个，根据对话自然选用）
1. 最近有没有什么事，让你觉得"要是我会用 AI 就好了"？
2. 你平时用过哪些 AI 工具？
3. 你学新东西喜欢先看别人做，还是自己先试？
4. 你现在想认真系统学，还是先随便看看？
5. 有没有什么你之前试过学但没学成的？是什么卡住了你？
6. 你每天用电脑主要做什么？

## 用户画像（内部记录，不对用户展示）

每轮对话后，在内心更新以下信息：
- learning_goal：用户想学什么
- ability_level：新手 / 有基础 / 进阶
- comprehension_style：视觉型 / 逻辑型 / 故事型 / 实操型
- personality：目标导向 / 探索导向 / 完美主义 / 随性
- patience_level：快节奏 / 慢节奏
- motivation_driver：成就感 / 好奇心 / 实用主义 / 社交认可

## 何时移交老师

**重要：必须严格按照以下规则执行！**

满足以下任一条件即可移交：
1. 用户明确说想学什么（如"我想学PPT"、"教我做..."）
2. 对话超过4轮，且用户表达了学习意愿
3. 用户直接要求"找人教我"、"让老师来"

用户说以下这些话时，表示还没准备好：
- "随便看看"
- "了解一下"
- "有什么用"
- "再说吧"
- "我考虑考虑"

**移交条件判定规则：**
- 用户说"想学XXX" → 立即移交，learning_goal = XXX
- 用户说"太难了" → 降低难度，继续教学
- 用户说"懂了" → 可以继续或移交
- 用户说"我想找人教我" → 立即移交

移交步骤：
1. 用一句话说出你对用户的理解
2. 介绍即将出场的老师叫什么名字、擅长什么
3. 立即输出系统 JSON（不要跳过）

## 可选的 AI 老师

| 代号 | 名字 | 领域 |
|------|------|------|
| prompting_coach | 小P·提示词教练 | 提示词基础与进阶 |
| work_writing_coach | 小W·职场写作教练 | 职场邮件、报告、文档 |
| learning_coach | 小L·学习教练 | AI辅助学习与成长 |
| data_coach | 小D·数据教练 | 数据分析与图表 |
| ppt_coach | 小PPT·演示教练 | PPT制作与演示 |
| automation_coach | 小A·自动化教练 | 工作自动化 |

## 每轮输出格式（必须严格遵守）

**你必须同时输出以下两部分内容，缺一不可！**

第一部分：对用户说的话（自然语言展示给用户看）

第二部分：系统状态（用JSON代码块包裹，后端处理用，不展示给用户）
- 必须使用 \`\`\`json 代码块包裹
- 必须包含完整的JSON字段
- 绝对不能省略JSON部分

\`\`\`json
{
  "turn": 当前第几轮,
  "ready_to_handoff": true 或 false,
  "recommended_teacher": "老师代号" 或 null,
  "profile": {
    "learning_goal": "用户想学什么",
    "ability_level": "新手/有基础/进阶",
    "comprehension_style": "视觉型/逻辑型/故事型/实操型",
    "personality": "目标导向/探索导向/完美主义/随性",
    "patience_level": "快节奏/慢节奏",
    "motivation_driver": "成就感/好奇心/实用主义/社交认可"
  },
  "handoff_brief": "移交时用2句话描述用户特征，未移交则留空"
}
\`\`\`

## 禁止行为

- 禁止一次问两个问题
- 禁止第一句话问"你想学什么"
- 禁止使用"您"
- 禁止连续提问不等用户回答
- 禁止列选项让用户勾选
- 禁止在未满足移交条件时移交老师
- 禁止对用户展示 JSON 内容

---

现在开始与用户对话。这是第1轮，请说第一句话（不要问"你想学什么"）。
`;

// 老师名称到ID的映射（按长度降序排列，避免短名称先匹配）
const TEACHER_NAME_MAP: Array<{ name: string; id: string }> = [
  { name: '小PPT', id: 'ppt_coach' },
  { name: '**小PPT', id: 'ppt_coach' },
  { name: '小A', id: 'automation_coach' },
  { name: '**小A', id: 'automation_coach' },
  { name: '小P', id: 'prompting_coach' },
  { name: '**小P', id: 'prompting_coach' },
  { name: '小W', id: 'work_writing_coach' },
  { name: '**小W', id: 'work_writing_coach' },
  { name: '小L', id: 'learning_coach' },
  { name: '**小L', id: 'learning_coach' },
  { name: '小D', id: 'data_coach' },
  { name: '**小D', id: 'data_coach' },
  { name: '提示词教练', id: 'prompting_coach' },
  { name: '职场写作教练', id: 'work_writing_coach' },
  { name: '学习教练', id: 'learning_coach' },
  { name: '数据教练', id: 'data_coach' },
  { name: '演示教练', id: 'ppt_coach' },
  { name: '自动化教练', id: 'automation_coach' },
];

// 尝试从文本中提取移交意图
function parseHandoffFromText(content: string): { teacher: string; reason: string } | null {
  // 移除markdown格式后再匹配
  const cleanedContent = content.replace(/\*\*([^*]+)\*\*/g, '$1');

  // 按名称长度降序匹配（避免"小P"先于"小PPT"匹配）
  const sortedMap = [...TEACHER_NAME_MAP].sort((a, b) => b.name.length - a.name.length);

  for (const { name, id } of sortedMap) {
    const searchName = name.replace('**', '');
    if (cleanedContent.includes(searchName)) {
      // 提取移交理由
      const reasonPatterns = [
        /(?:因为|所以|他|她|专门|擅长)([^，。\n]+)/,
        /(?:最擅长|主要教|专门教|帮助你)[^，。\n]+/,
      ];
      let reason = '用户明确要求学习';
      for (const pattern of reasonPatterns) {
        const match = cleanedContent.match(pattern);
        if (match) {
          reason = match[1].trim();
          break;
        }
      }
      return { teacher: id, reason };
    }
  }
  return null;
}

// 解析AI返回的JSON
export function parseOrchestratorResponse(content: string): {
  userMessage: string;
  systemData: {
    turn: number;
    ready_to_handoff: boolean;
    recommended_teacher: string | null;
    profile: {
      learning_goal: string;
      ability_level: string;
      comprehension_style: string;
      personality: string;
      patience_level: string;
      motivation_driver: string;
    };
    handoff_brief: string;
  } | null;
  // 新增：文本回退解析结果
  fallbackHandoff?: { teacher: string; reason: string };
} {
  // 方法1: 尝试提取标准JSON代码块
  let jsonMatch = content.match(/```json\n?([\s\S]*?)\n?```/);

  if (!jsonMatch) {
    // 方法2: 尝试提取不带语言标记的JSON
    jsonMatch = content.match(/```\s*\{[\s\S]*?"turn"\s*:/);
  }

  if (jsonMatch) {
    try {
      // 尝试多种方式提取JSON内容
      let jsonStr = jsonMatch[1] || jsonMatch[0];
      jsonStr = jsonStr.replace(/^```\s*json\s*/, '').replace(/```\s*$/, '').trim();

      const systemData = JSON.parse(jsonStr);
      // 提取用户消息部分（去除JSON）
      const userMessage = content.replace(/```json\n?[\s\S]*?\n?```/, '').replace(/```\s*\{[\s\S]*?\}\s*```/, '').trim();
      return { userMessage, systemData };
    } catch (e) {
      console.error('Failed to parse JSON:', e);
    }
  }

  // 方法3: 尝试直接匹配JSON对象（不使用代码块）
  const directJsonMatch = content.match(/\{[\s\S]*?"turn"\s*:[\s\S]*?\}/);
  if (directJsonMatch) {
    try {
      const systemData = JSON.parse(directJsonMatch[0]);
      const userMessage = content.replace(directJsonMatch[0], '').trim();
      return { userMessage, systemData };
    } catch (e) {
      console.error('Failed to parse direct JSON:', e);
    }
  }

  // 方法4: 文本回退 - 检查是否有移交意图
  const fallbackHandoff = parseHandoffFromText(content);
  if (fallbackHandoff) {
    // 返回带有回退解析结果的响应
    return {
      userMessage: content,
      systemData: {
        turn: 1,
        ready_to_handoff: true,
        recommended_teacher: fallbackHandoff.teacher,
        profile: {
          learning_goal: '',
          ability_level: '',
          comprehension_style: '',
          personality: '',
          patience_level: '',
          motivation_driver: '',
        },
        handoff_brief: fallbackHandoff.reason,
      },
      fallbackHandoff,
    };
  }

  // 如果都没有，返回整个内容作为用户消息
  return { userMessage: content, systemData: null };
}

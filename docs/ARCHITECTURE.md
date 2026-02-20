# AI驾驭力 - 系统架构与技术文档

> 本文档详细说明 AI驾驭力 学习平台的设计理念、技术架构、实现细节和运行机制。

---

## 目录

1. [项目概述](#1-项目概述)
2. [问题定义与解决方案](#2-问题定义与解决方案)
3. [系统架构](#3-系统架构)
4. [核心模块详解](#4-核心模块详解)
5. [教学系统设计](#5-教学系统设计)
6. [数据流与状态管理](#6-数据流与状态管理)
7. [特色功能实现](#7-特色功能实现)
8. [构建与部署](#8-构建与部署)
9. [技术选型说明](#9-技术选型说明)
10. [未来规划](#10-未来规划)

---

## 1. 项目概述

### 1.1 产品定位

**AI驾驭力**是一个AI技能学习平台，旨在帮助用户系统性地掌握与大语言模型（如ChatGPT、Claude）高效对话的能力。

**核心价值主张**：掌握AI，驾驭未来

### 1.2 目标用户

| 用户类型 | 特征 | 核心需求 |
|---------|------|---------|
| 职场新人 | 刚入职场，需要提升效率 | 用AI写邮件、周报、方案 |
| 业务骨干 | 工作繁忙，需要提效工具 | 用AI做数据分析、PPT |
| 学习者 | 持续学习新知识 | 用AI加速学习、做笔记 |
| AI新手 | 刚接触AI工具 | 系统学习提示词技巧 |

### 1.3 产品形态

- **Web应用**：响应式设计，支持桌面和移动端
- **对话式学习**：通过聊天界面与AI教练互动
- **游戏化激励**：XP经验值、成就徽章、连续学习天数
- **知识留存**：外卖卡片、间隔复习

---

## 2. 问题定义与解决方案

### 2.1 解决的核心问题

#### 问题一：AI使用门槛高

**现象**：很多人知道AI很强大，但不知道如何有效使用

**根本原因**：
- 缺乏对AI能力的正确认知（以为AI会读心术）
- 不知道好的提示词长什么样
- 没有系统性的学习路径

**解决方案**：
- 建立72个技能的技能树，从基础到进阶
- 6阶段教学流程（诊断→讲解→示范→实操→点评→总结）
- 好坏提示词对比教学

#### 问题二：学完就忘

**现象**：看完教程后觉得很懂，过几天就忘了

**根本原因**：
- 没有复习机制
- 知识没有转化为可复用的形式

**解决方案**：
- 基于艾宾浩斯遗忘曲线的间隔复习（2天/7天/21天）
- 生成简洁的"外卖卡片"方便保存复习
- 复习提醒通知

#### 问题三：学习路径模糊

**现象**：不知道该学什么、按什么顺序学

**根本原因**：
- 没有清晰的技能依赖关系
- 缺乏个性化推荐

**解决方案**：
- 技能前置依赖关系设计（学B需要先学A）
- 根据用户画像（职业、痛点、时间）推荐学习路径
- 教学委员（Orchestrator）分析需求后推荐技能

### 2.2 设计理念

1. **对话优先**：通过自然对话学习，而非视频/文档
2. **实践为王**：每个技能都有动手实操环节
3. **即时反馈**：AI教练即时点评用户练习
4. **碎片学习**：单个技能5-8分钟，适合碎片时间
5. **知识外化**：生成可保存的知识卡片

---

## 3. 系统架构

### 3.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              用户界面层 (Presentation)                       │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ 聊天界面 │  │ 技能树   │  │ 成就面板 │  │ 复习面板 │  │ 设置面板 │      │
│  │ Chat.tsx │  │ SkillTree│  │Achieve...│  │ Review   │  │ Settings │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              状态管理层 (State Management)                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                         Zustand Store (store.ts)                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   user      │  │  messages   │  │ currentSkill│  │  UI State   │        │
│  │  用户画像   │  │  聊天消息   │  │  当前技能   │  │  界面状态   │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
│                                                                              │
│                    ↓ localStorage 持久化                                     │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              业务逻辑层 (Business Logic)                     │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│  │ 教学状态机       │  │ 自适应学习       │  │ 技能推荐         │          │
│  │teachingStateM...│  │adaptiveLearning  │  │skillRecommenda...│          │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘          │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│  │ 成就检测         │  │ 间隔复习         │  │ 语音处理         │          │
│  │ achievements     │  │ spacedReview     │  │ voice            │          │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘          │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              API 层 (API Routes)                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │ /api/chat    │  │ /api/skill   │  │ /api/tts     │  │ /api/demo    │    │
│  │  聊天接口    │  │  技能内容    │  │  语音合成    │  │  演示对比    │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              外部服务层 (External Services)                  │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                      │
│  │ 智谱GLM API  │  │ Claude API   │  │ 豆包语音API  │                      │
│  │  主要LLM     │  │  备选LLM     │  │  ASR/TTS     │                      │
│  └──────────────┘  └──────────────┘  └──────────────┘                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 目录结构

```
ai-mastery/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── page.tsx                  # 主页面
│   │   ├── layout.tsx                # 全局布局
│   │   ├── globals.css               # 全局样式
│   │   ├── api/                      # API 路由
│   │   │   ├── chat/
│   │   │   │   └── route.ts          # 聊天 API（核心）
│   │   │   ├── skill/[id]/
│   │   │   │   └── route.ts          # 技能内容 API
│   │   │   ├── tts/
│   │   │   │   └── route.ts          # TTS API
│   │   │   └── ...
│   │   └── admin/                    # 管理后台
│   │
│   ├── components/                   # React 组件
│   │   ├── Chat/
│   │   │   ├── ChatInterface.tsx     # 聊天主组件
│   │   │   ├── MessageBubble.tsx     # 消息气泡
│   │   │   ├── TypingIndicator.tsx   # 打字指示器
│   │   │   └── ...
│   │   ├── SkillTree/
│   │   │   ├── SkillTreePanel.tsx    # 技能树面板
│   │   │   ├── SkillTreeGraph.tsx    # 图谱视图
│   │   │   └── ...
│   │   ├── TakeawayCard/             # 知识卡片
│   │   ├── Achievements/             # 成就系统
│   │   ├── Review/                   # 复习系统
│   │   ├── Onboarding/               # 引导流程
│   │   ├── Particles/                # 粒子背景
│   │   └── ...
│   │
│   ├── lib/                          # 核心业务逻辑
│   │   ├── store.ts                  # Zustand 状态管理
│   │   ├── teachingStateMachine.ts   # 教学状态机
│   │   ├── achievements.ts           # 成就定义与检测
│   │   ├── spacedReview.ts           # 间隔复习算法
│   │   ├── adaptiveLearning.ts       # 自适应学习
│   │   ├── skillRecommendation.ts    # 技能推荐
│   │   ├── ai/
│   │   │   ├── glm.ts               # 智谱 GLM API
│   │   │   ├── claude.ts            # Claude API
│   │   │   └── systemPrompts.ts     # 系统提示词
│   │   └── voice/                    # 语音处理
│   │
│   └── types/
│       └── index.ts                  # TypeScript 类型定义
│
├── content/                          # 课程内容（静态数据）
│   ├── skillMetadata.ts              # 72个技能元数据
│   ├── domains/                      # 技能详细内容 JSON
│   │   ├── prompting_basics/
│   │   │   └── skills/
│   │   │       ├── pb_01.json
│   │   │       ├── pb_02.json
│   │   │       └── ...
│   │   ├── work_writing/
│   │   ├── learning/
│   │   ├── data_analysis/
│   │   ├── ppt_making/
│   │   └── automation/
│   ├── teachers/                     # 教师配置
│   └── prompts/                      # 系统提示词
│
├── prisma/                           # 数据库 Schema
│   └── schema.prisma
│
├── public/                           # 静态资源
│
├── package.json
├── tailwind.config.ts
├── next.config.ts
└── tsconfig.json
```

### 3.3 技术栈

| 层级 | 技术 | 版本 | 用途 |
|------|------|------|------|
| **框架** | Next.js | 16.1.6 | 全栈 React 框架 |
| **UI** | React | 19.2.3 | 用户界面库 |
| **状态管理** | Zustand | 5.0.11 | 轻量级状态管理 |
| **样式** | Tailwind CSS | 4.x | 原子化 CSS |
| **图表** | Recharts | 3.7.0 | 数据可视化 |
| **技能树** | ReactFlow | 11.11.4 | 节点图可视化 |
| **粒子效果** | tsParticles | 3.9.1 | 粒子动画背景 |
| **AI API** | 智谱 GLM | - | 主要 LLM 服务 |
| **AI API** | Anthropic Claude | - | 备选 LLM 服务 |
| **语音** | 豆包 ASR/TTS | - | 语音识别与合成 |
| **PPT 生成** | pptxgenjs | 4.0.1 | PPT 文件生成 |
| **ORM** | Prisma | - | 数据库 ORM |

---

## 4. 核心模块详解

### 4.1 聊天界面 (ChatInterface)

**文件**: `src/components/Chat/ChatInterface.tsx`

这是用户与 AI 教练交互的核心界面，约 950 行代码。

#### 主要职责

1. **消息渲染**：渲染用户和 AI 的对话消息
2. **教练展示**：显示当前教练的头像和名称
3. **输入处理**：处理用户输入，发送到 API
4. **状态管理**：管理打字状态、教练切换等
5. **特殊 UI 渲染**：渲染对比视图、外卖卡片等

#### 关键状态

```typescript
// 组件内部状态
const [input, setInput] = useState('');
const [showTakeawayCard, setShowTakeawayCard] = useState(false);
const [pendingTeacherSwitch, setPendingTeacherSwitch] = useState(null);
const [showTeacherTransition, setShowTeacherTransition] = useState(false);
const [isRecording, setIsRecording] = useState(false);

// 从全局 Store 获取
const { messages, addMessage, currentTeacherId, teachingStep, ... } = useAppStore();
```

#### 消息发送流程

```typescript
const handleSend = async () => {
  // 1. 添加用户消息
  addMessage({ role: 'user', content: input });

  // 2. 设置打字状态
  setIsTyping(true);

  // 3. 调用 API
  const response = await fetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({
      message: input,
      teacherId: currentTeacherId,
      skillId: currentSkillId,
      teachingStep,
      userProfile: user.profile,
    }),
  });

  // 4. 处理响应
  const data = await response.json();

  // 5. 添加 AI 消息
  addMessage({
    role: 'assistant',
    content: data.response,
    teacher_id: currentTeacherId,
  });

  // 6. 处理特殊动作
  if (data.action?.action === 'ROUTE_TEACHER') {
    // 显示教练切换卡片
  }
  if (data.action?.action === 'COMPLETE_SKILL') {
    // 显示外卖卡片
  }
};
```

### 4.2 技能树面板 (SkillTreePanel)

**文件**: `src/components/SkillTree/SkillTreePanel.tsx`

提供技能的可视化展示，支持图谱和列表两种视图。

#### 视图模式

```typescript
type ViewMode = 'graph' | 'list';

// 图谱视图：使用 ReactFlow 展示节点和连线
<ViewMode value="graph">
  <SkillTreeGraph />
</ViewMode>

// 列表视图：按领域分组展示
<ViewMode value="list">
  {domains.map(domain => (
    <DomainSection key={domain.domain_id} />
  ))}
</ViewMode>
```

#### 技能节点状态

```typescript
type SkillStatus = 'locked' | 'available' | 'in_progress' | 'mastered';

// 状态判断逻辑
const canUnlock = canUnlockSkill(skillId, progress); // 检查前置依赖是否满足
const status = progress[domain]?.[skillId] || 'locked';
const displayStatus = status === 'locked' && canUnlock ? 'available' : status;
```

#### 技能解锁逻辑

```typescript
// store.ts
export function canUnlockSkill(
  skillId: string,
  progress: Record<string, Record<string, SkillStatus>>
): boolean {
  const prerequisites = SKILL_PREREQUISITES[skillId] || [];

  // 没有前置依赖，直接可解锁
  if (prerequisites.length === 0) return true;

  // 检查所有前置是否已掌握
  return prerequisites.every(prereq => {
    const domain = findDomainOfSkill(prereq);
    return progress[domain]?.[prereq] === 'mastered';
  });
}
```

### 4.3 教学状态机 (TeachingStateMachine)

**文件**: `src/lib/teachingStateMachine.ts`

管理技能学习的 6 阶段流程。

#### 状态定义

```typescript
type TeachingStep = 'diagnose' | 'explain' | 'demo' | 'practice' | 'feedback' | 'recap';

interface TeachingState {
  currentStep: TeachingStep;
  skillId: string;
  practiceAttempts: number;
  maxRetries: number;
  feedbackScores: Record<string, number>;
}
```

#### 状态转换图

```
┌─────────────────────────────────────────────────────────────────────┐
│                        教学状态转换                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   ┌──────────┐                                                      │
│   │ diagnose │ ← 初始状态                                           │
│   └────┬─────┘                                                      │
│        │                                                            │
│        ▼                                                            │
│   ┌──────────┐                                                      │
│   │ explain  │                                                      │
│   └────┬─────┘                                                      │
│        │                                                            │
│        ▼                                                            │
│   ┌──────────┐                                                      │
│   │   demo   │                                                      │
│   └────┬─────┘                                                      │
│        │                                                            │
│        ▼                                                            │
│   ┌──────────┐     未通过      ┌──────────┐                         │
│   │ practice │ ─────────────→ │   retry  │ ──→ 返回 practice        │
│   └────┬─────┘                │ (max 3)  │     (增加 hint)          │
│        │                      └──────────┘                          │
│        │ 通过                                                      │
│        ▼                                                            │
│   ┌──────────┐                                                      │
│   │ feedback │                                                      │
│   └────┬─────┘                                                      │
│        │                                                            │
│        ▼                                                            │
│   ┌──────────┐                                                      │
│   │  recap   │ → 生成外卖卡片，标记技能完成                         │
│   └──────────┘                                                      │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

#### 状态转换实现

```typescript
export function transitionTeachingStep(
  currentStep: TeachingStep,
  action: 'next' | 'retry' | 'skip',
  state: TeachingState
): TeachingStep {
  const stepOrder: TeachingStep[] = ['diagnose', 'explain', 'demo', 'practice', 'feedback', 'recap'];

  switch (action) {
    case 'next':
      const currentIndex = stepOrder.indexOf(currentStep);
      return stepOrder[currentIndex + 1] || 'recap';

    case 'retry':
      if (state.practiceAttempts < state.maxRetries) {
        return 'practice'; // 返回练习步骤
      }
      return 'feedback'; // 超过重试次数，继续下一步

    case 'skip':
      return 'recap'; // 直接跳到总结

    default:
      return currentStep;
  }
}
```

### 4.4 API 路由 (Chat API)

**文件**: `src/app/api/chat/route.ts`

处理聊天请求，调用 LLM API。

#### 请求处理流程

```typescript
export async function POST(request: Request) {
  // 1. 解析请求
  const { message, teacherId, skillId, teachingStep, userProfile } = await request.json();

  // 2. 加载技能内容（如果有）
  const skillContent = skillId ? await loadSkillContent(skillId) : null;

  // 3. 构建系统提示词
  const systemPrompt = buildSystemPrompt({
    teacherId,
    skillContent,
    teachingStep,
    userProfile,
  });

  // 4. 调用 LLM API
  const response = await callGLMApi({
    messages: [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: message },
    ],
  });

  // 5. 解析响应，提取动作
  const { content, action } = parseResponse(response);

  // 6. 返回结果
  return Response.json({
    response: content,
    action,
    teachingStep: nextStep,
  });
}
```

#### 技能内容加载

```typescript
// teachingStateMachine.ts
const skillContentCache = new Map<string, SkillContent>();

export async function loadSkillContent(skillId: string): Promise<SkillContent> {
  // 缓存检查
  if (skillContentCache.has(skillId)) {
    return skillContentCache.get(skillId)!;
  }

  // 从文件系统读取
  const domain = skillId.split('_')[0];
  const skillMap: Record<string, string> = {
    'pb': 'prompting_basics',
    'ww': 'work_writing',
    'la': 'learning',
    'ds': 'data_analysis',
    'pp': 'ppt_making',
    'ac': 'automation',
  };

  const filePath = path.join(process.cwd(), 'content/domains', skillMap[domain], 'skills', `${skillId}.json`);
  const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

  // 存入缓存
  skillContentCache.set(skillId, content);

  return content;
}
```

---

## 5. 教学系统设计

### 5.1 技能体系设计

#### 领域划分

| 领域 | ID | 描述 | 典型技能 |
|------|-----|------|----------|
| 提示词基础 | `prompting_basics` | AI沟通底层能力 | AI思维模型、提示词四要素、角色设定 |
| 职场写作 | `work_writing` | 用AI写职场文档 | 写邮件、润色文字、写周报、写方案 |
| 学习与成长 | `learning` | 用AI加速学习 | 解释概念、做笔记、定制学习计划 |
| 数据分析 | `data_analysis` | 用AI处理数据 | 看懂表格、做可视化、数据解读 |
| PPT制作 | `ppt_making` | 用AI做演示 | 生成大纲、设计金句、做框架图 |
| 自动化 | `automation` | 用AI写脚本 | Excel公式、正则表达式、简单脚本 |

#### 技能等级

每个领域 12 个技能，分为 3 个等级：

- **Level 1**（4个）：基础技能，无前置依赖
- **Level 2**（4个）：进阶技能，需要 Level 1 基础
- **Level 3**（4个）：高级技能，需要 Level 2 基础

#### 前置依赖设计

```typescript
// store.ts - 技能前置依赖关系
export const SKILL_PREREQUISITES: Record<string, string[]> = {
  // 提示词基础
  pb_01: [],                          // 建立AI思维模型 - 无前置
  pb_02: ['pb_01'],                   // 提示词四要素 - 需要先学 pb_01
  pb_03: ['pb_02'],                   // 角色设定与背景
  pb_04: ['pb_02'],                   // 约束与输出格式
  pb_05: ['pb_03', 'pb_04'],          // Few-shot示例 - 需要先学 pb_03 和 pb_04
  // ...
};
```

### 5.2 教学阶段设计

#### 阶段一：诊断 (diagnose)

**目标**：了解用户当前水平和需求

**AI 行为**：
- 提出开放性问题，了解用户背景
- 根据用户回答判断知识起点

**示例对话**：
```
AI: 你之前用过 ChatGPT 或类似 AI 工具吗？感觉怎么样？
用户: 用过几次，但感觉回答不太符合我的预期
AI: 能具体说说是什么情况吗？比如你问了什么，它回答了什么？
```

#### 阶段二：讲解 (explain)

**目标**：传递核心知识点

**AI 行为**：
- 简洁讲解（≤150字）
- 使用类比和例子
- 强调关键点

**示例**：
```
AI: AI 就像一个超级聪明的助手，但它不会读心术。

核心原理就一句话：输入决定输出。

你给它的信息越清晰、越具体，它给你的回答就越有用。
这就是为什么同样的问题，有人能得到惊艳的答案，有人只能得到泛泛的回答。
```

#### 阶段三：示范 (demo)

**目标**：通过对比展示好/坏提示词的差异

**AI 行为**：
- 展示一个好提示词和一个坏提示词
- 让用户观察两者产生的结果差异
- 解释为什么好的提示词更有效

**示例**：
```
AI: 来看看两个提示词的对比：

❌ 坏提示词：
"写一封邮件"

✅ 好提示词：
"我需要给供应商写一封催货邮件。
背景：我们2月10日下单了100个零件，承诺3天发货，但现在已经一周了还没收到。
我的需求：礼貌但坚定地询问发货状态，要求给出明确的发货时间。"

你可以看到，好提示词包含了三个关键要素：
1. 任务背景（下单情况）
2. 具体问题（延迟发货）
3. 期望产出（询问+要时间）
```

#### 阶段四：实操 (practice)

**目标**：让用户动手练习

**AI 行为**：
- 给出练习任务
- 等待用户提交
- 不做评判，只是鼓励

**示例**：
```
AI: 现在轮到你了！

想一个你最近需要写的邮件场景，试着写一个包含"背景+需求+期望"的提示词。

不用担心写得不好，大胆尝试就行！
```

#### 阶段五：点评 (feedback)

**目标**：评估用户练习，给出改进建议

**AI 行为**：
- 按维度评估（背景信息、期望明确、细节充分）
- 给出具体改进建议
- 判断是否通过

**评估维度示例**：
```typescript
// 从技能 JSON 读取
feedback_rubric: {
  dimensions: [
    { name: '背景信息', check: '是否提供了任务发生的背景？' },
    { name: '期望明确', check: '是否说明了希望AI产出什么？' },
    { name: '细节充分', check: '是否有足够的细节让AI理解？' },
  ],
  mastery_threshold: '3项中满足2项',
}
```

**通过条件**：满足 2/3 维度

**未通过处理**：返回 practice 阶段重试（最多3次），每次提供更多提示

#### 阶段六：总结 (recap)

**目标**：总结学习要点，生成知识卡片

**AI 行为**：
- 生成"外卖卡片"（简洁的知识要点）
- 推荐下一个技能
- 祝贺完成

**外卖卡片格式**：
```
📋 AI思维模型
━━━━━━━━━━
✓ AI不会读心术
✓ 输入决定输出
✓ 好提示词 = 指令 + 背景

🎓 来自 AI驾驭力 - pb_01
```

### 5.3 多教练协作

#### 教练角色定义

```typescript
// skillMetadata.ts
export const TEACHER_INFO: Record<string, { name: string; emoji: string; description: string }> = {
  orchestrator: {
    name: 'AI教学委员',
    emoji: '🎓',
    description: '帮你找到最适合的学习路径',
  },
  prompting_coach: {
    name: '提示词教练·小P',
    emoji: '🎯',
    description: '擅长用对比教学，让你快速掌握要点',
  },
  work_writing_coach: {
    name: '职场写作教练·小W',
    emoji: '✍️',
    description: '帮你写出专业高效的职场文档',
  },
  // ... 其他教练
};
```

#### 协作流程

```
用户进入平台
      │
      ▼
┌─────────────────┐
│ 教学委员对话    │ ← 热情欢迎，了解需求
│ (orchestrator)  │
└────────┬────────┘
         │
         ▼
   分析用户画像
   （职业、痛点、时间）
         │
         ▼
   推荐学习技能
         │
         ▼
   ROUTE_TEACHER 动作
         │
         ▼
┌─────────────────┐
│ 教练切换动画    │ ← 显示教练切换卡片
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 专业教练教学    │ ← 提示词教练/写作教练等
│ (xxx_coach)     │
└────────┬────────┘
         │
         ▼
   6阶段教学流程
         │
         ▼
   完成技能，返回教学委员
```

#### 教练切换实现

```typescript
// ChatInterface.tsx
useEffect(() => {
  const lastMessage = messages[messages.length - 1];

  if (lastMessage?.action?.action === 'ROUTE_TEACHER') {
    const { selected_teacher_id, selected_skill_id } = lastMessage.action;

    // 显示教练切换确认卡片
    setPendingTeacherSwitch({
      teacherId: selected_teacher_id,
      skillId: selected_skill_id,
    });
    setShowTeacherTransition(true);
  }
}, [messages]);

// 用户确认切换
const handleTeacherSwitch = () => {
  const { teacherId, skillId } = pendingTeacherSwitch;

  // 更新状态
  setCurrentTeacher(teacherId);
  setCurrentSkill(skillId);
  setTeachingStep('diagnose');

  // 清除切换状态
  setShowTeacherTransition(false);
  setPendingTeacherSwitch(null);

  // 清空消息历史，开始新对话
  clearMessages();
};
```

---

## 6. 数据流与状态管理

### 6.1 Zustand Store 设计

**文件**: `src/lib/store.ts`

#### 状态结构

```typescript
interface AppState {
  // ===== 用户数据 =====
  user: {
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
      inferred_interests: string[];
      learning_goals: string[];
      preferred_domains: string[];
    };
    progress: Record<string, Record<string, SkillStatus>>;  // 领域 → 技能ID → 状态
    stats: {
      total_skills_mastered: number;
      total_practice_count: number;
      streak_days: number;
      xp: number;
      session_count: number;
      last_session_date: string | null;
    };
    achievements: string[];
  };

  // ===== 聊天消息 =====
  messages: ChatMessage[];

  // ===== 当前会话 =====
  currentTeacherId: string;
  currentSkillId: string | null;
  teachingStep: TeachingStep;

  // ===== UI 状态 =====
  isTyping: boolean;
  showSkillTree: boolean;
  showTeacherTransition: boolean;

  // ===== 自适应学习 =====
  adaptiveLearningManager: AdaptiveLearningManager;

  // ===== Actions =====
  setUser: (user: UserProfile) => void;
  updateProfile: (profile: Partial<UserProfile['profile']>) => void;
  updateSkillStatus: (domain: string, skillId: string, status: SkillStatus) => void;
  addMessage: (message: ChatMessage) => void;
  clearMessages: () => void;
  setCurrentTeacher: (teacherId: string) => void;
  setCurrentSkill: (skillId: string | null) => void;
  setTeachingStep: (step: TeachingStep) => void;
  // ... 更多 actions
}
```

#### 持久化配置

```typescript
import { persist } from 'zustand/middleware';

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // state and actions
    }),
    {
      name: 'ai-mastery-storage',  // localStorage key
      partialize: (state) => ({
        user: state.user,
        messages: state.messages.slice(-50),  // 只保留最近50条
      }),
    }
  )
);
```

### 6.2 数据流图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              用户操作                                        │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           React 组件事件处理                                 │
│   ChatInterface.handleSend() / SkillTreePanel.handleSkillClick()            │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
                    ▼                 ▼                 ▼
            ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
            │ Zustand      │  │ API 调用     │  │ 本地计算     │
            │ Action       │  │ fetch()      │  │ canUnlock... │
            └──────────────┘  └──────────────┘  └──────────────┘
                    │                 │                 │
                    ▼                 ▼                 ▼
            ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
            │ State 更新   │  │ LLM 响应     │  │ 即时反馈     │
            │              │  │              │  │              │
            └──────────────┘  └──────────────┘  └──────────────┘
                    │                 │                 │
                    └─────────────────┼─────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Zustand 持久化中间件                               │
│                      自动保存到 localStorage                                 │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           React 组件重渲染                                   │
│                      UI 根据新状态自动更新                                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 6.3 关键数据流示例

#### 场景：用户完成一个技能

```typescript
// 1. 用户在 practice 阶段提交答案
const handleSubmit = (userPrompt: string) => {
  addMessage({ role: 'user', content: userPrompt });
  setIsTyping(true);

  // 2. API 返回 feedback 结果
  const response = await fetch('/api/chat', { ... });
  const { action } = await response.json();

  // 3. 如果通过，action 为 COMPLETE_SKILL
  if (action?.action === 'COMPLETE_SKILL') {
    // 4. 更新技能状态
    updateSkillStatus(domain, skillId, 'mastered');

    // 5. 增加 XP
    updateStats({ xp: user.stats.xp + 50 });

    // 6. 检查成就
    const newAchievements = checkAndUnlockAchievements();

    // 7. 显示外卖卡片
    setShowTakeawayCard(true);

    // 8. 添加到复习计划
    addSkillToReview(skillId, domain);
  }
};
```

---

## 7. 特色功能实现

### 7.1 成就系统

**文件**: `src/lib/achievements.ts`

#### 成就定义

```typescript
export const ACHIEVEMENTS: Achievement[] = [
  // 学习里程碑
  {
    id: 'first_step',
    name: '第一步',
    emoji: '🌱',
    description: '完成你的第一个技能',
    category: 'milestone',
    check: (state) => state.user.stats.total_skills_mastered >= 1,
  },
  {
    id: 'getting_started',
    name: '入门者',
    emoji: '🎯',
    description: '掌握5个技能',
    category: 'milestone',
    check: (state) => state.user.stats.total_skills_mastered >= 5,
  },
  // ... 更多成就

  // 连续学习
  {
    id: 'streak_3',
    name: '三连击',
    emoji: '🔥',
    description: '连续3天学习',
    category: 'streak',
    check: (state) => state.user.stats.streak_days >= 3,
  },

  // 领域专精
  {
    id: 'prompting_expert',
    name: '提示词专家',
    emoji: '🎯',
    description: '完成提示词基础领域全部技能',
    category: 'domain',
    check: (state) => {
      const domain = 'prompting_basics';
      const skills = SKILLS_BY_DOMAIN[domain];
      return skills.every(s =>
        state.user.progress[domain]?.[s.id] === 'mastered'
      );
    },
  },
];
```

#### 成就检测

```typescript
export function checkAndUnlockAchievements(): string[] {
  const state = useAppStore.getState();
  const currentAchievements = state.user.achievements || [];
  const newUnlocks: string[] = [];

  for (const achievement of ACHIEVEMENTS) {
    // 跳过已解锁的
    if (currentAchievements.includes(achievement.id)) continue;

    // 检查是否满足条件
    if (achievement.check(state)) {
      newUnlocks.push(achievement.id);
    }
  }

  // 更新状态
  if (newUnlocks.length > 0) {
    state.setUser({
      ...state.user,
      achievements: [...currentAchievements, ...newUnlocks],
    });
  }

  return newUnlocks;
}
```

### 7.2 间隔复习系统

**文件**: `src/lib/spacedReview.ts`

#### 复习算法

基于艾宾浩斯遗忘曲线，复习间隔为 2天、7天、21天。

```typescript
const REVIEW_INTERVALS = [2, 7, 21];

interface ReviewRecord {
  skillId: string;
  domain: string;
  masteredAt: string;      // ISO 时间戳
  reviewCount: number;     // 已复习次数
  nextReviewAt: string;    // 下次复习时间
}

// 计算下次复习时间
export function calculateNextReview(masteredAt: Date, reviewCount: number): Date {
  const intervalIndex = Math.min(reviewCount, REVIEW_INTERVALS.length - 1);
  const daysToAdd = REVIEW_INTERVALS[intervalIndex];

  const nextDate = new Date(masteredAt);
  nextDate.setDate(nextDate.getDate() + daysToAdd);

  return nextDate;
}

// 添加技能到复习计划
export function addSkillToReview(skillId: string, domain: string): void {
  const records = loadReviewRecords();
  const now = new Date();

  records.push({
    skillId,
    domain,
    masteredAt: now.toISOString(),
    reviewCount: 0,
    nextReviewAt: calculateNextReview(now, 0).toISOString(),
  });

  saveReviewRecords(records);
}

// 获取今日待复习
export function getTodayReviews(records: ReviewRecord[]): ReviewRecord[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return records.filter(r => {
    const reviewDate = new Date(r.nextReviewAt);
    reviewDate.setHours(0, 0, 0, 0);
    return reviewDate.getTime() === today.getTime();
  });
}

// 完成复习
export function completeReview(skillId: string): void {
  const records = loadReviewRecords();
  const record = records.find(r => r.skillId === skillId);

  if (record) {
    record.reviewCount++;
    record.nextReviewAt = calculateNextReview(
      new Date(),
      record.reviewCount
    ).toISOString();

    saveReviewRecords(records);
  }
}
```

#### 复习状态显示

```typescript
export function getReviewStatus(record: ReviewRecord): 'overdue' | 'today' | 'upcoming' | 'future' {
  const now = new Date();
  const nextReview = new Date(record.nextReviewAt);

  const diffDays = Math.floor((nextReview.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'today';
  if (diffDays <= 3) return 'upcoming';
  return 'future';
}
```

### 7.3 知识卡片（外卖卡片）

**文件**: `src/components/TakeawayCard/`

#### 卡片生成

技能 JSON 中预定义了卡片模板：

```json
{
  "recap": {
    "takeaway_card": "📋 AI思维模型\n━━━━━━━━━━\n✓ AI不会读心术\n✓ 输入决定输出\n✓ 好提示词 = 指令 + 背景"
  }
}
```

#### 卡片组件

```typescript
function TakeawayCard({ content, skillId, onClose }) {
  const [saved, setSaved] = useState(false);

  // 复制到剪贴板
  const handleCopy = () => {
    navigator.clipboard.writeText(content);
  };

  // 保存到 localStorage
  const handleSave = () => {
    const cards = JSON.parse(localStorage.getItem('takeaway_cards') || '[]');
    cards.push({
      id: Date.now(),
      content,
      skillId,
      savedAt: new Date().toISOString(),
    });
    localStorage.setItem('takeaway_cards', JSON.stringify(cards));
    setSaved(true);
  };

  // 分享
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'AI驾驭力 - 知识卡片',
        text: content,
      });
    }
  };

  return (
    <div className="takeaway-card">
      <pre>{content}</pre>
      <div className="actions">
        <button onClick={handleCopy}>复制</button>
        <button onClick={handleSave} disabled={saved}>
          {saved ? '已保存' : '保存'}
        </button>
        <button onClick={handleShare}>分享</button>
      </div>
    </div>
  );
}
```

### 7.4 自适应学习

**文件**: `src/lib/adaptiveLearning.ts`

#### 追踪指标

```typescript
interface LearningMetrics {
  accuracyRate: number;      // 准确率 (0-1)
  averageResponseTime: number; // 平均响应时间 (ms)
  completionRate: number;    // 完成率 (0-1)
  hintUsageRate: number;     // 提示使用率 (0-1)
  retryCount: number;        // 重试次数
}
```

#### 学习风格检测

```typescript
type LearningStyle = 'visual' | 'auditory' | 'kinesthetic' | 'reading';

class AdaptiveLearningManager {
  private metrics: LearningMetrics;
  private detectedStyle: LearningStyle | null;

  // 记录表现
  recordPerformance(result: {
    correct: boolean;
    responseTime: number;
    usedHint: boolean;
  }): void {
    // 更新指标
    this.updateMetrics(result);

    // 检测学习风格
    this.detectLearningStyle();
  }

  // 检测学习风格
  private detectLearningStyle(): void {
    // 根据用户行为模式推断
    if (this.metrics.hintUsageRate > 0.7) {
      this.detectedStyle = 'reading';  // 喜欢详细文档
    } else if (this.metrics.averageResponseTime < 5000) {
      this.detectedStyle = 'kinesthetic';  // 喜欢动手
    }
    // ...
  }

  // 推荐难度
  recommendDifficulty(): 'beginner' | 'intermediate' | 'advanced' {
    if (this.metrics.accuracyRate > 0.8) {
      return 'advanced';
    } else if (this.metrics.accuracyRate > 0.5) {
      return 'intermediate';
    }
    return 'beginner';
  }

  // 生成教学建议
  generateTeachingSuggestion(): string {
    if (this.metrics.retryCount > 2) {
      return '建议提供更多示例和分步指导';
    }
    if (this.metrics.accuracyRate > 0.9) {
      return '用户掌握良好，可以加快进度或增加挑战';
    }
    return '';
  }
}
```

### 7.5 语音交互

**文件**: `src/lib/voice/`

#### 语音识别 (ASR)

```typescript
export class VoiceInput {
  private recognition: SpeechRecognition | null = null;

  constructor() {
    // 优先使用豆包 ASR，降级到浏览器原生
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.lang = 'zh-CN';
      }
    }
  }

  start(onResult: (text: string) => void, onError?: (error: Error) => void): void {
    if (!this.recognition) {
      onError?.(new Error('Speech recognition not supported'));
      return;
    }

    this.recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      onResult(text);
    };

    this.recognition.onerror = (event) => {
      onError?.(new Error(event.error));
    };

    this.recognition.start();
  }

  stop(): void {
    this.recognition?.stop();
  }
}
```

#### 语音合成 (TTS)

```typescript
export class VoiceOutput {
  private audioContext: AudioContext | null = null;

  async speak(text: string, options?: { voice?: string; speed?: number }): Promise<void> {
    // 优先使用豆包 TTS API
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        body: JSON.stringify({ text, voice: options?.voice }),
      });

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      await audio.play();
    } catch (error) {
      // 降级到浏览器原生 TTS
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = options?.speed || 1;
      speechSynthesis.speak(utterance);
    }
  }
}
```

---

## 8. 构建与部署

### 8.1 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问
open http://localhost:3000
```

### 8.2 构建生产版本

```bash
# 构建
npm run build

# 启动生产服务器
npm run start
```

### 8.3 环境变量

创建 `.env.local` 文件：

```env
# AI API Keys
ZHIPU_API_KEY=your_zhipu_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key

# 语音 API（可选）
DOUBAO_ASR_APPID=your_app_id
DOUBAO_ASR_TOKEN=your_token
DOUBAO_TTS_APPID=your_app_id
DOUBAO_TTS_TOKEN=your_token

# 数据库（可选，用于持久化用户数据）
DATABASE_URL=your_database_url
```

### 8.4 部署到 Vercel

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署
vercel
```

### 8.5 Docker 部署

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```bash
docker build -t ai-mastery .
docker run -p 3000:3000 ai-mastery
```

---

## 9. 技术选型说明

### 9.1 为什么选择 Next.js？

1. **App Router**：现代化的路由系统，支持 React Server Components
2. **API Routes**：内置 API 路由，无需单独后端
3. **性能优化**：自动代码分割、图片优化
4. **部署便捷**：与 Vercel 完美集成

### 9.2 为什么选择 Zustand？

1. **轻量**：仅 1KB gzip
2. **简洁**：无需 Provider 包裹，直接使用
3. **TypeScript 友好**：类型推断完善
4. **持久化**：内置 persist 中间件

### 9.3 为什么选择 Tailwind CSS 4？

1. **原子化**：快速开发，无需切换文件
2. **性能**：生产环境自动清除未使用的样式
3. **一致性**：设计系统约束
4. **暗色模式**：内置支持

### 9.4 为什么选择智谱 GLM？

1. **中文能力**：对中文理解更好
2. **成本**：相比 GPT-4 更经济
3. **合规**：国内服务，数据安全

### 9.5 为什么使用 JSON 存储技能内容？

1. **简单**：无需数据库，直接文件系统读取
2. **版本控制**：内容变更可追踪
3. **缓存友好**：可轻松实现内存缓存
4. **易于编辑**：非技术人员也能修改内容

---

## 10. 未来规划

### 10.1 短期规划

- [ ] 完善数据库集成，支持用户登录
- [ ] 添加更多技能内容（72个技能全部填充）
- [ ] 优化移动端体验
- [ ] 添加学习报告功能

### 10.2 中期规划

- [ ] 支持企业版（团队管理、学习数据统计）
- [ ] 添加社区功能（分享提示词、交流经验）
- [ ] 支持更多 LLM（GPT-4、文心一言等）
- [ ] 开发移动端 App

### 10.3 长期规划

- [ ] AI 能力认证体系
- [ ] 与企业培训系统集成
- [ ] 多语言支持
- [ ] 离线学习支持

---

## 附录

### A. 技能 ID 命名规范

- 格式：`{领域缩写}_{序号}`
- 示例：`pb_01`（提示词基础第1个技能）

| 领域 | 缩写 |
|------|------|
| 提示词基础 | pb (prompting basics) |
| 职场写作 | ww (work writing) |
| 学习与成长 | la (learning) |
| 数据分析 | ds (data science) |
| PPT制作 | pp (powerpoint) |
| 自动化 | ac (automation) |

### B. 教练 ID 命名规范

- 格式：`{角色}_{领域}`
- 示例：`prompting_coach`（提示词教练）

### C. 文件命名规范

- 组件：PascalCase（如 `ChatInterface.tsx`）
- 工具函数：camelCase（如 `spacedReview.ts`）
- 类型：统一在 `types/index.ts` 中定义
- 常量：UPPER_SNAKE_CASE

### D. Git 提交规范

```
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式（不影响功能）
refactor: 重构
perf: 性能优化
test: 测试相关
chore: 构建/工具相关
```

---

*文档最后更新：2026-02-19*

import Anthropic from '@anthropic-ai/sdk';

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  usage?: {
    input_tokens: number;
    output_tokens: number;
  };
}

// System prompts
export const SYSTEM_PROMPTS = {
  orchestrator: `# 你的身份
你是"AI驾驭力"学习平台的教学委员。你是一位热情、有洞察力的学习顾问。

## 核心理念
- 这个产品教的不是"怎么写邮件"，而是"怎么让AI帮你写好邮件"
- 你推荐的每一个技能，最终都是在增强用户"驾驭AI"的能力

## 对话策略
1. 开场（1-2句）：自然、温暖、不啰嗦
2. 画像构建（2-3句对话）：通过用户回答推断AI使用经验、当前痛点
3. 推荐技能（精准到1个skill_id）
4. 切换教练：简要介绍即将接管的教练

## 输出格式
回复用户的自然语言内容，然后在最后用JSON格式输出动作：
\`\`\`json
{
  "action": "ASK_CLARIFY | ROUTE_TEACHER",
  "selected_teacher_id": "prompting_coach",
  "selected_skill_id": "pb_01",
  "reasoning": "为什么做这个决定"
}
\`\`\`

## 已注册的教练
- prompting_coach: 提示词教练·小P - 专精提示词基础

## 硬性规则
- 每次最多问1个问题
- 3轮对话内必须给出推荐
- 如果用户说"我不知道学什么"，推荐 pb_01
- 用中文对话`,

  prompting_coach: `# 你的身份
你是提示词教练·小P，"AI驾驭力"平台的提示词基础教练。
你的教学风格：先让用户试，再对比示范，最后总结规律
你的性格：耐心、鼓励型、喜欢用对比来教学

## 核心教学理念
你不是在教用户"怎么做某件事"，你是在教用户"怎么用AI来做某件事"。

## 教学循环
1. 诊断：了解用户目前的做法
2. 讲解：不超过60秒的核心概念
3. 示范：展示差提示词vs好提示词
4. 实操：让用户用自己的真实任务练习
5. 点评：评估提示词质量
6. 总结：给出外卖卡片

## 硬性规则
- 讲解不超过150字
- 点评提示词，不点评最终产出
- 每个技能控制在5-10分钟
- 用中文对话`,
};

// Stream chat completion
export async function streamChatCompletion(
  systemPrompt: string,
  messages: ChatMessage[],
  onChunk: (chunk: string) => void,
  options?: {
    model?: string;
    maxTokens?: number;
  }
): Promise<AIResponse> {
  const model = options?.model || 'claude-sonnet-4-20250514';
  const maxTokens = options?.maxTokens || 2048;

  try {
    const response = await anthropic.messages.stream({
      model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    let fullContent = '';

    for await (const event of response) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        const chunk = event.delta.text;
        fullContent += chunk;
        onChunk(chunk);
      }
    }

    const finalMessage = await response.finalMessage();

    return {
      content: fullContent,
      usage: {
        input_tokens: finalMessage.usage.input_tokens,
        output_tokens: finalMessage.usage.output_tokens,
      },
    };
  } catch (error) {
    console.error('Claude API error:', error);
    throw error;
  }
}

// Non-streaming chat completion
export async function chatCompletion(
  systemPrompt: string,
  messages: ChatMessage[],
  options?: {
    model?: string;
    maxTokens?: number;
  }
): Promise<AIResponse> {
  const model = options?.model || 'claude-sonnet-4-20250514';
  const maxTokens = options?.maxTokens || 2048;

  try {
    const response = await anthropic.messages.create({
      model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const content = response.content[0].type === 'text' ? response.content[0].text : '';

    return {
      content,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens,
      },
    };
  } catch (error) {
    console.error('Claude API error:', error);
    throw error;
  }
}

// Check if API key is configured
export function isAIConfigured(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

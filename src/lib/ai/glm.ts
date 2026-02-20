// GLM-5 AI 服务
// 智谱AI GLM模型接口

export interface GLMConfig {
  apiKey: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIResponse {
  content: string;
  usage?: {
    input_tokens: number;
    output_tokens: number;
  };
}

const GLM_API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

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

// GLM Chat completion
export async function glmChatCompletion(
  systemPrompt: string,
  messages: ChatMessage[],
  config?: Partial<GLMConfig>
): Promise<AIResponse> {
  const apiKey = config?.apiKey || process.env.GLM_API_KEY || '';
  const model = config?.model || 'glm-4-flash';
  const temperature = config?.temperature || 0.7;
  const maxTokens = config?.maxTokens || 2048;

  const response = await fetch(GLM_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`GLM API error: ${error}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';

  return {
    content,
    usage: {
      input_tokens: data.usage?.prompt_tokens || 0,
      output_tokens: data.usage?.completion_tokens || 0,
    },
  };
}

// Stream chat completion
export async function glmStreamChatCompletion(
  systemPrompt: string,
  messages: ChatMessage[],
  onChunk: (chunk: string) => void,
  config?: Partial<GLMConfig>
): Promise<AIResponse> {
  const apiKey = config?.apiKey || process.env.GLM_API_KEY || '';
  const model = config?.model || 'glm-4-flash';
  const temperature = config?.temperature || 0.7;
  const maxTokens = config?.maxTokens || 2048;

  const response = await fetch(GLM_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
      temperature,
      max_tokens: maxTokens,
      stream: true,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`GLM API error: ${error}`);
  }

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let fullContent = '';
  let inputTokens = 0;
  let outputTokens = 0;

  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(line => line.trim() !== '');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const json = JSON.parse(data);
            const content = json.choices?.[0]?.delta?.content || '';
            if (content) {
              fullContent += content;
              onChunk(content);
            }
            if (json.usage) {
              inputTokens = json.usage.prompt_tokens || 0;
              outputTokens = json.usage.completion_tokens || 0;
            }
          } catch (e) {
            // Ignore parse errors
          }
        }
      }
    }
  }

  return {
    content: fullContent,
    usage: {
      input_tokens: inputTokens,
      output_tokens: outputTokens,
    },
  };
}

// Check if API is configured
export function isGLMConfigured(): boolean {
  return !!(process.env.GLM_API_KEY);
}

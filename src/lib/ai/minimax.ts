// MiniMax AI 服务
// MiniMax API 接口

// 修复常见的编码问题
function fixEncodingIssues(text: string): string {
  if (!text) return text;

  // 修复常见的乱码模式
  // 尝试检测并修复UTF-8编码问题
  try {
    // 先尝试用UTF-8解码
    const buffer = Buffer.from(text, 'latin1');
    const fixed = buffer.toString('utf8');

    // 检查是否包含有效的中文字符
    const chineseRegex = /[\u4e00-\u9fff]/;
    if (chineseRegex.test(fixed)) {
      return fixed;
    }
  } catch (e) {
    // 如果失败，返回原始文本
  }

  // 基本的HTML实体解码
  let fixed = text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(parseInt(num, 10)));

  // 移除多余的空白字符
  fixed = fixed.replace(/\s+/g, ' ').trim();

  return fixed;
}

export interface MiniMaxConfig {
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

const MINIMAX_API_URL = 'https://api.minimax.chat/v1/text/chatcompletion_v2';

// System prompts - using the same orchestrator prompt
export { ORCHESTRATOR_PROMPT } from './orchestratorPrompt';

export async function minimaxChatCompletion(
  systemPrompt: string,
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  config: MiniMaxConfig
): Promise<AIResponse> {
  const { apiKey, model = 'MiniMax-M2.5', temperature = 0.7, maxTokens = 2048 } = config;

  // 构建消息列表
  const allMessages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [
    { role: 'system', content: systemPrompt },
    ...messages.map(m => ({ role: m.role, content: m.content })),
  ];

  try {
    const response = await fetch(MINIMAX_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: allMessages,
        temperature,
        max_tokens: maxTokens,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`MiniMax API error: ${response.status} - ${error}`);
    }

    const data = await response.json();

    if (data.choices && data.choices.length > 0) {
      const rawContent = data.choices[0].message.content;
      return {
        content: fixEncodingIssues(rawContent),
        usage: data.usage ? {
          input_tokens: data.usage.prompt_tokens,
          output_tokens: data.usage.completion_tokens,
        } : undefined,
      };
    }

    throw new Error('No response from MiniMax API');
  } catch (error) {
    console.error('MiniMax API error:', error);
    throw error;
  }
}

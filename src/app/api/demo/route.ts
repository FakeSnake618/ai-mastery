import { NextRequest, NextResponse } from 'next/server';
import { glmChatCompletion, glmStreamChatCompletion } from '@/lib/ai/glm';

// Demo execution request
interface DemoRequest {
  badPrompt?: string;
  goodPrompt?: string;
  prompt?: string;
  skillId: string;
  mode: 'single' | 'compare' | 'stream';
}

// System prompt for demo execution
const DEMO_SYSTEM_PROMPT = `你是一个AI助手，负责执行用户提供的提示词。
请直接输出结果，不要解释或评价提示词的质量。
输出应该真实反映提示词的效果。`;

export async function POST(request: NextRequest) {
  try {
    const body: DemoRequest = await request.json();
    const { badPrompt, goodPrompt, prompt, skillId, mode } = body;

    // Validate request
    if (!skillId) {
      return NextResponse.json(
        { error: 'skillId is required' },
        { status: 400 }
      );
    }

    // Check if API is configured
    if (!process.env.GLM_API_KEY) {
      // Return mock responses for development
      if (mode === 'compare') {
        return NextResponse.json({
          badOutput: generateMockOutput(badPrompt || '', 'bad'),
          goodOutput: generateMockOutput(goodPrompt || '', 'good'),
        });
      }
      return NextResponse.json({
        output: generateMockOutput(prompt || '', 'single'),
      });
    }

    if (mode === 'stream') {
      // Handle streaming response
      const encoder = new TextEncoder();

      const stream = new ReadableStream({
        async start(controller) {
          try {
            const result = await glmStreamChatCompletion(
              DEMO_SYSTEM_PROMPT,
              [{ role: 'user', content: prompt || '' }],
              (chunk) => {
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`)
                );
              }
            );

            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          } catch (error) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`)
            );
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    if (mode === 'compare') {
      // Execute both prompts in parallel for better performance
      const [badResult, goodResult] = await Promise.all([
        executeSinglePrompt(badPrompt || ''),
        executeSinglePrompt(goodPrompt || ''),
      ]);

      return NextResponse.json({
        badOutput: badResult.content,
        goodOutput: goodResult.content,
        badError: badResult.error,
        goodError: goodResult.error,
      });
    }

    // Single execution
    const result = await executeSinglePrompt(prompt || '');

    return NextResponse.json({
      output: result.content,
      error: result.error,
    });
  } catch (error) {
    console.error('Demo API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Execute a single prompt
async function executeSinglePrompt(prompt: string): Promise<{ content: string; error?: string }> {
  if (!prompt) {
    return { content: '', error: 'Empty prompt' };
  }

  try {
    const result = await glmChatCompletion(
      DEMO_SYSTEM_PROMPT,
      [{ role: 'user', content: prompt }],
      {
        temperature: 0.7,
        maxTokens: 1024,
      }
    );

    return { content: result.content };
  } catch (error) {
    return {
      content: '',
      error: error instanceof Error ? error.message : 'Execution failed',
    };
  }
}

// Generate mock output for development/testing
function generateMockOutput(prompt: string, type: 'bad' | 'good' | 'single'): string {
  const promptLower = prompt.toLowerCase();

  // Check for specific content patterns
  if (promptLower.includes('邮件') || promptLower.includes('email')) {
    if (type === 'bad') {
      return '好的，帮你写个邮件。\n\n关于那件事，我想说一下，就是我们需要处理一下。有问题找我。';
    }
    return `主题：关于Q4市场推广计划的审批请求

张总，您好！

关于Q4的市场推广计划，我已经完成了初步方案的整理，主要包含以下几点：

1. **预算分配**：总计50万元，其中线上推广占60%，线下活动占40%
2. **目标群体**：25-35岁的一线城市白领
3. **核心渠道**：微信公众号、小红书、抖音

请您在本周五前审批，以便我们按时启动执行。

如有任何疑问，欢迎随时沟通。

祝好，
小明
市场部`;
  }

  if (promptLower.includes('总结') || promptLower.includes('summary')) {
    if (type === 'bad') {
      return '这是一个关于总结的请求。总结就是把主要内容概括出来。';
    }
    return `## 内容摘要

### 核心观点
- 要点一：明确了项目的目标和范围
- 要点二：制定了详细的时间计划
- 要点三：分配了相应的资源和责任

### 建议行动
1. 优先处理关键路径任务
2. 建立定期沟通机制
3. 设置里程碑检查点

### 风险提示
- 时间紧迫，需要合理分配资源
- 跨部门协作需要提前协调`;
  }

  if (promptLower.includes('代码') || promptLower.includes('code') || promptLower.includes('function')) {
    if (type === 'bad') {
      return 'function doIt(a, b) { return a + b; }';
    }
    return `/**
 * 计算两个数的和
 * @param {number} a - 第一个加数
 * @param {number} b - 第二个加数
 * @returns {number} 两个数的和
 * @throws {TypeError} 如果参数不是数字
 * @example
 * add(1, 2); // 返回 3
 */
function add(a: number, b: number): number {
  if (typeof a !== 'number' || typeof b !== 'number') {
    throw new TypeError('参数必须是数字');
  }
  return a + b;
}

// 使用示例
const result = add(1, 2);
console.log(result); // 输出: 3`;
  }

  if (promptLower.includes('翻译') || promptLower.includes('translate')) {
    if (type === 'bad') {
      return 'The translation is: hello world';
    }
    return `## 翻译结果

**原文**：Hello World

**译文**：你好，世界

---
**翻译说明**：
- 这是一句经典的编程入门语句
- "Hello" 译为 "你好"
- "World" 译为 "世界"

**使用场景**：通常用于编程教程的第一示例程序`;
  }

  // Default mock responses
  if (type === 'bad') {
    return '这是一个简单的回复，没有具体的结构和细节。';
  }

  return `## 响应内容

感谢您的提问！以下是详细回复：

### 主要内容
1. **第一点**：详细说明了核心概念
2. **第二点**：提供了实际应用场景
3. **第三点**：给出了具体执行建议

### 执行步骤
- 步骤一：明确目标
- 步骤二：制定计划
- 步骤三：执行并反馈

### 注意事项
> 请根据实际情况灵活调整上述建议。

希望这些建议对您有所帮助！`;
}

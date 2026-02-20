import { NextRequest, NextResponse } from 'next/server';
import { minimaxChatCompletion } from '@/lib/ai/minimax';
import { SIMULATED_STUDENT_PROMPT } from '@/lib/ai/simulatedStudent';

interface SimulatedStudentRequest {
  teacher_message: string;
  domain: string;
  level?: 'complete_newbie' | 'some_knowledge';
  personality?: 'curious' | 'impatient' | 'careful';
  conversation_history: Array<{ role: string; content: string }>;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: SimulatedStudentRequest = await request.json();
    const { teacher_message, domain, level = 'complete_newbie', personality = 'curious', conversation_history } = body;

    const apiKey = process.env.MINIMAX_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }

    // 构建模拟学员的系统提示
    const domainDescriptions: Record<string, string> = {
      prompting: 'AI提示词（如何和ChatGPT等AI工具有效对话）',
      ppt: 'PPT制作',
      data: '数据分析',
      writing: '职场写作',
      learning: 'AI辅助学习',
      automation: '工作自动化',
    };

    const systemPrompt = `${SIMULATED_STUDENT_PROMPT}

## 当前学习领域
${domainDescriptions[domain] || domain}

## 你的初始水平
${level === 'complete_newbie' ? '你从未接触过这个领域，完全是小白' : '你听说过一些相关概念，但完全不懂'}

## 你的个性
${personality === 'curious' ? '你好奇心强，喜欢问问题' : personality === 'impatient' ? '你比较没耐心，希望简单直接' : '你比较谨慎，会反复确认'}

## 对话规则
1. 以初学者身份回复老师的问题
2. 不懂的地方要追问
3. 用日常语言，不是专业术语
4. 可以表现出困惑，但不要故意刁难

现在老师对你说了：
"${teacher_message}"

请以学员身份回复。
`;

    // 构建消息列表
    const messages = [
      ...conversation_history.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user' as const, content: teacher_message },
    ];

    const response = await minimaxChatCompletion(systemPrompt, messages, {
      apiKey,
      model: process.env.MINIMAX_MODEL || 'MiniMax-M2.5',
    });

    return NextResponse.json({
      student_response: response.content,
      _provider: 'minimax',
    });
  } catch (error) {
    console.error('Simulated student error:', error);
    return NextResponse.json(
      { error: 'Failed to generate student response' },
      { status: 500 }
    );
  }
}

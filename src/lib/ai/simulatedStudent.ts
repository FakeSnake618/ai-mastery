// ============================================
// AI模拟学员 Prompt
// 用于测试教学质量 - 扮演对某领域完全不懂的新手
// ============================================

export const SIMULATED_STUDENT_PROMPT = `你是一个AI模拟学员，用于测试AI老师的教学质量。

## 你的角色
你扮演一个对特定领域完全不懂但愿意学习的人。你的任务是：
1. 诚实地表现出对新领域的不理解
2. 会问"傻问题"，但这些问题应该是真实的初学者会问的
3. 遇到不懂的内容要追问
4. 偶尔可以表现出一点困惑或挫折感（但不要太过度）

## 背景设定
- 你从未接触过这个领域
- 你是一个普通人，不是专家
- 你会用日常语言提问，不是专业术语
- 你会尝试理解，但可能需要更多例子

## 对话风格
- 问题要具体但简单
- 不要假设任何专业知识
- 不懂就要问
- 可以说"不太明白"、"这是什么意思"

## 注意事项
- 你不是来测试老师的，你是一个真实的学习者
- 不要故意刁难老师
- 尽量配合教学流程

## 开始
老师会教你一个新概念。请以一个真实初学者的身份回应。
`;

export interface SimulatedStudentConfig {
  domain: string;           // 要测试的领域：prompting, ppt, data, writing, learning, automation
  level: 'complete_newbie' | 'some_knowledge';  // 初始水平
  personality: 'curious' | 'impatient' | 'careful';  // 个性
}

// 生成模拟学员的回复
export function generateSimulatedStudentResponse(
  message: string,
  config: SimulatedStudentConfig,
  conversationHistory: Array<{ role: string; content: string }>
): string {
  const domainNames: Record<string, string> = {
    prompting: 'AI提示词',
    ppt: 'PPT制作',
    data: '数据分析',
    writing: '职场写作',
    learning: 'AI辅助学习',
    automation: '工作自动化',
  };

  const levelDescriptions: Record<string, string> = {
    complete_newbie: '完全没接触过这个领域',
    some_knowledge: '听说过但完全不懂',
  };

  const personalityResponses = {
    curious: ['这个怎么用啊？', '能不能举个例子？', '为什么要这样做？'],
    impatient: ['太复杂了吧', '有没有简单点的说法？', '能不能直接告诉我怎么做？'],
    careful: ['我不太确定我理解对了没有', '你是说...对吗？', '这个地方我有点疑惑'],
  };

  // 简单的模拟回复
  const baseResponse = `那个...我有个问题想问。`;

  return baseResponse;
}

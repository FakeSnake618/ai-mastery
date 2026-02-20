// 技能元数据 - 包含所有72个技能的名称、描述和等级

export interface SkillMeta {
  id: string;
  domain: string;
  domainName: string;
  level: number;
  title: string;
  description: string;
  emoji: string;
}

export const DOMAIN_INFO: Record<string, { name: string; emoji: string; color: string }> = {
  prompting_basics: { name: '提示词基础', emoji: '💬', color: 'from-blue-500 to-blue-600' },
  work_writing: { name: '职场写作', emoji: '✍️', color: 'from-green-500 to-green-600' },
  learning: { name: '学习与成长', emoji: '📚', color: 'from-purple-500 to-purple-600' },
  data_analysis: { name: '数据分析', emoji: '📊', color: 'from-orange-500 to-orange-600' },
  ppt_making: { name: 'PPT制作', emoji: '📽️', color: 'from-pink-500 to-pink-600' },
  automation: { name: '自动化', emoji: '🤖', color: 'from-cyan-500 to-cyan-600' },
};

export const TEACHER_INFO: Record<string, { name: string; emoji: string; description: string }> = {
  orchestrator: { name: 'AI教学委员', emoji: '🎓', description: '帮你找到最适合的学习路径' },
  prompting_coach: { name: '提示词教练·小P', emoji: '🎯', description: '擅长用对比教学，让你快速掌握要点' },
  work_writing_coach: { name: '职场写作教练·小W', emoji: '✍️', description: '帮你写出专业高效的职场文档' },
  learning_coach: { name: '学习教练·小L', emoji: '📚', description: '帮你用AI加速学习新知识' },
  data_coach: { name: '数据教练·小D', emoji: '📊', description: '让数据分析变得简单易懂' },
  ppt_coach: { name: '演示教练·小PPT', emoji: '📽️', description: '帮你做出惊艳的演示文稿' },
  automation_coach: { name: '自动化教练·小A', emoji: '🤖', description: '帮你自动化重复性工作' },
};

export const SKILLS: SkillMeta[] = [
  // 提示词基础 (pb_01 - pb_12)
  { id: 'pb_01', domain: 'prompting_basics', domainName: '提示词基础', level: 1, title: '建立AI思维模型', description: '理解AI能做什么、不能做什么', emoji: '🧠' },
  { id: 'pb_02', domain: 'prompting_basics', domainName: '提示词基础', level: 1, title: '提示词四要素', description: '掌握提示词的核心结构', emoji: '📝' },
  { id: 'pb_03', domain: 'prompting_basics', domainName: '提示词基础', level: 1, title: '角色设定与背景', description: '给AI一个身份和情境', emoji: '🎭' },
  { id: 'pb_04', domain: 'prompting_basics', domainName: '提示词基础', level: 1, title: '约束与输出格式', description: '让AI按你想要的方式输出', emoji: '📐' },
  { id: 'pb_05', domain: 'prompting_basics', domainName: '提示词基础', level: 2, title: '用示例教AI', description: '通过例子让AI理解你的期望', emoji: '💡' },
  { id: 'pb_06', domain: 'prompting_basics', domainName: '提示词基础', level: 2, title: '多轮对话控场', description: '把复杂任务拆成多步完成', emoji: '🔄' },
  { id: 'pb_07', domain: 'prompting_basics', domainName: '提示词基础', level: 2, title: '让AI自我检查', description: '让AI检查和改进自己的输出', emoji: '🔍' },
  { id: 'pb_08', domain: 'prompting_basics', domainName: '提示词基础', level: 2, title: '用AI优化提示词', description: '让AI帮你改进提示词', emoji: '✨' },
  { id: 'pb_09', domain: 'prompting_basics', domainName: '提示词基础', level: 3, title: '处理长文档', description: '让AI帮你阅读和总结长文', emoji: '📄' },
  { id: 'pb_10', domain: 'prompting_basics', domainName: '提示词基础', level: 3, title: '多文档综合分析', description: '让AI同时处理多个来源的信息', emoji: '📑' },
  { id: 'pb_11', domain: 'prompting_basics', domainName: '提示词基础', level: 3, title: '让AI帮你决策', description: '用AI辅助做复杂决策', emoji: '⚖️' },
  { id: 'pb_12', domain: 'prompting_basics', domainName: '提示词基础', level: 3, title: '建立你的提示词库', description: '积累和复用高效提示词', emoji: '🗃️' },

  // 职场写作 (ww_01 - ww_12)
  { id: 'ww_01', domain: 'work_writing', domainName: '职场写作', level: 1, title: '用AI写邮件', description: '快速写出专业的邮件', emoji: '📧' },
  { id: 'ww_02', domain: 'work_writing', domainName: '职场写作', level: 1, title: '用AI润色文字', description: '让文字更专业流畅', emoji: '✒️' },
  { id: 'ww_03', domain: 'work_writing', domainName: '职场写作', level: 1, title: '用AI改写语气', description: '调整文字的语气和风格', emoji: '🗣️' },
  { id: 'ww_04', domain: 'work_writing', domainName: '职场写作', level: 1, title: '用AI写回复', description: '快速回复各类消息', emoji: '💬' },
  { id: 'ww_05', domain: 'work_writing', domainName: '职场写作', level: 2, title: '用AI写工作总结', description: '高效完成工作总结报告', emoji: '📋' },
  { id: 'ww_06', domain: 'work_writing', domainName: '职场写作', level: 2, title: '用AI写通知公告', description: '写出清晰的通知和公告', emoji: '📢' },
  { id: 'ww_07', domain: 'work_writing', domainName: '职场写作', level: 2, title: '用AI写会议纪要', description: '快速整理会议要点', emoji: '📝' },
  { id: 'ww_08', domain: 'work_writing', domainName: '职场写作', level: 2, title: '用AI写产品描述', description: '写出吸引人的产品文案', emoji: '🏷️' },
  { id: 'ww_09', domain: 'work_writing', domainName: '职场写作', level: 3, title: '用AI写项目报告', description: '完成专业的项目报告', emoji: '📊' },
  { id: 'ww_10', domain: 'work_writing', domainName: '职场写作', level: 3, title: '用AI写商业信函', description: '写出正式的商业信函', emoji: '📬' },
  { id: 'ww_11', domain: 'work_writing', domainName: '职场写作', level: 3, title: '用AI写方案文档', description: '构建完整的方案文档', emoji: '📑' },
  { id: 'ww_12', domain: 'work_writing', domainName: '职场写作', level: 3, title: '用AI自我审稿', description: '检查和改进你的文档', emoji: '🔍' },

  // 学习与成长 (la_01 - la_12)
  { id: 'la_01', domain: 'learning', domainName: '学习与成长', level: 1, title: '用AI解释概念', description: '让AI用简单语言解释复杂概念', emoji: '💡' },
  { id: 'la_02', domain: 'learning', domainName: '学习与成长', level: 1, title: '用AI回答问题', description: '学会向AI提问获得好答案', emoji: '❓' },
  { id: 'la_03', domain: 'learning', domainName: '学习与成长', level: 1, title: '用AI举例子', description: '通过例子加深理解', emoji: '📌' },
  { id: 'la_04', domain: 'learning', domainName: '学习与成长', level: 1, title: '用AI做类比', description: '用熟悉的事物理解新知识', emoji: '🔗' },
  { id: 'la_05', domain: 'learning', domainName: '学习与成长', level: 2, title: '用AI定制学习计划', description: '制定适合自己的学习计划', emoji: '📅' },
  { id: 'la_06', domain: 'learning', domainName: '学习与成长', level: 2, title: '用AI做知识卡片', description: '制作方便复习的知识卡片', emoji: '🗂️' },
  { id: 'la_07', domain: 'learning', domainName: '学习与成长', level: 2, title: '用AI快速入门', description: '快速了解一个新领域', emoji: '🚀' },
  { id: 'la_08', domain: 'learning', domainName: '学习与成长', level: 2, title: '用AI做阅读笔记', description: '把阅读内容变成自己的知识', emoji: '📖' },
  { id: 'la_09', domain: 'learning', domainName: '学习与成长', level: 3, title: '用AI备考策略', description: '制定高效的考试复习策略', emoji: '📝' },
  { id: 'la_10', domain: 'learning', domainName: '学习与成长', level: 3, title: '用AI模拟面试', description: '通过模拟练习准备面试', emoji: '🎤' },
  { id: 'la_11', domain: 'learning', domainName: '学习与成长', level: 3, title: '用AI学新技能', description: '系统学习一门新技能', emoji: '🎯' },
  { id: 'la_12', domain: 'learning', domainName: '学习与成长', level: 3, title: '用AI建立知识体系', description: '把零散知识整理成体系', emoji: '🏗️' },

  // 数据分析 (ds_01 - ds_12)
  { id: 'ds_01', domain: 'data_analysis', domainName: '数据分析', level: 1, title: '用AI看懂表格', description: '快速理解表格数据的含义', emoji: '📊' },
  { id: 'ds_02', domain: 'data_analysis', domainName: '数据分析', level: 1, title: '用AI发现规律', description: '从数据中找出规律和趋势', emoji: '📈' },
  { id: 'ds_03', domain: 'data_analysis', domainName: '数据分析', level: 1, title: '用AI做对比', description: '对数据进行有意义的比较', emoji: '⚖️' },
  { id: 'ds_04', domain: 'data_analysis', domainName: '数据分析', level: 1, title: '用AI找异常', description: '发现数据中的异常值', emoji: '🔎' },
  { id: 'ds_05', domain: 'data_analysis', domainName: '数据分析', level: 2, title: '用AI做可视化', description: '选择合适的图表展示数据', emoji: '📉' },
  { id: 'ds_06', domain: 'data_analysis', domainName: '数据分析', level: 2, title: '用AI写数据解读', description: '用文字解释数据含义', emoji: '✍️' },
  { id: 'ds_07', domain: 'data_analysis', domainName: '数据分析', level: 2, title: '用AI建立统计直觉', description: '理解数据背后的统计意义', emoji: '🧮' },
  { id: 'ds_08', domain: 'data_analysis', domainName: '数据分析', level: 2, title: '用AI做预测和情景', description: '基于数据进行预测分析', emoji: '🔮' },
  { id: 'ds_09', domain: 'data_analysis', domainName: '数据分析', level: 3, title: '用AI做报表自动化', description: '设计和自动化定期报表', emoji: '📋' },
  { id: 'ds_10', domain: 'data_analysis', domainName: '数据分析', level: 3, title: '用AI做数据对比分析', description: '找出数据差异的原因', emoji: '🔍' },
  { id: 'ds_11', domain: 'data_analysis', domainName: '数据分析', level: 3, title: '用AI做用户分群分析', description: '对用户进行分类分析', emoji: '👥' },
  { id: 'ds_12', domain: 'data_analysis', domainName: '数据分析', level: 3, title: '用AI做数据故事化', description: '把数据变成打动人的故事', emoji: '📖' },

  // PPT制作 (pp_01 - pp_12)
  { id: 'pp_01', domain: 'ppt_making', domainName: 'PPT制作', level: 1, title: '用AI生成大纲', description: '快速生成PPT结构大纲', emoji: '📑' },
  { id: 'pp_02', domain: 'ppt_making', domainName: 'PPT制作', level: 1, title: '用AI写页面标题', description: '写出吸引人的页面标题', emoji: '✏️' },
  { id: 'pp_03', domain: 'ppt_making', domainName: 'PPT制作', level: 1, title: '用AI精简文字', description: '把长内容变成要点', emoji: '✂️' },
  { id: 'pp_04', domain: 'ppt_making', domainName: 'PPT制作', level: 1, title: '用AI想结构', description: '设计清晰的内容结构', emoji: '🏗️' },
  { id: 'pp_05', domain: 'ppt_making', domainName: 'PPT制作', level: 2, title: '用AI找配图思路', description: '获得配图和设计灵感', emoji: '🖼️' },
  { id: 'pp_06', domain: 'ppt_making', domainName: 'PPT制作', level: 2, title: '用AI设计金句', description: '写出让人记住的金句', emoji: '💎' },
  { id: 'pp_07', domain: 'ppt_making', domainName: 'PPT制作', level: 2, title: '用AI画框架图', description: '设计流程图和架构图', emoji: '📐' },
  { id: 'pp_08', domain: 'ppt_making', domainName: 'PPT制作', level: 2, title: '用AI写演讲备注', description: '写演讲时要说的内容', emoji: '📝' },
  { id: 'pp_09', domain: 'ppt_making', domainName: 'PPT制作', level: 3, title: '用AI设计PPT配色', description: '设计专业的配色方案', emoji: '🎨' },
  { id: 'pp_10', domain: 'ppt_making', domainName: 'PPT制作', level: 3, title: '用AI优化PPT文字', description: '优化PPT上的文字表达', emoji: '✨' },
  { id: 'pp_11', domain: 'ppt_making', domainName: 'PPT制作', level: 3, title: '用AI设计PPT动画', description: '设计合适的动画效果', emoji: '🎬' },
  { id: 'pp_12', domain: 'ppt_making', domainName: 'PPT制作', level: 3, title: '用AI做PPT整体审查', description: '检查PPT是否完整专业', emoji: '🔍' },

  // 自动化 (ac_01 - ac_12)
  { id: 'ac_01', domain: 'automation', domainName: '自动化', level: 1, title: '用AI写Excel公式', description: '快速写出复杂的Excel公式', emoji: '📊' },
  { id: 'ac_02', domain: 'automation', domainName: '自动化', level: 1, title: '用AI处理文本', description: '批量处理和转换文本', emoji: '📄' },
  { id: 'ac_03', domain: 'automation', domainName: '自动化', level: 1, title: '用AI生成测试数据', description: '快速生成测试用的数据', emoji: '🧪' },
  { id: 'ac_04', domain: 'automation', domainName: '自动化', level: 1, title: '用AI写正则表达式', description: '写出复杂的正则表达式', emoji: '🔍' },
  { id: 'ac_05', domain: 'automation', domainName: '自动化', level: 2, title: '用AI写简单脚本', description: '写自动化脚本处理任务', emoji: '⚙️' },
  { id: 'ac_06', domain: 'automation', domainName: '自动化', level: 2, title: '用AI处理文件', description: '批量操作文件和文件夹', emoji: '📁' },
  { id: 'ac_07', domain: 'automation', domainName: '自动化', level: 2, title: '用AI设定时任务', description: '配置定时自动执行的任务', emoji: '⏰' },
  { id: 'ac_08', domain: 'automation', domainName: '自动化', level: 2, title: '用AI加异常处理', description: '给代码加上错误处理', emoji: '🛡️' },
  { id: 'ac_09', domain: 'automation', domainName: '自动化', level: 3, title: '用AI写日志记录', description: '给程序加上日志功能', emoji: '📋' },
  { id: 'ac_10', domain: 'automation', domainName: '自动化', level: 3, title: '用AI做批量处理', description: '一次处理多个文件或数据', emoji: '📦' },
  { id: 'ac_11', domain: 'automation', domainName: '自动化', level: 3, title: '用AI调用API', description: '写调用外部API的代码', emoji: '🔗' },
  { id: 'ac_12', domain: 'automation', domainName: '自动化', level: 3, title: '用AI整合自动化流程', description: '把多个步骤整合成流程', emoji: '🔄' },
];

// 便捷查找映射
export const SKILL_MAP: Record<string, SkillMeta> = SKILLS.reduce((acc, skill) => {
  acc[skill.id] = skill;
  return acc;
}, {} as Record<string, SkillMeta>);

// 按领域分组
export const SKILLS_BY_DOMAIN: Record<string, SkillMeta[]> = SKILLS.reduce((acc, skill) => {
  if (!acc[skill.domain]) {
    acc[skill.domain] = [];
  }
  acc[skill.domain].push(skill);
  return acc;
}, {} as Record<string, SkillMeta[]>);

// 获取技能名称
export function getSkillName(skillId: string): string {
  return SKILL_MAP[skillId]?.title || skillId;
}

// 获取教师名称
export function getTeacherName(teacherId: string): string {
  return TEACHER_INFO[teacherId]?.name || teacherId;
}

// 获取领域名称
export function getDomainName(domain: string): string {
  return DOMAIN_INFO[domain]?.name || domain;
}

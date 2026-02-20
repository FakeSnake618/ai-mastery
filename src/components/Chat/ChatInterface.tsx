'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAppStore } from '@/lib/store';
import { ChatMessage } from '@/types';
import TeachingProgress from '@/components/ProgressBar/TeachingProgress';
import { TeachingStep } from '@/lib/teachingStateMachine';
import { useVoice } from '@/lib/voice/useVoice';
import { getSkillName, getTeacherName, TEACHER_INFO } from '../../../content/skillMetadata';
import CompareView from '@/components/CompareView/CompareView';
import TakeawayCard from '@/components/TakeawayCard/TakeawayCard';
import ExecutionResult from '@/components/ExecutionResult/ExecutionResult';
import { executePrompt, compareOutputs } from '@/lib/promptExecutor';
import { getPersonalizedGreeting, SkillRecommendation } from '@/lib/skillRecommendation';
import { CoachTransitionCard } from '@/components/CoachTransition';
import PracticeInput from './PracticeInput';

// 追问问题模板 - 根据技能类型
function getProbingQuestion(skillName: string): string {
  const questions: Record<string, string> = {
    '建立AI思维模型': '你能告诉我平时用AI做什么比较多吗？比如写作、查资料，还是其他？',
    '提示词四要素': '你现在对提示词有多少了解？是完全新手，还是已经知道一些基础？',
    '角色设定与背景': '你主要想用AI来做什么类型的任务？',
    '用AI理清表达': '你平时需要写什么类型的文档比较多？',
    'AI辅助学习基础': '你是想提升自己的学习效率，还是帮别人学习？',
    '数据解读入门': '你平时会处理什么类型的数据？',
    'PPT大纲生成': '你主要做什么类型的演示比较多？工作汇报还是个人展示？',
    '自动化思维': '你平时有什么重复性的工作想自动化吗？',
  };

  return questions[skillName] || '能告诉我更多关于你的需求吗？';
}

// Skill content interface
interface SkillContent {
  skill_id: string;
  domain: string;
  title: string;
  demo?: {
    bad_prompt: string;
    good_prompt: string;
    comparison_note?: string;
  };
  recap?: {
    summary_template: string;
    takeaway_card: string;
    next_skill_suggestion?: string;
  };
}

// Avatar component for teachers
function TeacherAvatar({ teacherId, size = 'md' }: { teacherId: string; size?: 'sm' | 'md' | 'lg' }) {
  const avatars: Record<string, string> = {
    orchestrator: '🎓',
    prompting_coach: '🎯',
    work_writing_coach: '✍️',
    learning_coach: '📚',
    data_coach: '📊',
    ppt_coach: '📽️',
    automation_coach: '🤖',
  };

  const sizeClasses = {
    sm: 'w-8 h-8 text-lg',
    md: 'w-10 h-10 text-xl',
    lg: 'w-12 h-12 text-2xl',
  };

  return (
    <div className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-primary-light to-primary flex items-center justify-center shadow-md`}>
      <span>{avatars[teacherId] || '🤖'}</span>
    </div>
  );
}

// Single message component
function MessageBubble({ message, onSpeak }: { message: ChatMessage; onSpeak?: (text: string) => void }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} mb-4 animate-message-appear`}>
      {!isUser && <TeacherAvatar teacherId={message.teacher_id || 'orchestrator'} />}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-primary text-white rounded-tr-md'
            : 'bg-card-bg shadow-md border border-card-border rounded-tl-md'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose prose-sm max-w-none prose-p:my-2 prose-headings:my-3 prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
            {onSpeak && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSpeak(message.content);
                }}
                className="mt-2 text-xs text-muted hover:text-primary flex items-center gap-1 transition-colors"
              >
                🔊 播放语音
              </button>
            )}
          </div>
        )}
      </div>
      {isUser && <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300">👤</div>}
    </div>
  );
}

// Typing indicator with enhanced visual
function TypingIndicator() {
  return (
    <div className="flex gap-3 mb-4 animate-fade-in">
      <TeacherAvatar teacherId="orchestrator" />
      <div className="bg-card-bg shadow-md border border-card-border rounded-2xl rounded-tl-md px-4 py-3 visual-glow-cyan">
        <div className="typing-indicator animate-typing-pulse">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
}

// Teacher transition card
function TeacherTransitionCard({
  teacherId,
  skillId,
  onConfirm,
}: {
  teacherId: string;
  skillId: string;
  onConfirm: () => void;
}) {
  const teacherInfo = TEACHER_INFO[teacherId];
  const skillName = getSkillName(skillId);

  return (
    <div className="animate-fade-in-up mb-4 p-6 bg-gradient-to-r from-primary/5 to-primary-light/5 dark:from-primary/10 dark:to-primary-light/10 rounded-2xl border border-primary/20">
      <div className="flex items-center gap-4 mb-4">
        <TeacherAvatar teacherId={teacherId} size="lg" />
        <div>
          <h3 className="font-bold text-lg">{teacherInfo?.name || teacherId}</h3>
          <p className="text-sm text-muted">{teacherInfo?.description || '即将开始教学'}</p>
        </div>
      </div>
      <div className="bg-card-bg rounded-xl p-4 mb-4 border border-card-border">
        <p className="text-sm text-muted mb-1">即将学习</p>
        <p className="font-semibold">{skillName}</p>
      </div>
      <button
        onClick={onConfirm}
        className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-colors"
      >
        开始学习
      </button>
    </div>
  );
}

// Skill unlock notification
function SkillUnlockNotification({
  skillId,
  status,
  xpEarned,
  onClose,
}: {
  skillId: string;
  status: string;
  xpEarned: number;
  onClose: () => void;
}) {
  const skillName = getSkillName(skillId);

  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-24 right-4 z-50 animate-skill-unlock">
      <div className="bg-card-bg rounded-xl shadow-lg border border-success p-4 max-w-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
            <span className="text-2xl">🎉</span>
          </div>
          <div>
            <p className="font-bold text-success">技能解锁！</p>
            <p className="text-sm">{skillName}</p>
          </div>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">
            {status === 'mastered' ? '已掌握' : '学习中'}
          </span>
          <span className="text-warning font-medium">+{xpEarned} XP</span>
        </div>
      </div>
    </div>
  );
}

// Recommendation reasoning display component
function RecommendationReasoningCard({
  recommendation,
  onClose,
}: {
  recommendation: SkillRecommendation;
  onClose: () => void;
}) {
  const skillName = getSkillNameById(recommendation.skillId);

  return (
    <div className="animate-fade-in-up mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">💡</span>
          <span className="font-semibold text-blue-800 dark:text-blue-200">推荐理由</span>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          ✕
        </button>
      </div>
      <div className="mb-2">
        <span className="font-medium text-blue-700 dark:text-blue-300">推荐技能：</span>
        <span className="text-blue-900 dark:text-blue-100">{skillName}</span>
        <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
          recommendation.priority === 'essential' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' :
          recommendation.priority === 'recommended' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' :
          'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
        }`}>
          {recommendation.priority === 'essential' ? '强烈推荐' :
           recommendation.priority === 'recommended' ? '推荐' : '可选'}
        </span>
      </div>
      <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
        {recommendation.reasons.map((reason, index) => (
          <li key={index} className="flex items-start gap-2">
            <span className="text-blue-500 mt-0.5">•</span>
            <span>{reason}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        <span className="font-medium">预期收益：</span>
        {recommendation.estimatedBenefit}
      </div>
    </div>
  );
}

// Helper function to get skill name by ID
function getSkillNameById(skillId: string): string {
  const skillNames: Record<string, string> = {
    pb_01: '建立AI思维模型',
    pb_02: '提示词四要素',
    pb_03: '角色设定与背景',
    pb_04: '约束与输出格式',
    pb_05: 'Few-shot示例',
    pb_06: '迭代式对话',
    pb_07: '自检清单/Rubric',
    pb_08: '事实核查意识',
    pb_09: '隐私与脱敏',
    pb_10: '工具化工作流',
    pb_11: '长文处理',
    pb_12: '个人提示词库',
    ww_01: '用AI理清表达',
    la_01: 'AI辅助学习基础',
    ds_01: '数据解读入门',
    pp_01: 'PPT大纲生成',
    ac_01: '自动化思维',
  };
  return skillNames[skillId] || skillId;
}

// Voice button component with enhanced visual
function VoiceButton({
  isListening,
  isSpeaking,
  isSupported,
  onStart,
  onStop,
  disabled,
}: {
  isListening: boolean;
  isSpeaking: boolean;
  isSupported: boolean;
  onStart: () => void;
  onStop: () => void;
  disabled: boolean;
}) {
  if (!isSupported) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={isListening ? onStop : onStart}
      disabled={disabled || isSpeaking}
      className={`
        flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center
        transition-all duration-300 relative overflow-hidden
        ${isListening
          ? 'bg-red-500 text-white animate-pulse-ring'
          : isSpeaking
          ? 'bg-blue-500 text-white animate-active-glow'
          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
        }
        ${(disabled || isSpeaking) ? 'opacity-50 cursor-not-allowed' : ''}
      `}
      title={isListening ? '点击停止录音' : isSpeaking ? '正在播放...' : '点击开始语音输入'}
    >
      {/* Ripple effect when listening */}
      {isListening && (
        <>
          <span className="absolute inset-0 rounded-xl animate-pulse-ring bg-red-400 opacity-50" />
          <span className="absolute inset-0 rounded-xl animate-pulse-ring bg-red-400 opacity-30" style={{ animationDelay: '0.5s' }} />
        </>
      )}
      {isSpeaking ? (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
        </svg>
      )}
    </button>
  );
}

// Helper function to parse takeaway points from recap content
function parseTakeawayPoints(takeawayCard: string): string[] {
  const lines = takeawayCard.split('\n');
  const points: string[] = [];

  for (const line of lines) {
    // Match lines that start with ☑️, ✓, -, *, or numbers
    const match = line.match(/^[☑️✓\-\*•]\s*(.+)$|^(\d+[\.\)、])\s*(.+)$/);
    if (match) {
      const point = match[1] || match[3];
      if (point && point.trim()) {
        points.push(point.trim());
      }
    }
  }

  // If no structured points found, return the whole content as a single point
  if (points.length === 0) {
    // Remove the title line if present
    const contentLines = lines.filter(l => !l.includes('━') && !l.startsWith('📋'));
    if (contentLines.length > 0) {
      points.push(contentLines.join(' ').trim());
    }
  }

  return points;
}

export default function ChatInterface() {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [autoSpeak, setAutoSpeak] = useState(false); // Disabled by default for debugging

  const {
    messages,
    addMessage,
    isTyping,
    setIsTyping,
    currentTeacherId,
    setCurrentTeacher,
    currentSkillId,
    setCurrentSkill,
    teachingStep,
    setTeachingStep,
    updateSkillStatus,
    addXP,
    pendingTeacherSwitch,
    setPendingTeacherSwitch,
    showTeacherTransition,
    setShowTeacherTransition,
    user,
    incrementSessionCount,
    getRecommendedSkills,
    updateInferredProfile,
  } = useAppStore();

  // Voice hook
  const {
    isSupported: voiceSupported,
    isListening,
    isSpeaking,
    startListening,
    stopListening,
    speak,
    setUseDoubaoTTS,
    isUsingDoubaoTTS,
  } = useVoice({
    onSTT: (text) => {
      setInput(text);
      // Auto submit after voice input
      if (text.trim()) {
        setTimeout(() => {
          const form = inputRef.current?.form;
          if (form) {
            form.requestSubmit();
          }
        }, 500);
      }
    },
    onTTSStart: () => {
      // TTS started
    },
    onTTSEnd: () => {
      // TTS ended
    },
    preferDoubaoTTS: true, // 优先使用豆包TTS
  });

  // Skill content state for CompareView and TakeawayCard
  const [currentSkillContent, setCurrentSkillContent] = useState<SkillContent | null>(null);
  const [showCompareView, setShowCompareView] = useState(false);
  const [showTakeawayCard, setShowTakeawayCard] = useState(false);

  // AI Execution state
  const [demoOutputs, setDemoOutputs] = useState<{ badOutput: string; goodOutput: string } | null>(null);
  const [isExecutingDemo, setIsExecutingDemo] = useState(false);
  const [userPromptOutput, setUserPromptOutput] = useState<string>('');
  const [isExecutingUserPrompt, setIsExecutingUserPrompt] = useState(false);
  const [showPracticeResult, setShowPracticeResult] = useState(false);

  // Recommendation and personalization state
  const [currentRecommendation, setCurrentRecommendation] = useState<SkillRecommendation | null>(null);
  const [showRecommendationReasoning, setShowRecommendationReasoning] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(true);

  // Initialize personalized greeting on first load
  useEffect(() => {
    if (isFirstVisit && messages.length === 0) {
      // Increment session count
      incrementSessionCount();

      // Get personalized greeting
      const greeting = getPersonalizedGreeting(
        user,
        user.stats.session_count || 0,
        user.stats.last_session_date
      );

      // Add greeting message
      addMessage({
        role: 'assistant',
        content: greeting,
        teacher_id: 'orchestrator',
      });

      // Get initial skill recommendation
      const recommendation = getRecommendedSkills();
      if (recommendation) {
        setCurrentRecommendation(recommendation);
      }

      setIsFirstVisit(false);
    }
  }, [isFirstVisit, messages.length, user, incrementSessionCount, addMessage, getRecommendedSkills]);

  // Load skill content when skill changes
  useEffect(() => {
    if (!currentSkillId) {
      setCurrentSkillContent(null);
      setShowCompareView(false);
      setShowTakeawayCard(false);
      return;
    }

    // Load skill JSON via API
    fetch(`/api/skill/${currentSkillId}`)
      .then((res) => res.json())
      .then((data) => {
        setCurrentSkillContent(data);
      })
      .catch((err) => {
        console.error('Failed to load skill content:', err);
      });
  }, [currentSkillId]);

  // Show CompareView when entering demo step
  useEffect(() => {
    if (teachingStep === 'demo' && currentSkillContent?.demo) {
      setShowCompareView(true);
    } else {
      setShowCompareView(false);
    }
  }, [teachingStep, currentSkillContent]);

  // Show TakeawayCard when entering recap step
  useEffect(() => {
    if (teachingStep === 'recap' && currentSkillContent?.recap) {
      setShowTakeawayCard(true);
    }
  }, [teachingStep, currentSkillContent]);

  // Reset execution state when skill changes
  useEffect(() => {
    setDemoOutputs(null);
    setUserPromptOutput('');
    setShowPracticeResult(false);
  }, [currentSkillId]);

  // Handle demo execution completion
  const handleDemoExecutionComplete = useCallback((badOutput: string, goodOutput: string) => {
    setDemoOutputs({ badOutput, goodOutput });
  }, []);

  // Handle user prompt execution in practice step
  const handleExecuteUserPrompt = useCallback(async (prompt: string) => {
    if (!currentSkillId || isExecutingUserPrompt) return;

    setIsExecutingUserPrompt(true);
    setShowPracticeResult(true);

    try {
      const result = await executePrompt(prompt, currentSkillId);
      if (result.error) {
        setUserPromptOutput(`Error: ${result.error}`);
      } else {
        setUserPromptOutput(result.content);
      }
    } catch (error) {
      setUserPromptOutput(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsExecutingUserPrompt(false);
    }
  }, [currentSkillId, isExecutingUserPrompt]);

  // Speak new AI messages
  useEffect(() => {
    if (!autoSpeak) return;

    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === 'assistant' && !isSpeaking) {
      // Clean up markdown for speech
      const textToSpeak = lastMessage.content
        .replace(/```[\s\S]*?```/g, '') // Remove code blocks
        .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold
        .replace(/\*([^*]+)\*/g, '$1') // Remove italic
        .replace(/#{1,6}\s/g, '') // Remove headers
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links
        .replace(/\n+/g, ' ') // Replace newlines with spaces
        .trim();

      if (textToSpeak) {
        speak(textToSpeak);
      }
    }
  }, [messages, autoSpeak, speak, isSpeaking]);

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, []);

  useEffect(() => {
    // Only scroll when new messages arrive, not on every state change
    const timer = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timer);
  }, [messages.length, isTyping, scrollToBottom]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleTeacherSwitch = (teacherId: string, skillId: string) => {
    setCurrentTeacher(teacherId);
    setCurrentSkill(skillId);
    setTeachingStep('diagnose');
    setShowTeacherTransition(false);
    setPendingTeacherSwitch(null);

    const skillName = getSkillName(skillId);
    const teacherName = getTeacherName(teacherId);

    setTimeout(() => {
      addMessage({
        role: 'assistant',
        content: `嗨！我是${teacherName}，很高兴见到你！

让我们开始学习「${skillName}」吧！

首先，你之前用过ChatGPT或类似的AI工具吗？感觉怎么样？`,
        teacher_id: teacherId,
        skill_id: skillId,
      });
    }, 500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();

    // 用户主动切换阶段的意图检测
    const lowerMsg = userMessage.toLowerCase();
    if (lowerMsg.includes('实操') || lowerMsg.includes('练习') || lowerMsg.includes('开始做')) {
      setTeachingStep('practice');
    } else if (lowerMsg.includes('继续') || lowerMsg.includes('下一') || lowerMsg.includes('讲解')) {
      // 用户说继续，进入下一阶段
      if (teachingStep === 'diagnose') setTeachingStep('explain');
      else if (teachingStep === 'explain') setTeachingStep('demo');
      else if (teachingStep === 'demo') setTeachingStep('practice');
      else if (teachingStep === 'practice') setTeachingStep('feedback');
      else if (teachingStep === 'feedback') setTeachingStep('recap');
    }

    setInput('');

    addMessage({
      role: 'user',
      content: userMessage,
      teacher_id: currentTeacherId,
      skill_id: currentSkillId || undefined,
    });

    setIsTyping(true);

    try {
      // 获取之前保存的用户画像
      const storedProfileJson = localStorage.getItem('orchestrator_profile');
      const storedProfile = storedProfileJson ? JSON.parse(storedProfileJson) : null;

      // 合并用户画像到user_profile
      const userProfileWithOrchestrator = {
        ...user,
        orchestrator_profile: storedProfile,
      };

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          teacher_id: currentTeacherId,
          skill_id: currentSkillId,
          conversation_history: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          teaching_step: teachingStep,
          user_profile: userProfileWithOrchestrator,
        }),
      });

      const data = await response.json();

      // 处理教练切换 - 但要检查是否应该先追问
      if (data.action?.action === 'ROUTE_TEACHER') {
        const { selected_teacher_id, selected_skill_id } = data.action;

        // 检查对话轮次 - 如果是前几轮，先追问确认
        const userMessageCount = messages.filter(m => m.role === 'user').length;

        if (userMessageCount < 2 && currentTeacherId === 'orchestrator') {
          // 第一次对话，不立即跳转，而是追问更多信息
          const skillName = getSkillName(selected_skill_id);
          const confirmMessage = `我听到啦！你想做${skillName}相关的内容，对吧？

不过我想更了解一下你的具体情况：${getProbingQuestion(skillName)}`;

          addMessage({
            role: 'assistant',
            content: confirmMessage,
            teacher_id: currentTeacherId,
            skill_id: currentSkillId || undefined,
          });

          setIsTyping(false);
          return;
        }

        addMessage({
          role: 'assistant',
          content: data.content,
          teacher_id: currentTeacherId,
          skill_id: currentSkillId || undefined,
        });

        setTimeout(() => {
          setPendingTeacherSwitch({
            teacherId: selected_teacher_id,
            skillId: selected_skill_id,
          });
          setShowTeacherTransition(true);
        }, 500);

        setIsTyping(false);
        return;
      }

      addMessage({
        role: 'assistant',
        content: data.content,
        teacher_id: data.teacher_id || currentTeacherId,
        skill_id: currentSkillId || undefined,
        metadata: data.metadata,
      });

      if (data.metadata?.step) {
        setTeachingStep(data.metadata.step);
      } else {
        // Fallback: 从消息内容中检测教学阶段（6阶段全覆盖）
        const content = data.content || '';
        const lowerContent = content.toLowerCase();

        // diagnose - 诊断阶段
        if (content.includes('诊断') || content.includes('问你') || content.includes('先问') ||
            content.includes('了解') || content.includes('问一下') || content.includes('先问你') ||
            content.includes('之前有没有') || content.includes('你有没有')) {
          setTeachingStep('diagnose');
        }
        // explain - 讲解阶段
        else if (content.includes('讲解') || content.includes('告诉你') || content.includes('核心概念') ||
                 content.includes('知识点') || content.includes('我告诉你') || content.includes('这就是')) {
          setTeachingStep('explain');
        }
        // demo - 示范阶段
        else if (content.includes('示范') || content.includes('对比') || content.includes('看看区别') ||
                 content.includes('好例子') || content.includes('看个对比') || content.includes('来看看')) {
          setTeachingStep('demo');
        }
        // practice - 实操阶段（包括用户主动要求进入）
        else if (content.includes('实操') || content.includes('动手试试') || content.includes('来试试') ||
                 content.includes('轮到你') || content.includes('练习') || content.includes('试试看') ||
                 content.includes('你来写') || content.includes('写一个') || content.includes('进入实操')) {
          setTeachingStep('practice');
        }
        // feedback - 点评阶段
        else if (content.includes('点评') || content.includes('反馈') || content.includes('看看你的') ||
                 content.includes('评价') || content.includes('评估') || content.includes('写得好')) {
          setTeachingStep('feedback');
        }
        // recap - 总结阶段
        else if (content.includes('总结') || content.includes('外卖卡片') || content.includes('学会了') ||
                 content.includes('完成了') || content.includes('技能解锁') || content.includes('恭喜')) {
          setTeachingStep('recap');
        }
      }

      // 保存用户画像（来自orchestrator）
      if (data.metadata?.profile && currentTeacherId === 'orchestrator') {
        const profile = data.metadata.profile;
        // 更新推断的用户画像
        if (profile.learning_goal) {
          updateInferredProfile({ interests: [profile.learning_goal] });
        }
        // 保存画像信息到本地存储，供后续老师使用
        localStorage.setItem('orchestrator_profile', JSON.stringify(profile));
      }

      if (data.skill_unlock) {
        const { skill_id, status, xp_earned } = data.skill_unlock;
        updateSkillStatus('prompting_basics', skill_id, status);
        addXP(xp_earned);
      }
    } catch (error) {
      console.error('Chat error:', error);
      addMessage({
        role: 'assistant',
        content: '抱歉，我遇到了一些问题。请稍后再试。',
        teacher_id: 'orchestrator',
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleVoiceToggle = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Skill unlock notification state
  const [skillUnlockInfo, setSkillUnlockInfo] = useState<{
    skillId: string;
    status: string;
    xpEarned: number;
  } | null>(null);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.metadata?.step === 'recap' && lastMessage.role === 'assistant') {
      const content = lastMessage.content;
      if (content.includes('恭喜你完成了') || content.includes('技能解锁')) {
        const xpMatch = content.match(/\+(\d+)\s*XP/);
        const xpEarned = xpMatch ? parseInt(xpMatch[1]) : 50;

        if (currentSkillId) {
          setSkillUnlockInfo({
            skillId: currentSkillId,
            status: 'mastered',
            xpEarned,
          });
        }
      }
    }
  }, [messages, currentSkillId]);

  // Teaching progress state
  const [teachingProgress, setTeachingProgress] = useState<{
    step: TeachingStep;
    progress: number;
  } | null>(null);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.metadata?.step && currentSkillId) {
      setTeachingProgress({
        step: lastMessage.metadata.step as TeachingStep,
        progress: lastMessage.metadata.progress || 0,
      });
    }
  }, [messages, currentSkillId]);

  // Handle speak for message
  const handleSpeak = useCallback((text: string) => {
    const cleanText = text
      .replace(/```[\s\S]*?```/g, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\n+/g, ' ')
      .trim();

    if (cleanText) {
      speak(cleanText);
    }
  }, [speak]);

  return (
    <div className="flex flex-col h-full">
      {/* Header with voice controls */}
      <div className="flex items-center justify-between px-4 py-2 bg-card-bg/80 backdrop-blur-sm border-b border-card-border">
        {currentSkillId && currentTeacherId !== 'orchestrator' ? (
          <div className="text-xs flex items-center gap-2">
            <span className="px-2 py-1 bg-primary/10 rounded text-primary font-medium">
              {teachingProgress?.step || teachingStep || '学习中'}
            </span>
            <span className="text-muted">
              {teachingProgress?.progress || 0}%
            </span>
          </div>
        ) : (
          <div />
        )}

        {/* Voice control toggle */}
        <div className="flex items-center gap-2">
          {/* TTS Mode Toggle */}
          <button
            onClick={() => setUseDoubaoTTS(!isUsingDoubaoTTS)}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              isUsingDoubaoTTS
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            title={isUsingDoubaoTTS ? '当前使用豆包TTS，点击切换到浏览器TTS' : '当前使用浏览器TTS，点击切换到豆包TTS'}
          >
            {isUsingDoubaoTTS ? '🔊 豆包语音' : '🔊 浏览器语音'}
          </button>

          {/* TTS Test Button */}
          <button
            onClick={() => {
              console.log('[Test] Testing TTS...');
              speak('你好，这是一个语音测试。');
            }}
            className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded hover:bg-blue-200 dark:hover:bg-blue-900/50"
          >
            测试
          </button>

          <label className="flex items-center gap-2 text-sm text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={autoSpeak}
              onChange={(e) => setAutoSpeak(e.target.checked)}
              className="rounded border-input-border text-primary focus:ring-primary"
            />
            自动朗读
          </label>
          {isSpeaking && (
            <span className="text-xs text-blue-500 dark:text-blue-400 flex items-center gap-1">
              <span>🔊</span> 播放中...
            </span>
          )}
          {isListening && (
            <span className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
              <span>🎤</span> 录音中...
            </span>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 max-w-4xl mx-auto w-full">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            onSpeak={handleSpeak}
          />
        ))}

        {/* Recommendation reasoning display */}
        {showRecommendationReasoning && currentRecommendation && (
          <RecommendationReasoningCard
            recommendation={currentRecommendation}
            onClose={() => setShowRecommendationReasoning(false)}
          />
        )}

        {/* CompareView for demo step */}
        {showCompareView && currentSkillContent?.demo && (
          <CompareView
            badPrompt={currentSkillContent.demo.bad_prompt}
            goodPrompt={currentSkillContent.demo.good_prompt}
            skillId={currentSkillId || undefined}
            badOutput={demoOutputs?.badOutput}
            goodOutput={demoOutputs?.goodOutput}
            onExecutionComplete={handleDemoExecutionComplete}
            autoExecute={false}
          />
        )}

        {/* Practice step: Input area for user to write their prompt */}
        {teachingStep === 'practice' && (
          <div className="my-6 p-4 bg-gradient-to-r from-primary/5 to-success/5 rounded-xl border-2 border-primary/20">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">✍️</span>
              <h3 className="font-bold text-lg">现在轮到你来试试！</h3>
            </div>
            <p className="text-sm text-muted mb-4">根据刚才学到的技巧，在这里写下你的提示词：</p>
            {!showPracticeResult ? (
              <PracticeInput
                skillId={currentSkillId || ''}
                onSubmit={handleExecuteUserPrompt}
                isLoading={isExecutingUserPrompt}
              />
            ) : (
              <div className="my-4 animate-fade-in-up">
                <ExecutionResult
                  output={userPromptOutput}
                  label="AI对你提示词的回复"
                  type="neutral"
                  isLoading={isExecutingUserPrompt}
                  showQuality={true}
                />
              </div>
            )}
          </div>
        )}

        {/* TakeawayCard for recap step */}
        {showTakeawayCard && currentSkillContent?.recap && (
          <TakeawayCard
            title={currentSkillContent.title}
            points={parseTakeawayPoints(currentSkillContent.recap.takeaway_card)}
            skillId={currentSkillContent.skill_id}
            onClose={() => setShowTakeawayCard(false)}
          />
        )}

        {showTeacherTransition && pendingTeacherSwitch && (
          <CoachTransitionCard
            oldCoachId={currentTeacherId !== 'orchestrator' ? currentTeacherId : undefined}
            newCoachId={pendingTeacherSwitch.teacherId}
            skillId={pendingTeacherSwitch.skillId}
            skillName={getSkillName(pendingTeacherSwitch.skillId)}
            onConfirm={() =>
              handleTeacherSwitch(
                pendingTeacherSwitch.teacherId,
                pendingTeacherSwitch.skillId
              )
            }
          />
        )}

        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-card-border bg-white/80 backdrop-blur-sm p-4">
        <form onSubmit={handleSubmit} className="flex gap-3 items-end max-w-4xl mx-auto">
          {/* Voice input button */}
          <VoiceButton
            isListening={isListening}
            isSpeaking={isSpeaking}
            isSupported={voiceSupported}
            onStart={handleVoiceToggle}
            onStop={stopListening}
            disabled={isTyping || showTeacherTransition}
          />

          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? "正在听你说..." : "输入你的问题或点击麦克风语音输入..."}
              className={`w-full resize-none rounded-xl border bg-white px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
                isListening ? 'border-red-300 ring-2 ring-red-200' : 'border-card-border'
              }`}
              rows={1}
              disabled={isTyping || showTeacherTransition || isListening}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isTyping || showTeacherTransition || isListening}
            className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
              />
            </svg>
          </button>
        </form>
      </div>

      {/* Skill unlock notification */}
      {skillUnlockInfo && (
        <SkillUnlockNotification
          skillId={skillUnlockInfo.skillId}
          status={skillUnlockInfo.status}
          xpEarned={skillUnlockInfo.xpEarned}
          onClose={() => setSkillUnlockInfo(null)}
        />
      )}
    </div>
  );
}

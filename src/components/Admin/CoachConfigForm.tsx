'use client';

import { useState, useEffect } from 'react';
import {
  CoachConfig,
  PersonalityTraits,
  VoiceSettings,
  ResponseStyle,
  VOICE_OPTIONS,
  responseStyleInstructions,
} from '@/lib/coachConfig';

interface CoachConfigFormProps {
  config: CoachConfig;
  onSave: (config: CoachConfig) => void;
  onCancel: () => void;
  onTest?: (config: CoachConfig) => void;
}

const RESPONSE_STYLES: { value: ResponseStyle; label: string; icon: string }[] = [
  { value: 'concise', label: '简洁', icon: '⚡' },
  { value: 'detailed', label: '详细', icon: '📝' },
  { value: 'socratic', label: '苏格拉底式', icon: '🤔' },
  { value: 'direct', label: '直接', icon: '🎯' },
];

export default function CoachConfigForm({
  config,
  onSave,
  onCancel,
  onTest,
}: CoachConfigFormProps) {
  const [formData, setFormData] = useState<CoachConfig>(config);
  const [activeTab, setActiveTab] = useState<'basic' | 'personality' | 'prompt' | 'voice'>('basic');
  const [isTestLoading, setIsTestLoading] = useState(false);

  useEffect(() => {
    setFormData(config);
  }, [config]);

  // Update basic info
  const updateBasic = (field: keyof CoachConfig, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Update personality trait
  const updatePersonality = (trait: keyof PersonalityTraits, value: number) => {
    setFormData(prev => ({
      ...prev,
      personality: { ...prev.personality, [trait]: value },
    }));
  };

  // Update voice settings
  const updateVoice = (field: keyof VoiceSettings, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      voice: { ...prev.voice, [field]: value },
    }));
  };

  // Handle save
  const handleSave = () => {
    onSave(formData);
  };

  // Handle test
  const handleTest = async () => {
    if (onTest) {
      setIsTestLoading(true);
      try {
        await onTest(formData);
      } finally {
        setIsTestLoading(false);
      }
    }
  };

  // Get trait label
  const getTraitLabel = (trait: keyof PersonalityTraits): string => {
    const labels: Record<keyof PersonalityTraits, string> = {
      friendliness: '亲切程度',
      professionalism: '专业程度',
      humor: '幽默程度',
      patience: '耐心程度',
      enthusiasm: '热情程度',
    };
    return labels[trait];
  };

  // Get trait description
  const getTraitDescription = (trait: keyof PersonalityTraits): string => {
    const descriptions: Record<keyof PersonalityTraits, string> = {
      friendliness: '亲切程度越高，语气越温暖友好',
      professionalism: '专业程度越高，表达越严谨',
      humor: '幽默程度越高，互动越轻松有趣',
      patience: '耐心程度越高，解释越详尽',
      enthusiasm: '热情程度越高，鼓励性越强',
    };
    return descriptions[trait];
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary-light px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{formData.avatar}</span>
          <div>
            <h2 className="font-bold text-white text-lg">编辑教练配置</h2>
            <p className="text-white/70 text-sm">{formData.name}</p>
          </div>
        </div>
        <button
          onClick={onCancel}
          className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
        >
          X
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex">
          {[
            { id: 'basic', label: '基本信息', icon: '📝' },
            { id: 'personality', label: '性格特征', icon: '😊' },
            { id: 'prompt', label: '提示词模板', icon: '💻' },
            { id: 'voice', label: '语音设置', icon: '🔊' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 px-4 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary bg-primary/5'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 220px)' }}>
        {/* Basic Info Tab */}
        {activeTab === 'basic' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  教练名称
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateBasic('name', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="输入教练名称"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  头像 Emoji
                </label>
                <input
                  type="text"
                  value={formData.avatar}
                  onChange={(e) => updateBasic('avatar', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-2xl"
                  placeholder="avatar"
                  maxLength={4}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                教练描述
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => updateBasic('description', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                rows={3}
                placeholder="描述这个教练的功能和特点"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                回应风格
              </label>
              <div className="grid grid-cols-4 gap-2">
                {RESPONSE_STYLES.map(style => (
                  <button
                    key={style.value}
                    onClick={() => setFormData(prev => ({ ...prev, responseStyle: style.value }))}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      formData.responseStyle === style.value
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 hover:border-primary/50'
                    }`}
                  >
                    <span className="text-xl block mb-1">{style.icon}</span>
                    <span className="text-xs font-medium">{style.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {responseStyleInstructions[formData.responseStyle]}
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div>
                <p className="font-medium text-gray-800">启用教练</p>
                <p className="text-sm text-gray-500">关闭后该教练将不会出现在学习列表中</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.enabled}
                  onChange={(e) => updateBasic('enabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
        )}

        {/* Personality Tab */}
        {activeTab === 'personality' && (
          <div className="space-y-6">
            <p className="text-sm text-gray-500 mb-4">
              调整性格特征滑块来定制教练的交流风格。数值越高，特征越明显。
            </p>
            {(Object.keys(formData.personality) as Array<keyof PersonalityTraits>).map(trait => (
              <div key={trait} className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-gray-700">
                    {getTraitLabel(trait)}
                  </label>
                  <span className="text-sm font-bold text-primary">
                    {formData.personality[trait]}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.personality[trait]}
                  onChange={(e) => updatePersonality(trait, parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb"
                />
                <p className="text-xs text-gray-500">{getTraitDescription(trait)}</p>
              </div>
            ))}

            {/* Personality Preview */}
            <div className="mt-6 p-4 bg-gradient-to-r from-primary/5 to-primary-light/5 rounded-xl border border-primary/20">
              <h4 className="text-sm font-medium text-gray-700 mb-2">性格预览</h4>
              <p className="text-sm text-gray-600">
                {formData.name} 是一位
                {formData.personality.friendliness >= 70 ? '亲切友好、' : ''}
                {formData.personality.professionalism >= 70 ? '专业严谨、' : ''}
                {formData.personality.humor >= 60 ? '幽默风趣、' : ''}
                {formData.personality.patience >= 70 ? '耐心细致、' : ''}
                {formData.personality.enthusiasm >= 70 ? '热情洋溢的' : '的'}
                教练。
              </p>
            </div>
          </div>
        )}

        {/* Prompt Template Tab */}
        {activeTab === 'prompt' && (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  系统提示词模板
                </label>
                <button
                  onClick={() => setFormData(prev => ({
                    ...prev,
                    systemPromptTemplate: prev.systemPromptTemplate + '\n\n{custom_instruction}'
                  }))}
                  className="text-xs text-primary hover:text-primary-dark"
                >
                  + 添加自定义指令
                </button>
              </div>
              <textarea
                value={formData.systemPromptTemplate}
                onChange={(e) => updateBasic('systemPromptTemplate', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-mono text-sm resize-none"
                rows={12}
                placeholder="输入系统提示词模板"
              />
            </div>

            {/* Variables Helper */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <h4 className="text-sm font-medium text-gray-700 mb-3">可用变量</h4>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { var: '{name}', desc: '教练名称' },
                  { var: '{domain}', desc: '教练领域' },
                  { var: '{friendliness}', desc: '亲切程度' },
                  { var: '{professionalism}', desc: '专业程度' },
                  { var: '{humor}', desc: '幽默程度' },
                  { var: '{patience}', desc: '耐心程度' },
                  { var: '{responseStyleInstruction}', desc: '回应风格说明' },
                ].map(item => (
                  <button
                    key={item.var}
                    onClick={() => {
                      navigator.clipboard.writeText(item.var);
                    }}
                    className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-200 hover:border-primary text-left text-xs"
                  >
                    <code className="text-primary font-mono">{item.var}</code>
                    <span className="text-gray-500">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Voice Settings Tab */}
        {activeTab === 'voice' && (
          <div className="space-y-6">
            {/* Voice Provider */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                语音服务
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => updateVoice('provider', 'doubao')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    formData.voice.provider === 'doubao'
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  }`}
                >
                  <span className="text-xl mb-1 block">🎙️</span>
                  <span className="font-medium text-sm block">豆包 TTS</span>
                  <span className="text-xs text-gray-500">高质量AI语音合成</span>
                </button>
                <button
                  onClick={() => updateVoice('provider', 'browser')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    formData.voice.provider === 'browser'
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  }`}
                >
                  <span className="text-xl mb-1 block">🔊</span>
                  <span className="font-medium text-sm block">浏览器语音</span>
                  <span className="text-xs text-gray-500">系统自带语音引擎</span>
                </button>
              </div>
            </div>

            {/* Voice Selection */}
            {formData.voice.provider === 'doubao' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择音色
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {VOICE_OPTIONS.map(voice => (
                    <button
                      key={voice.id}
                      onClick={() => updateVoice('voiceId', voice.id)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        formData.voice.voiceId === voice.id
                          ? 'border-primary bg-primary/5'
                          : 'border-gray-200 hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {voice.gender === 'female' ? '👩' : '👨'}
                        </span>
                        <div>
                          <span className="font-medium text-sm block">{voice.name}</span>
                          <span className="text-xs text-gray-500">{voice.description}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Speed Control */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-gray-700">语速</label>
                <span className="text-sm font-bold text-primary">{formData.voice.speed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={formData.voice.speed}
                onChange={(e) => updateVoice('speed', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>0.5x 慢速</span>
                <span>1.0x 正常</span>
                <span>2.0x 快速</span>
              </div>
            </div>

            {/* Pitch Control */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-gray-700">音调</label>
                <span className="text-sm font-bold text-primary">{formData.voice.pitch.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={formData.voice.pitch}
                onChange={(e) => updateVoice('pitch', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>0.5 低沉</span>
                <span>1.0 正常</span>
                <span>2.0 高亢</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 px-6 py-4 flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
        >
          取消
        </button>
        {onTest && (
          <button
            onClick={handleTest}
            disabled={isTestLoading}
            className="flex-1 py-3 rounded-xl border border-primary text-primary hover:bg-primary/5 transition-colors disabled:opacity-50"
          >
            {isTestLoading ? '测试中...' : '测试教练'}
          </button>
        )}
        <button
          onClick={handleSave}
          className="flex-1 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-dark transition-colors"
        >
          保存配置
        </button>
      </div>
    </div>
  );
}

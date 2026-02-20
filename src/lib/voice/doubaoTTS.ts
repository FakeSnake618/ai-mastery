// 豆包TTS客户端
// 通过服务端API代理调用火山引擎TTS

export interface DoubaoTTSConfig {
  voice?: string;
  sampleRate?: number;
}

// 可用的音色列表
export const DOUBAO_VOICES = {
  // 女声
  zh_female_shuangkuaisisi: 'zh_female_shuangkuaisisi_moon_bigtts', // 欢快女声
  zh_female_wanrou: 'zh_female_wanrou_moon_bigtts', // 温柔女声
  zh_female_chengshu: 'zh_female_chengshu_moon_bigtts', // 成熟女声
  zh_female_qingxin: 'zh_female_qingxin_moon_bigtts', // 清新女声
  // 男声
  zh_male_chunhou: 'zh_male_chunhou_moon_bigtts', // 醇厚男声
  zh_male_qinglang: 'zh_male_qinglang_moon_bigtts', // 清朗男声
  zh_male_chenwen: 'zh_male_chenwen_moon_bigtts', // 沉稳男声
} as const;

export type DoubaoVoice = typeof DOUBAO_VOICES[keyof typeof DOUBAO_VOICES];

export class DoubaoTTSClient {
  private config: DoubaoTTSConfig;
  private audioContext: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private isPlaying: boolean = false;
  private audioQueue: AudioBuffer[] = [];
  private onEndCallback: (() => void) | null = null;

  constructor(config: DoubaoTTSConfig = {}) {
    this.config = {
      voice: config.voice || DOUBAO_VOICES.zh_female_shuangkuaisisi,
      sampleRate: config.sampleRate || 24000,
    };
  }

  // 获取AudioContext
  private getAudioContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext({ sampleRate: this.config.sampleRate });
    }
    return this.audioContext;
  }

  // 合成语音
  async synthesize(text: string): Promise<ArrayBuffer> {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        voice: this.config.voice,
        sampleRate: this.config.sampleRate,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'TTS synthesis failed');
    }

    return response.arrayBuffer();
  }

  // 播放文本
  async speak(text: string): Promise<void> {
    if (!text || text.trim() === '') {
      return;
    }

    try {
      // 停止当前播放
      this.stop();

      // 获取音频数据
      const audioData = await this.synthesize(text);

      // 解码音频
      const audioContext = this.getAudioContext();
      const audioBuffer = await audioContext.decodeAudioData(audioData);

      // 播放
      await this.playBuffer(audioBuffer);
    } catch (error) {
      console.error('[DoubaoTTS] Speak error:', error);
      throw error;
    }
  }

  // 播放AudioBuffer
  private async playBuffer(buffer: AudioBuffer): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const audioContext = this.getAudioContext();

        // 恢复AudioContext（如果被暂停）
        if (audioContext.state === 'suspended') {
          audioContext.resume();
        }

        // 创建音源
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);

        this.currentSource = source;
        this.isPlaying = true;

        source.onended = () => {
          this.isPlaying = false;
          this.currentSource = null;
          if (this.onEndCallback) {
            this.onEndCallback();
          }
          resolve();
        };

        source.start(0);
      } catch (error) {
        this.isPlaying = false;
        reject(error);
      }
    });
  }

  // 停止播放
  stop(): void {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch (e) {
        // 忽略已停止的错误
      }
      this.currentSource = null;
    }
    this.isPlaying = false;
    this.audioQueue = [];
  }

  // 设置播放结束回调
  onEnd(callback: () => void): void {
    this.onEndCallback = callback;
  }

  // 检查是否正在播放
  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  // 设置音色
  setVoice(voice: string): void {
    this.config.voice = voice;
  }

  // 获取当前音色
  getVoice(): string | undefined {
    return this.config.voice;
  }

  // 清理资源
  dispose(): void {
    this.stop();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// 单例实例
let ttsClient: DoubaoTTSClient | null = null;

export function getTTSClient(config?: DoubaoTTSConfig): DoubaoTTSClient {
  if (!ttsClient) {
    ttsClient = new DoubaoTTSClient(config);
  }
  return ttsClient;
}

export function initTTSClient(config: DoubaoTTSConfig): DoubaoTTSClient {
  if (ttsClient) {
    ttsClient.dispose();
  }
  ttsClient = new DoubaoTTSClient(config);
  return ttsClient;
}

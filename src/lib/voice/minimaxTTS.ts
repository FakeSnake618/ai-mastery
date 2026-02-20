// MiniMax TTS 语音合成服务
// MiniMax speech-02-turbo

export interface MiniMaxTTSConfig {
  apiKey: string;
  model?: string;
  voiceId?: string;
}

export interface TTSOptions {
  text: string;
  speed?: number;
  vol?: number;
  pitch?: number;
}

export interface TTSResult {
  audioUrl?: string;
  audioData?: ArrayBuffer;
  traceId?: string;
}

const MINIMAX_TTS_URL = 'https://api.minimax.chat/v1/text_to_speech';

// Available voice IDs for speech-02-turbo
export const VOICE_IDS = {
  // Female voices
  female_shaonv: 'female-shaonv',
  female_jingying: 'female-qn-jingying',
  female_chengshu: 'presenter_female',
  female_yujie: 'female-yujie',
  // Male voices
  male_qingse: 'male-qn-qingse',
  male_jingying: 'male-qn-jingying',
  male_chunhou: 'narrator_male',
  // Special
  kid: 'kid_chedeng',
};

export class MiniMaxTTSClient {
  private config: MiniMaxTTSConfig;
  private audioContext: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;

  constructor(config: MiniMaxTTSConfig) {
    this.config = config;
  }

  // Synthesize speech
  async synthesize(options: TTSOptions): Promise<TTSResult> {
    const { text, speed = 1.0, vol = 1.0 } = options;

    // Validate text
    if (!text || text.trim().length === 0) {
      throw new Error('MiniMax TTS: text is required');
    }

    const response = await fetch(MINIMAX_TTS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        text: text.trim(),
        model: 'speech-02-turbo',
        voice_setting: {
          voice_id: this.config.voiceId || 'female-shaonv',
          speed,
          vol,
        },
        audio_setting: {
          sample_rate: 32000,
          bitrate: 128000,
          format: 'mp3',
          channel: 1,
        },
        timestamp: {
          enable: false,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('MiniMax TTS HTTP error:', errorText);
      throw new Error(`MiniMax TTS HTTP error: ${response.status}`);
    }

    // Check if response is JSON (error) or audio
    const contentType = response.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (data.base_resp?.status_code !== 0) {
        console.error('MiniMax TTS API error:', data);
        throw new Error(`MiniMax TTS error: ${data.base_resp?.status_msg || 'Unknown error'}`);
      }
      // If there's a data field with audio
      if (data.data?.audio) {
        const audioData = this.base64ToArrayBuffer(data.data.audio);
        return {
          audioData,
          traceId: data.trace_id,
        };
      }
      throw new Error('MiniMax TTS: No audio in response');
    } else {
      // Response is audio directly
      const audioData = await response.arrayBuffer();
      if (audioData.byteLength === 0) {
        throw new Error('MiniMax TTS: Empty audio response');
      }
      return {
        audioData,
        traceId: response.headers.get('trace-id') || undefined,
      };
    }
  }

  // Convert base64 to ArrayBuffer
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  // Play audio from ArrayBuffer
  async playAudio(audioData: ArrayBuffer): Promise<void> {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }

    // Stop current playback
    this.stopPlayback();

    // Decode audio data
    const audioBuffer = await this.audioContext.decodeAudioData(audioData);

    // Create and play source
    this.currentSource = this.audioContext.createBufferSource();
    this.currentSource.buffer = audioBuffer;
    this.currentSource.connect(this.audioContext.destination);
    this.currentSource.start(0);

    return new Promise((resolve) => {
      if (this.currentSource) {
        this.currentSource.onended = () => {
          this.currentSource = null;
          resolve();
        };
      }
    });
  }

  // Stop playback
  stopPlayback(): void {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch (e) {
        // Ignore errors
      }
      this.currentSource = null;
    }
  }

  // Synthesize and play
  async speak(text: string, options?: Partial<TTSOptions>): Promise<void> {
    const result = await this.synthesize({
      text,
      ...options,
    });

    if (result.audioData) {
      await this.playAudio(result.audioData);
    }
  }

  // Get available voices
  getAvailableVoices(): Record<string, string> {
    return VOICE_IDS;
  }

  // Set voice
  setVoice(voiceId: string): void {
    this.config.voiceId = voiceId;
  }

  // Cleanup
  dispose(): void {
    this.stopPlayback();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// Singleton instance
let ttsClient: MiniMaxTTSClient | null = null;

export function getTTSClient(config?: MiniMaxTTSConfig): MiniMaxTTSClient {
  if (!ttsClient && config) {
    ttsClient = new MiniMaxTTSClient(config);
  }
  return ttsClient!;
}

export function initTTSClient(config: MiniMaxTTSConfig): MiniMaxTTSClient {
  ttsClient = new MiniMaxTTSClient(config);
  return ttsClient;
}

// Browser TTS fallback (for when MiniMax is not configured)
export class BrowserTTSClient {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    // Initialize speech synthesis
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.synth = window.speechSynthesis;
      console.log('[BrowserTTS] Speech synthesis available');
      console.log('[BrowserTTS] Voices:', this.synth.getVoices().map(v => `${v.name} (${v.lang})`));

      // Chrome loads voices asynchronously
      if (this.synth.getVoices().length === 0) {
        this.synth.onvoiceschanged = () => {
          console.log('[BrowserTTS] Voices loaded:', this.synth!.getVoices().map(v => `${v.name} (${v.lang})`));
        };
      }
    } else {
      console.warn('[BrowserTTS] Speech synthesis NOT available');
    }
  }

  async speak(text: string, options?: { voice?: string; rate?: number }): Promise<void> {
    console.log('[BrowserTTS] speak() called with text length:', text?.length);

    // Basic validation
    if (!this.synth) {
      console.error('[BrowserTTS] No synth available');
      return;
    }

    if (!text || text.trim().length === 0) {
      console.warn('[BrowserTTS] Empty text');
      return;
    }

    // Cancel any ongoing speech
    this.synth.cancel();

    return new Promise((resolve) => {
      try {
        console.log('[BrowserTTS] Creating utterance...');
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'zh-CN';
        utterance.rate = options?.rate || 1;
        utterance.pitch = 1;
        utterance.volume = 1;

        // Try to find a Chinese voice
        const voices = this.synth!.getVoices();
        console.log('[BrowserTTS] Available voices count:', voices.length);

        const chineseVoice = voices.find(v =>
          v.lang.includes('zh') || v.lang.includes('CN') || v.lang.includes('Chinese')
        );

        if (chineseVoice) {
          utterance.voice = chineseVoice;
          console.log('[BrowserTTS] Using voice:', chineseVoice.name, chineseVoice.lang);
        } else {
          console.warn('[BrowserTTS] No Chinese voice found, using default');
        }

        utterance.onstart = () => {
          console.log('[BrowserTTS] Speech started');
        };

        utterance.onend = () => {
          console.log('[BrowserTTS] Speech ended');
          this.currentUtterance = null;
          resolve();
        };

        utterance.onerror = (event) => {
          console.error('[BrowserTTS] Speech error:', event.error, event);
          this.currentUtterance = null;
          resolve(); // Always resolve to avoid hanging
        };

        this.currentUtterance = utterance;
        console.log('[BrowserTTS] Calling synth.speak()...');
        this.synth!.speak(utterance);

        // Debug: check if speaking
        setTimeout(() => {
          console.log('[BrowserTTS] Is speaking:', this.synth?.speaking);
          console.log('[BrowserTTS] Is paused:', this.synth?.paused);
        }, 100);

        // Chrome bug workaround: synthesis sometimes gets stuck
        if (this.synth!.paused) {
          console.log('[BrowserTTS] Resuming paused synthesis');
          this.synth!.resume();
        }

        // Fallback timeout in case events don't fire
        const timeout = setTimeout(() => {
          if (this.currentUtterance) {
            console.warn('[BrowserTTS] Timeout reached, resolving');
            this.currentUtterance = null;
            resolve();
          }
        }, 30000);

        // Clear timeout when done
        const originalResolve = resolve;
        resolve = () => {
          clearTimeout(timeout);
          originalResolve();
        };

      } catch (error) {
        console.error('[BrowserTTS] Error creating utterance:', error);
        resolve();
      }
    });
  }

  stopPlayback(): void {
    if (this.synth) {
      this.synth.cancel();
    }
    this.currentUtterance = null;
  }

  dispose(): void {
    this.stopPlayback();
  }
}

// 豆包ASR语音识别服务
// 字节跳动火山引擎语音识别

export interface DoubaoASRConfig {
  appId: string;
  accessToken: string;
  cluster: string;
}

export interface ASRResult {
  text: string;
  isFinal: boolean;
  confidence?: number;
}

const DOUBAO_ASR_URL = 'wss://openspeech.bytedance.com/api/v2/asr';

export class DoubaoASRClient {
  private config: DoubaoASRConfig;
  private ws: WebSocket | null = null;
  private isConnected: boolean = false;
  private sessionId: string = '';
  private onResultCallback: ((result: ASRResult) => void) | null = null;
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;

  constructor(config: DoubaoASRConfig) {
    this.config = config;
  }

  // Connect to ASR service
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Build WebSocket URL with authentication
        const url = new URL(DOUBAO_ASR_URL);
        url.searchParams.set('appid', this.config.appId);
        url.searchParams.set('token', this.config.accessToken);
        url.searchParams.set('cluster', this.config.cluster);

        this.ws = new WebSocket(url.toString());
        this.sessionId = this.generateSessionId();

        this.ws.onopen = () => {
          console.log('[DoubaoASR] Connected');
          this.isConnected = true;
          this.sendStartMessage();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          console.error('[DoubaoASR] Error:', error);
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('[DoubaoASR] Disconnected');
          this.isConnected = false;
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  // Generate session ID
  private generateSessionId(): string {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Send start message
  private sendStartMessage(): void {
    if (!this.ws || !this.isConnected) return;

    const startMessage = {
      header: {
        appid: this.config.appId,
        message_id: this.generateMessageId(),
        message_type: 'fullclientrequest',
      },
      payload: {
        config: {
          // ASR configuration
          format: 'pcm',
          rate: 16000,
          language: 'zh-CN',
          bits: 16,
          channel: 1,
          enable_punctuation: true,
          enable_inverse_text: true,
          enable_itn: true,
        },
      },
    };

    this.ws.send(JSON.stringify(startMessage));
  }

  // Generate message ID
  private generateMessageId(): string {
    return 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Handle incoming message
  private handleMessage(data: string): void {
    try {
      const message = JSON.parse(data);

      if (message.header?.message_type === 'serverack') {
        // Server acknowledgment
        return;
      }

      if (message.payload?.result) {
        const result = message.payload.result;
        const asrResult: ASRResult = {
          text: result.text || '',
          isFinal: result.is_final || false,
          confidence: result.confidence,
        };

        if (this.onResultCallback) {
          this.onResultCallback(asrResult);
        }
      }
    } catch (error) {
      console.error('[DoubaoASR] Parse error:', error);
    }
  }

  // Set result callback
  onResult(callback: (result: ASRResult) => void): void {
    this.onResultCallback = callback;
  }

  // Start recording and recognition
  async startRecognition(): Promise<void> {
    try {
      // Request microphone access
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      // Create audio context
      this.audioContext = new AudioContext({ sampleRate: 16000 });
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);

      // Create script processor for audio processing
      this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);

      this.processor.onaudioprocess = (event) => {
        if (!this.isConnected || !this.ws) return;

        const inputData = event.inputBuffer.getChannelData(0);
        const pcmData = this.floatToPCM16(inputData);

        // Send audio data
        this.sendAudioData(pcmData);
      };

      source.connect(this.processor);
      this.processor.connect(this.audioContext.destination);

      console.log('[DoubaoASR] Recognition started');
    } catch (error) {
      console.error('[DoubaoASR] Start error:', error);
      throw error;
    }
  }

  // Convert float32 to PCM16
  private floatToPCM16(float32Array: Float32Array): ArrayBuffer {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32Array.length; i++) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return buffer;
  }

  // Send audio data
  private sendAudioData(pcmData: ArrayBuffer): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    const message = {
      header: {
        appid: this.config.appId,
        message_id: this.generateMessageId(),
        message_type: 'audioonlyrequest',
      },
      payload: {
        audio: {
          // Base64 encode the PCM data
          data: this.arrayBufferToBase64(pcmData),
          format: 'pcm',
          rate: 16000,
        },
      },
    };

    this.ws.send(JSON.stringify(message));
  }

  // Convert ArrayBuffer to Base64
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  // Stop recognition
  stopRecognition(): void {
    // Send end message
    if (this.ws && this.isConnected) {
      const endMessage = {
        header: {
          appid: this.config.appId,
          message_id: this.generateMessageId(),
          message_type: 'fullclientrequest',
        },
        payload: {
          config: {
            end: true,
          },
        },
      };
      this.ws.send(JSON.stringify(endMessage));
    }

    // Stop audio processing
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    console.log('[DoubaoASR] Recognition stopped');
  }

  // Disconnect
  disconnect(): void {
    this.stopRecognition();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  // Check if connected
  isActive(): boolean {
    return this.isConnected && this.ws?.readyState === WebSocket.OPEN;
  }
}

// Factory function
let asrClient: DoubaoASRClient | null = null;

export function getASRClient(config?: DoubaoASRConfig): DoubaoASRClient {
  if (!asrClient && config) {
    asrClient = new DoubaoASRClient(config);
  }
  return asrClient!;
}

export function initASRClient(config: DoubaoASRConfig): DoubaoASRClient {
  asrClient = new DoubaoASRClient(config);
  return asrClient;
}

// Browser-based Speech Recognition fallback using Web Speech API
export class BrowserASRClient {
  private recognition: SpeechRecognition | null = null;
  private onResultCallback: ((result: ASRResult) => void) | null = null;
  private isListening: boolean = false;

  constructor() {
    // Check for browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'zh-CN';

      this.recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        // Send interim results
        if (interimTranscript && this.onResultCallback) {
          this.onResultCallback({
            text: interimTranscript,
            isFinal: false,
            confidence: 0.8,
          });
        }

        // Send final results
        if (finalTranscript && this.onResultCallback) {
          this.onResultCallback({
            text: finalTranscript,
            isFinal: true,
            confidence: 0.9,
          });
        }
      };

      this.recognition.onerror = (event) => {
        console.error('[BrowserASR] Error:', event.error);
        // Don't throw on no-speech, just restart
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          this.isListening = false;
        }
      };

      this.recognition.onend = () => {
        // Auto-restart if still supposed to be listening
        if (this.isListening && this.recognition) {
          try {
            this.recognition.start();
          } catch (e) {
            // Ignore - might already be started
          }
        }
      };
    }
  }

  // Check if speech recognition is supported
  static isSupported(): boolean {
    return typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  }

  // Connect (no-op for browser, but validates support)
  async connect(): Promise<void> {
    if (!this.recognition) {
      throw new Error('Browser Speech Recognition not supported');
    }
  }

  // Set result callback
  onResult(callback: (result: ASRResult) => void): void {
    this.onResultCallback = callback;
  }

  // Start recognition
  async startRecognition(): Promise<void> {
    if (!this.recognition) {
      throw new Error('Browser Speech Recognition not supported');
    }

    try {
      this.isListening = true;
      this.recognition.start();
      console.log('[BrowserASR] Recognition started');
    } catch (error) {
      console.error('[BrowserASR] Start error:', error);
      throw error;
    }
  }

  // Stop recognition
  stopRecognition(): void {
    this.isListening = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Ignore
      }
    }
    console.log('[BrowserASR] Recognition stopped');
  }

  // Disconnect
  disconnect(): void {
    this.stopRecognition();
  }

  // Check if active
  isActive(): boolean {
    return this.isListening;
  }
}

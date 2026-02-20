// 小智语音服务 - WebSocket 客户端
// 基于 esptalk 项目的协议实现

export interface VoiceConfig {
  serverUrl: string;
  otaUrl: string;
  deviceId?: string;
  clientId?: string;
  token?: string;
}

export interface AudioParams {
  format: 'opus' | 'pcm';
  sample_rate: number;
  channels: number;
  frame_duration: number;
}

export interface VoiceMessage {
  type: string;
  session_id?: string;
  state?: string;
  mode?: string;
  text?: string;
  emotion?: string;
  reason?: string;
  payload?: any;
  audio_params?: AudioParams;
  features?: Record<string, boolean>;
  transport?: string;
  version?: number;
}

export type VoiceEventType =
  | 'connected'
  | 'disconnected'
  | 'error'
  | 'stt' // 语音转文本结果
  | 'tts_start' // TTS开始
  | 'tts_data' // TTS音频数据
  | 'tts_end' // TTS结束
  | 'llm_emotion' // AI表情
  | 'listening_start' // 开始监听
  | 'listening_stop' // 停止监听
  | 'mcp' // MCP协议消息
  | 'hello' // 握手成功;

export interface VoiceEventHandlers {
  [key: string]: ((data: any) => void)[];
}

export class XiaoZhiVoiceClient {
  private ws: WebSocket | null = null;
  private config: VoiceConfig;
  private sessionId: string | null = null;
  private isConnected: boolean = false;
  private eventHandlers: VoiceEventHandlers = {};
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 3;
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;

  constructor(config: VoiceConfig) {
    this.config = config;
  }

  // Event handling
  on(event: VoiceEventType, handler: (data: any) => void): void {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(handler);
  }

  off(event: VoiceEventType, handler: (data: any) => void): void {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event] = this.eventHandlers[event].filter((h) => h !== handler);
    }
  }

  private emit(event: VoiceEventType, data?: any): void {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event].forEach((handler) => handler(data));
    }
  }

  // Connect to server
  async connect(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      try {
        const wsUrl = this.config.serverUrl;
        console.log('[XiaoZhi] Connecting to:', wsUrl);

        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log('[XiaoZhi] WebSocket connected');
          this.reconnectAttempts = 0;

          // Send hello message
          this.sendHello();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          console.error('[XiaoZhi] WebSocket error:', error);
          this.emit('error', { error });
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('[XiaoZhi] WebSocket closed');
          this.isConnected = false;
          this.emit('disconnected');

          // Attempt reconnect
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            setTimeout(() => this.connect(), 2000 * this.reconnectAttempts);
          }
        };

        // Wait for hello response
        const helloHandler = (data: any) => {
          if (data.transport === 'websocket') {
            this.isConnected = true;
            this.sessionId = data.session_id;
            this.emit('connected', data);
            this.off('hello', helloHandler);
            resolve(true);
          }
        };
        this.on('hello', helloHandler);

      } catch (error) {
        console.error('[XiaoZhi] Connection error:', error);
        reject(error);
      }
    });
  }

  // Disconnect from server
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
    this.stopListening();
  }

  // Send hello message for handshake
  private sendHello(): void {
    const helloMessage: VoiceMessage = {
      type: 'hello',
      version: 1,
      transport: 'websocket',
      features: {
        mcp: true,
      },
      audio_params: {
        format: 'opus',
        sample_rate: 16000,
        channels: 1,
        frame_duration: 60,
      },
    };
    this.send(helloMessage);
  }

  // Send message
  private send(message: VoiceMessage | ArrayBuffer): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      if (message instanceof ArrayBuffer) {
        this.ws.send(message);
      } else {
        this.ws.send(JSON.stringify(message));
      }
    }
  }

  // Handle incoming message
  private handleMessage(data: string | Blob | ArrayBuffer): void {
    if (data instanceof Blob) {
      // Binary audio data (TTS)
      data.arrayBuffer().then((buffer) => {
        this.emit('tts_data', buffer);
      });
      return;
    }

    if (data instanceof ArrayBuffer) {
      // Binary audio data
      this.emit('tts_data', data);
      return;
    }

    try {
      const message: VoiceMessage = JSON.parse(data);

      switch (message.type) {
        case 'hello':
          this.emit('hello', message);
          break;

        case 'stt':
          // Speech-to-text result
          this.emit('stt', { text: message.text });
          break;

        case 'tts':
          if (message.state === 'start') {
            this.emit('tts_start', message);
          } else if (message.state === 'stop') {
            this.emit('tts_end', message);
          } else if (message.state === 'sentence_start') {
            // Current sentence being spoken
            this.emit('tts_data', { text: message.text });
          }
          break;

        case 'llm':
          // AI emotion
          this.emit('llm_emotion', { emotion: message.emotion, text: message.text });
          break;

        case 'mcp':
          // MCP protocol message
          this.emit('mcp', message.payload);
          break;

        default:
          console.log('[XiaoZhi] Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('[XiaoZhi] Parse error:', error);
    }
  }

  // Start listening (recording)
  async startListening(mode: 'auto' | 'manual' | 'realtime' = 'manual'): Promise<void> {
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

      // Create media recorder
      this.mediaRecorder = new MediaRecorder(this.mediaStream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && this.isConnected) {
          // Send audio data
          event.data.arrayBuffer().then((buffer) => {
            this.send(buffer);
          });
        }
      };

      // Start recording
      this.mediaRecorder.start(60); // 60ms chunks

      // Send listen start message
      const listenMessage: VoiceMessage = {
        type: 'listen',
        session_id: this.sessionId || undefined,
        state: 'start',
        mode,
      };
      this.send(listenMessage);

      this.emit('listening_start', { mode });

    } catch (error) {
      console.error('[XiaoZhi] Start listening error:', error);
      this.emit('error', { error: 'Failed to access microphone' });
    }
  }

  // Stop listening
  stopListening(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    // Send listen stop message
    if (this.isConnected) {
      const listenMessage: VoiceMessage = {
        type: 'listen',
        session_id: this.sessionId || undefined,
        state: 'stop',
      };
      this.send(listenMessage);
    }

    this.emit('listening_stop');
  }

  // Abort current operation
  abort(reason: string = 'user_abort'): void {
    const abortMessage: VoiceMessage = {
      type: 'abort',
      session_id: this.sessionId || undefined,
      reason,
    };
    this.send(abortMessage);
  }

  // Check if connected
  isActive(): boolean {
    return this.isConnected && this.ws?.readyState === WebSocket.OPEN;
  }

  // Get session ID
  getSessionId(): string | null {
    return this.sessionId;
  }
}

// Singleton instance
let voiceClient: XiaoZhiVoiceClient | null = null;

export function getVoiceClient(config?: VoiceConfig): XiaoZhiVoiceClient {
  if (!voiceClient && config) {
    voiceClient = new XiaoZhiVoiceClient(config);
  }
  return voiceClient!;
}

export function initVoiceClient(config: VoiceConfig): XiaoZhiVoiceClient {
  voiceClient = new XiaoZhiVoiceClient(config);
  return voiceClient;
}

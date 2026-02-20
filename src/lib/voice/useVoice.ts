'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { DoubaoASRClient, initASRClient, ASRResult, BrowserASRClient } from './doubaoASR';
import { DoubaoTTSClient, DOUBAO_VOICES } from './doubaoTTS';

// 浏览器TTS备用客户端
class BrowserTTSClient {
  private utterance: SpeechSynthesisUtterance | null = null;
  private isPlaying: boolean = false;

  async speak(text: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!window.speechSynthesis) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      // 取消之前的播放
      window.speechSynthesis.cancel();

      this.utterance = new SpeechSynthesisUtterance(text);
      this.utterance.lang = 'zh-CN';
      this.utterance.rate = 1.0;
      this.utterance.pitch = 1.0;

      this.utterance.onend = () => {
        this.isPlaying = false;
        resolve();
      };

      this.utterance.onerror = (event) => {
        this.isPlaying = false;
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          reject(event);
        } else {
          resolve(); // 将取消视为正常结束
        }
      };

      this.isPlaying = true;
      window.speechSynthesis.speak(this.utterance);
    });
  }

  stop(): void {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    this.isPlaying = false;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  dispose(): void {
    this.stop();
  }
}

// Type for any ASR client (Doubao or Browser)
type ASRClient = DoubaoASRClient | BrowserASRClient;
// Type for any TTS client (Doubao or Browser)
type TTSClient = DoubaoTTSClient | BrowserTTSClient;

interface UseVoiceOptions {
  onSTT?: (text: string) => void;
  onTTSStart?: () => void;
  onTTSEnd?: () => void;
  onError?: (error: any) => void;
  // TTS配置
  preferDoubaoTTS?: boolean; // 是否优先使用豆包TTS
}

interface UseVoiceReturn {
  isSupported: boolean;
  isConnected: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  error: string | null;
  connect: () => Promise<void>;
  startListening: () => Promise<void>;
  stopListening: () => void;
  speak: (text: string) => Promise<void>;
  // 新增：切换TTS模式
  setUseDoubaoTTS: (use: boolean) => void;
  isUsingDoubaoTTS: boolean;
}

export function useVoice(options: UseVoiceOptions = {}): UseVoiceReturn {
  const { onSTT, onTTSStart, onTTSEnd, onError, preferDoubaoTTS = true } = options;

  const [isSupported, setIsSupported] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isUsingDoubaoTTS, setIsUsingDoubaoTTS] = useState(preferDoubaoTTS);

  const asrClientRef = useRef<ASRClient | null>(null);
  const ttsClientRef = useRef<TTSClient | null>(null);
  const useDoubaoTTSRef = useRef(preferDoubaoTTS);

  // Check browser support
  useEffect(() => {
    const supported = typeof window !== 'undefined' &&
      'AudioContext' in window;
    setIsSupported(supported);
  }, []);

  // Initialize TTS client based on preference
  const initTTSClient = useCallback((useDoubao: boolean) => {
    if (useDoubao) {
      console.log('[Voice] Using Doubao TTS');
      const client = new DoubaoTTSClient({
        voice: DOUBAO_VOICES.zh_female_shuangkuaisisi,
        sampleRate: 24000,
      });
      client.onEnd(() => {
        setIsSpeaking(false);
        onTTSEnd?.();
      });
      return client;
    } else {
      console.log('[Voice] Using browser TTS');
      return new BrowserTTSClient();
    }
  }, [onTTSEnd]);

  // Initialize clients
  useEffect(() => {
    if (!isSupported) return;

    // Initialize ASR client - prefer browser Speech Recognition
    if (BrowserASRClient.isSupported()) {
      console.log('[Voice] Using browser Speech Recognition');
      asrClientRef.current = new BrowserASRClient();
    } else {
      // Fallback to Doubao ASR
      const asrAppId = process.env.NEXT_PUBLIC_DOUBAO_ASR_APP_ID;
      const asrToken = process.env.NEXT_PUBLIC_DOUBAO_ASR_ACCESS_TOKEN;
      const asrCluster = process.env.NEXT_PUBLIC_DOUBAO_ASR_CLUSTER;

      if (asrAppId && asrToken && asrCluster) {
        console.log('[Voice] Using Doubao ASR');
        asrClientRef.current = initASRClient({
          appId: asrAppId,
          accessToken: asrToken,
          cluster: asrCluster,
        });
      } else {
        console.warn('[Voice] No ASR service available');
      }
    }

    if (asrClientRef.current) {
      asrClientRef.current.onResult((result: ASRResult) => {
        setTranscript(result.text);
        if (result.isFinal && result.text) {
          onSTT?.(result.text);
        }
      });
    }

    // Initialize TTS client
    ttsClientRef.current = initTTSClient(useDoubaoTTSRef.current);

    return () => {
      asrClientRef.current?.disconnect();
      ttsClientRef.current?.dispose();
    };
  }, [isSupported, onSTT, initTTSClient]);

  // Toggle TTS mode
  const setUseDoubaoTTS = useCallback((use: boolean) => {
    useDoubaoTTSRef.current = use;
    setIsUsingDoubaoTTS(use);

    // 重新初始化TTS客户端
    if (ttsClientRef.current) {
      ttsClientRef.current.dispose();
    }
    ttsClientRef.current = initTTSClient(use);
  }, [initTTSClient]);

  // Connect to ASR service
  const connect = useCallback(async () => {
    if (!asrClientRef.current) {
      setError('ASR not configured');
      return;
    }

    try {
      setError(null);
      if (!asrClientRef.current.isActive()) {
        await asrClientRef.current.connect();
      }
      setIsConnected(true);
    } catch (err) {
      console.error('Connect error:', err);
      setError('Failed to connect to voice service');
      onError?.(err);
    }
  }, [onError]);

  // Start listening
  const startListening = useCallback(async () => {
    if (!asrClientRef.current) {
      setError('ASR not configured');
      return;
    }

    try {
      setError(null);

      if (!asrClientRef.current.isActive()) {
        await asrClientRef.current.connect();
        setIsConnected(true);
      }

      await asrClientRef.current.startRecognition();
      setIsListening(true);
    } catch (err) {
      console.error('Start listening error:', err);
      setError('Failed to start voice recognition');
      onError?.(err);
    }
  }, [onError]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (asrClientRef.current) {
      asrClientRef.current.stopRecognition();
    }
    setIsListening(false);
  }, []);

  // Speak
  const speak = useCallback(async (text: string) => {
    // Clean text for speech
    const cleanText = text
      .replace(/```[\s\S]*?```/g, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\n+/g, ' ')
      .replace(/📋|━━|✓/g, '') // 移除特殊符号
      .trim();

    if (!cleanText) {
      return;
    }

    // 限制长度，避免TTS时间太长
    const maxLength = 500;
    const textToSpeak = cleanText.length > maxLength
      ? cleanText.substring(0, maxLength) + '...'
      : cleanText;

    try {
      setIsSpeaking(true);
      onTTSStart?.();

      if (ttsClientRef.current) {
        await ttsClientRef.current.speak(textToSpeak);
      }

      // 对于豆包TTS，onEnd回调会设置isSpeaking
      // 对于浏览器TTS，speak完成后直接设置
      if (!(ttsClientRef.current instanceof DoubaoTTSClient)) {
        setIsSpeaking(false);
        onTTSEnd?.();
      }
    } catch (err: unknown) {
      const errorObj = err as any;
      const errorType = errorObj?.error || errorObj?.name || 'unknown';
      const errorMessage = errorObj?.message || '';

      console.warn('[Voice] TTS error:', errorType, errorMessage);

      setIsSpeaking(false);

      // 如果豆包TTS失败，尝试切换到浏览器TTS
      if (useDoubaoTTSRef.current && errorType !== 'canceled') {
        console.log('[Voice] Falling back to browser TTS');
        setUseDoubaoTTS(false);

        // 重试
        try {
          setIsSpeaking(true);
          onTTSStart?.();
          await ttsClientRef.current?.speak(textToSpeak);
          setIsSpeaking(false);
          onTTSEnd?.();
        } catch (retryErr) {
          setIsSpeaking(false);
          setError('TTS synthesis failed');
          onError?.(retryErr);
        }
      } else if (errorType !== 'canceled' && errorType !== 'interrupted') {
        setError('Failed to synthesize speech');
        onError?.(err);
      }
    }
  }, [onTTSStart, onTTSEnd, onError, setUseDoubaoTTS]);

  return {
    isSupported,
    isConnected,
    isListening,
    isSpeaking,
    transcript,
    error,
    connect,
    startListening,
    stopListening,
    speak,
    setUseDoubaoTTS,
    isUsingDoubaoTTS,
  };
}

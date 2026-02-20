'use client';

import { useVoice } from '@/lib/voice/useVoice';

interface VoiceButtonProps {
  onTranscript?: (text: string) => void;
  className?: string;
}

export default function VoiceButton({ onTranscript, className = '' }: VoiceButtonProps) {
  const {
    isSupported,
    isConnected,
    isListening,
    isSpeaking,
    error,
    connect,
    startListening,
    stopListening,
  } = useVoice({
    onSTT: (text) => {
      onTranscript?.(text);
    },
  });

  const handleClick = async () => {
    if (!isSupported) {
      alert('您的浏览器不支持语音功能');
      return;
    }

    if (!isConnected) {
      try {
        await connect();
      } catch (err) {
        console.error('Failed to connect:', err);
        return;
      }
    }

    if (isListening) {
      stopListening();
    } else {
      await startListening();
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <button
      onClick={handleClick}
      disabled={isSpeaking}
      className={`
        relative w-12 h-12 rounded-full flex items-center justify-center
        transition-all duration-300
        ${isListening
          ? 'bg-red-500 hover:bg-red-600 animate-pulse'
          : isConnected
          ? 'bg-primary hover:bg-primary-dark'
          : 'bg-gray-300 hover:bg-gray-400'
        }
        ${className}
      `}
      title={isListening ? '点击停止录音' : '点击开始录音'}
    >
      {/* Microphone icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="white"
        className="w-5 h-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
        />
      </svg>

      {/* Listening animation */}
      {isListening && (
        <div className="absolute inset-0 rounded-full border-4 border-red-300 animate-ping" />
      )}

      {/* Error indicator */}
      {error && (
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
          <span className="text-white text-xs">!</span>
        </div>
      )}
    </button>
  );
}

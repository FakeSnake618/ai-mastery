import { NextRequest, NextResponse } from 'next/server';

// 豆包TTS配置
const DOUBAO_TTS_CONFIG = {
  appId: '1916140154',
  accessToken: 'T_U7zZqVx99imIBQC3zQJcMJbScOwt-n',
  cluster: 'volcano_tts',
  wsHost: 'openspeech.bytedance.com',
};

// WebSocket二进制协议常量
const WS_SCHEME = 'wss';
const WS_PATH = '/api/v1/tts/ws_binary';
const DEFAULT_HEADER = Buffer.from([0x11, 0x10, 0x11, 0x00]);

interface TTSRequest {
  text: string;
  voice?: string;
  sampleRate?: number;
}

// 生成UUID
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Gzip压缩
async function gzipCompress(data: Uint8Array): Promise<Uint8Array> {
  const { gzip } = await import('zlib');
  return new Promise((resolve, reject) => {
    gzip(Buffer.from(data), (err, compressed) => {
      if (err) reject(err);
      else resolve(compressed);
    });
  });
}

// Gzip解压
async function gzipDecompress(data: Uint8Array): Promise<Uint8Array> {
  const { gunzip } = await import('zlib');
  return new Promise((resolve, reject) => {
    gunzip(Buffer.from(data), (err, decompressed) => {
      if (err) reject(err);
      else resolve(decompressed);
    });
  });
}

// 构建TTS请求
function buildTTSRequest(
  text: string,
  voice: string,
  sampleRate: number,
  appId: string,
  accessToken: string,
  cluster: string
): Uint8Array {
  const params = {
    app: {
      appid: appId,
      token: accessToken,
      cluster: cluster,
    },
    user: {
      uid: 'user',
    },
    audio: {
      voice_type: voice,
      encoding: 'mp3',
      rate: sampleRate,
      speed_ratio: 1.0,
      volume_ratio: 1.0,
      pitch_ratio: 1.0,
    },
    request: {
      reqid: generateUUID(),
      text: text,
      text_type: 'plain',
      operation: 'query', // 一次性合成
    },
  };

  return new TextEncoder().encode(JSON.stringify(params));
}

// 解析TTS响应
function parseTTSResponse(data: Buffer): { audio: Buffer; isLast: boolean } | null {
  if (data.length < 4) return null;

  const messageType = (data[1] >> 4) & 0x0f;
  const messageTypeSpecificFlags = data[1] & 0x0f;
  // const messageCompression = data[2] & 0x0f;
  const headSizeBytes = (data[0] & 0x0f) * 4;

  // audio-only server response (type 11 / 0xb)
  if (messageType === 0xb) {
    if (messageTypeSpecificFlags === 0) {
      return { audio: Buffer.alloc(0), isLast: false };
    }

    const payload = data.slice(headSizeBytes);
    if (payload.length < 8) return null;

    const sequenceNumber = payload.readInt32BE(0);
    // const payloadSize = payload.readUInt32BE(4);
    const audioData = payload.slice(8);

    return {
      audio: audioData,
      isLast: sequenceNumber < 0,
    };
  }

  // error message (type 15 / 0xf)
  if (messageType === 0xf) {
    const payload = data.slice(headSizeBytes);
    const code = payload.length >= 4 ? payload.readInt32BE(0) : -1;
    console.error(`[TTS] Server error code: ${code}`);
    return null;
  }

  return null;
}

// 使用HTTP API方式（更简单可靠）
async function synthesizeWithHTTP(text: string, voice: string): Promise<Buffer> {
  // 火山引擎TTS HTTP API
  const url = 'https://openspeech.bytedance.com/api/v1/tts';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer;${DOUBAO_TTS_CONFIG.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      app: {
        appid: DOUBAO_TTS_CONFIG.appId,
        token: DOUBAO_TTS_CONFIG.accessToken,
        cluster: DOUBAO_TTS_CONFIG.cluster,
      },
      user: {
        uid: 'user',
      },
      audio: {
        voice_type: voice,
        encoding: 'mp3',
        rate: 24000,
        speed_ratio: 1.0,
        volume_ratio: 1.0,
        pitch_ratio: 1.0,
      },
      request: {
        reqid: generateUUID(),
        text: text,
        text_type: 'plain',
        operation: 'query',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`TTS HTTP error: ${response.status}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function POST(request: NextRequest) {
  try {
    const body: TTSRequest = await request.json();
    const { text, voice = 'zh_female_shuangkuaisisi_moon_bigtts', sampleRate = 24000 } = body;

    if (!text || text.trim() === '') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    console.log(`[TTS] Synthesizing: "${text.substring(0, 50)}..." with voice: ${voice}`);

    try {
      // 先尝试HTTP API
      const audioBuffer = await synthesizeWithHTTP(text, voice);

      console.log(`[TTS] Synthesized ${audioBuffer.length} bytes`);

      // 返回MP3音频
      return new NextResponse(new Uint8Array(audioBuffer), {
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': audioBuffer.length.toString(),
          'Cache-Control': 'no-cache',
        },
      });
    } catch (httpError) {
      console.error('[TTS] HTTP method failed, trying WebSocket:', httpError);

      // 如果HTTP失败，尝试使用浏览器端的备用方案
      return NextResponse.json({
        error: 'TTS service unavailable',
        fallback: true,
        text: text,
      }, { status: 503 });
    }
  } catch (error) {
    console.error('[TTS] Error:', error);
    return NextResponse.json(
      { error: 'TTS synthesis failed', details: String(error) },
      { status: 500 }
    );
  }
}

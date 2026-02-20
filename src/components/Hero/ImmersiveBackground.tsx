'use client';

import { useEffect, useState } from 'react';

interface ImmersiveBackgroundProps {
  isActive?: boolean;
}

export default function ImmersiveBackground({ isActive = true }: ImmersiveBackgroundProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isActive) return null;

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-background">
      {/* 底层渐变 */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background" />

      {/* 呼吸光效 - 主光源 */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px]">
        <div className="absolute inset-0 bg-primary/5 rounded-full animate-[ping_8s_cubic-bezier(0,0,0.2,1)_infinite]" />
        <div className="absolute inset-10 bg-primary/10 rounded-full animate-[ping_6s_cubic-bezier(0,0,0.2,1)_infinite_1s]" />
        <div className="absolute inset-20 bg-purple-500/5 rounded-full animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite_2s]" />
      </div>

      {/* 左侧流光 */}
      <div className="absolute top-1/3 left-0 w-[400px] h-[600px]">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent blur-3xl animate-[float_8s_ease-in-out_infinite]" />
      </div>

      {/* 右侧流光 */}
      <div className="absolute top-1/3 right-0 w-[400px] h-[600px]">
        <div className="absolute inset-0 bg-gradient-to-l from-purple-500/10 to-transparent blur-3xl animate-[float_8s_ease-in-out_infinite_2s]" />
      </div>

      {/* 底部柔和光晕 */}
      <div className="absolute bottom-0 left-0 right-0 h-[300px]">
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[300px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[300px] bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* 网格纹理 - 极简 */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(124, 58, 237, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124, 58, 237, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* 噪点纹理 - 增加质感 */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI驾驭力 - 掌握AI，驾驭未来",
  description: "通过对话式引导，5分钟学会一个AI使用技巧，让每个人都能像高手一样使用AI",
  keywords: ["AI教学", "提示词", "人工智能", "在线学习"],
};

// Theme initialization script to prevent flash
// This runs before React hydrates to set the correct theme immediately
const themeInitScript = `
(function() {
  try {
    const storageKey = 'ai-mastery-theme';
    const stored = localStorage.getItem(storageKey);
    let mode = 'system';

    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      mode = stored;
    }

    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const effectiveTheme = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;

    if (effectiveTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Update meta theme-color
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', effectiveTheme === 'dark' ? '#0f0f1a' : '#faf9f7');
    }
  } catch (e) {
    // Fallback to light mode on error
    document.documentElement.classList.remove('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#faf9f7" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}

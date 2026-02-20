# 更新日志

## 2026-02-19 - 粒子背景显示修复

### 问题描述
粒子背景（Particles）不可见，渐变叠加层也不可见。

### 根本原因
渲染层级问题：负 z-index 的元素被不透明的 body 和 main 背景完全遮住了。

原层级（从下往上）：
```
层级 -10: 粒子 (fixed, z-index: -10)  ← 被遮住
层级  0 : body background: #faf9f7     ← 不透明
层级  0 : <main class="bg-background"> ← 不透明
层级 40 : Header
```

### 修复方案

#### 1. ParticlesBackground.tsx
**文件**: `src/components/Particles/ParticlesBackground.tsx`

修改内容：
- 添加 `@tsparticles/shape-polygon` 插件导入，支持六边形形状
- 粒子层 z-index 从 `-10` 改为 `0`
- 渐变叠加层 z-index 从 `-5` 改为 `1`
- 为 Particles 组件添加 `pointer-events-none` 和 `style={{ zIndex: 0 }}`

```tsx
// 添加导入
import { loadPolygonShape } from '@tsparticles/shape-polygon';

// 初始化时加载多边形插件
initParticlesEngine(async (engine) => {
  await loadSlim(engine);
  await loadPolygonShape(engine);
});

// return 部分修改
<div style={{ zIndex: 1 }} />  // 渐变层
<Particles style={{ zIndex: 0 }} />  // 粒子层
```

#### 2. page.tsx
**文件**: `src/app/page.tsx`

修改内容：
- `<main>` 去掉 `bg-background` 类名
- 聊天区域容器添加 `relative z-10`

```tsx
// 修改前
<main className="min-h-screen bg-background">
<div className="pt-16 h-screen">

// 修改后
<main className="min-h-screen">
<div className="pt-16 h-screen relative z-10">
```

#### 3. globals.css
**文件**: `src/app/globals.css`

修改内容：
- `html` 元素添加背景色
- `body` 元素背景改为透明

```css
/* 修改前 */
html {
  scroll-behavior: auto;
}
body {
  background: var(--background);
}

/* 修改后 */
html {
  scroll-behavior: auto;
  background: var(--background);
}
body {
  background: transparent;
}
```

### 修复后的层级关系
```
html 背景 (底色) → 粒子 (z-0) → 渐变 (z-1) → 内容 (z-10+)
```

### 技术要点
1. 负 z-index 元素会渲染在父元素背景的后面
2. 要让粒子透出，需要让 body 背景透明，在 html 上设置底色
3. `@tsparticles/slim` 不包含 polygon 形状，需要单独安装 `@tsparticles/shape-polygon`

---

## 项目架构说明

### 数据流
```
skillMetadata.ts (静态数据)
       ↓
skillTreeLayout.ts (布局计算)
       ↓
store.ts (Zustand + localStorage 持久化)
       ↓
SkillTreePanel.tsx / SkillTreeGraph.tsx (渲染)
```

### 关键文件位置
| 文件 | 作用 |
|------|------|
| `content/skillMetadata.ts` | 72个技能的元数据定义 |
| `content/domains/*/skills/*.json` | 技能详细教学内容 |
| `src/components/SkillTree/SkillTreePanel.tsx` | 技能树面板（列表视图领域定义） |
| `src/lib/store.ts` | 状态管理 + 前置依赖关系 |
| `src/lib/teachingStateMachine.ts` | 技能内容加载（有内存缓存） |

### 注意事项
- 修改技能数据需要同步多处：`skillMetadata.ts`、`SkillTreePanel.tsx`、`store.ts`
- 技能内容有服务端缓存，修改 JSON 后需重启服务器
- 用户进度存储在 localStorage (`ai-mastery-storage`)

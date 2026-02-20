// PPT Generation Components
export { default as PPTGenerator } from './PPTGenerator';
export { default as PPTPreview } from './PPTPreview';
export { default as MiniPPTGenerator, createMiniPPTGeneratorFromChat } from './MiniPPTGenerator';

// Re-export types from pptGenerator lib
export type {
  PPTSlide,
  PPTConfig,
} from '@/lib/pptGenerator';

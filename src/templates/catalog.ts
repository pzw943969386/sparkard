import type { TemplateMeta } from '@/types/studio';

export const AI_TEMPLATE_META: TemplateMeta = {
  id: 'ai',
  nameZh: 'AI 定制',
  nameEn: 'AI Custom',
  descZh: '参考图 · 智能定制',
  descEn: 'Generative custom design',
  icon: '✨',
  category: 'ai',
};

const SHARED_STYLES: TemplateMeta[] = [
  { id: 'bento', nameZh: '便当格', nameEn: 'Bento Grid', descZh: '圆角白格 · 强调蓝', descEn: 'Modular rounded bento', icon: '🍱', category: 'classic' },
  { id: 'memo', nameZh: '苹果备忘录', nameEn: 'iOS Memo', descZh: '真实备忘录 · 荧光笔', descEn: 'Apple Notes & highlight', icon: '📝', category: 'xhs' },
  { id: 'sticky', nameZh: '便利贴', nameEn: 'Sticky Note', descZh: '方格纸底 · 胶带贴纸', descEn: 'Washi tape & sticky pad', icon: '🗒️', category: 'xhs' },
  { id: 'gridnote', nameZh: '方格手账', nameEn: 'Spiral Grid', descZh: '线圈打孔 · 荧光划线', descEn: 'Spiral graph notebook', icon: '📓', category: 'xhs' },
  { id: 'magazine', nameZh: '杂志画报', nameEn: 'Editorial', descZh: '衬线大字 · 报头双线', descEn: 'Print magazine serif', icon: '📰', category: 'wechat' },
  { id: 'chat', nameZh: '聊天对话', nameEn: 'Chat Bubble', descZh: '气泡对话 · 真实代入', descEn: 'Messaging chat UI', icon: '💬', category: 'xhs' },
  { id: 'macwin', nameZh: '桌面弹窗', nameEn: 'Mac Window', descZh: '渐变底 · 三色窗体', descEn: 'macOS glass window', icon: '🪟', category: 'wechat' },
  { id: 'poster', nameZh: '大字波普', nameEn: 'Pop Poster', descZh: '粗黑描边 · 漫画硬影', descEn: 'Bold neo-brutalist pop', icon: '⚡', category: 'classic' },
  { id: 'nightquote', nameZh: '暗夜金句', nameEn: 'Night Quote', descZh: '微光暗底 · 毛玻璃框', descEn: 'Midnight spotlight quote', icon: '🌙', category: 'classic' },
  AI_TEMPLATE_META,
];

export const SINGLE_TEMPLATES: TemplateMeta[] = SHARED_STYLES;
export const SPLIT_TEMPLATES: TemplateMeta[] = SHARED_STYLES;

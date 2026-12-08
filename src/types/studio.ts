import type { CSSProperties } from 'react';

export type LayoutMode = 'single' | 'split';
export type TargetPlatform = 'xhs' | 'wechat';
export type UILanguage = 'zh' | 'en';
export type UITheme = 'light' | 'dark';
export type ExportQuality = 'hd' | 'ultra';
export type MobileTab = 'style' | 'preview' | 'compose';
export type LLMProviderId = 'aliyun' | 'openai' | 'anthropic' | 'custom';

export interface ColorPalette {
  id: string;
  labelZh: string;
  labelEn: string;
  accent: string;
  surface: string;
  ink: string;
  body: string;
}

export interface TextOffsetStyle {
  marginLeft?: string;
  marginTop?: string;
  fontSize?: string;
  marginBottom?: string;
  color?: string;
}

export interface CardSection {
  heading: string;
  text: string;
  headingStyle?: TextOffsetStyle;
  textStyle?: TextOffsetStyle;
}

export interface SingleCardDocument {
  emoji: string;
  category: string;
  title: string;
  lead?: string;
  sections: CardSection[];
  tip?: string;
  tags: string[];
  emojiStyle?: TextOffsetStyle;
  titleStyle?: TextOffsetStyle;
  leadStyle?: TextOffsetStyle;
  tipStyle?: TextOffsetStyle;
}

export interface SlideCommon {
  emojiStyle?: TextOffsetStyle;
  titleStyle?: TextOffsetStyle;
  subtitleStyle?: TextOffsetStyle;
  headingStyle?: TextOffsetStyle;
  textStyle?: TextOffsetStyle;
  extraStyle?: TextOffsetStyle;
  ctaStyle?: TextOffsetStyle;
  subStyle?: TextOffsetStyle;
}

export interface CoverSlide extends SlideCommon {
  type: 'cover';
  emoji?: string;
  category?: string;
  title: string;
  subtitle?: string;
}

export interface ContentSlide extends SlideCommon {
  type: 'content';
  heading: string;
  text: string;
  extra?: string;
}

export interface EndSlide extends SlideCommon {
  type: 'end';
  emoji?: string;
  cta: string;
  sub?: string;
  tags?: string[];
}

export type SlideItem = CoverSlide | ContentSlide | EndSlide;

export interface AIDecorationItem {
  type: 'circle' | 'line' | 'dots' | 'gradient' | 'shape' | 'blob' | 'pattern';
  position?:
    | 'top-left'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-right'
    | 'top-center'
    | 'bottom-center'
    | 'center';
  slide?: 'cover' | 'content' | 'end' | 'all';
  style?: CSSProperties & {
    columns?: number;
    rows?: number;
    dotSize?: string;
    gradient?: string;
    patternType?: 'dots' | 'grid' | 'noise';
    size?: string;
  };
}

export interface AISingleStyleSpec {
  container?: CSSProperties;
  header?: {
    emoji?: string;
    category?: string;
    title?: CSSProperties;
  };
  lead?: CSSProperties;
  sections?: Array<{
    heading?: CSSProperties & { before?: string };
    text?: CSSProperties;
    background?: string;
    borderLeft?: string;
    borderRadius?: string;
    padding?: string;
    marginBottom?: string;
  }>;
  tip?: CSSProperties;
  tags?: CSSProperties;
  decorations?: AIDecorationItem[];
}

export interface AISingleDesignDoc {
  styleConfig: AISingleStyleSpec;
  content: SingleCardDocument;
  titleStyle?: TextOffsetStyle;
  leadStyle?: TextOffsetStyle;
  tipStyle?: TextOffsetStyle;
}

export interface AISplitStyleSpec {
  cover?: {
    background?: string;
    emoji?: CSSProperties;
    title?: CSSProperties;
    subtitle?: CSSProperties;
  };
  content?: {
    background?: string;
    heading?: CSSProperties;
    text?: CSSProperties;
    extra?: CSSProperties;
  };
  end?: {
    background?: string;
    cta?: CSSProperties;
    sub?: CSSProperties;
    tags?: CSSProperties;
  };
  decorations?: AIDecorationItem[];
}

export interface AISplitDesignDoc {
  styleConfig: AISplitStyleSpec;
  slides: SlideItem[];
}

export interface AIDesignSnapshot {
  id: string;
  createdAt: number;
  mode: LayoutMode;
  summary: string;
  singleDesign?: AISingleDesignDoc;
  splitDesign?: AISplitDesignDoc;
}

export interface LLMSettings {
  provider: LLMProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
  webSearch: boolean;
}

export type TemplateCategory = 'classic' | 'xhs' | 'wechat' | 'ai';

export interface TemplateMeta {
  id: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  icon: string;
  category: TemplateCategory;
}

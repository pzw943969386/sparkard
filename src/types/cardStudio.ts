export type LeftNavTab = 'edit' | 'template' | 'customize' | 'widgets' | 'ai-card';

export type PageMode = 'single' | 'paginated';

export type AspectRatioId = '1:1' | '3:4' | '3:5' | '2:3' | '1:2' | '9:16' | '9:19' | '9:21';

export type TextAlignMode = 'left' | 'center' | 'right';

export type FontChoiceId = 'template' | 'serif' | 'sans' | 'kaiti' | 'mono' | 'rounded';

export type CodeThemeId = 'dark' | 'light' | 'warm';

export type WidgetScope = 'all' | 'first-only' | 'from-second';

export type HeaderLayoutId = 'text-text' | 'date-text' | 'logo-date';

export type FooterLayoutId = 'text-date' | 'text-page' | 'text-only';

export type DateFormatId = 'zh' | 'iso' | 'dot' | 'short';

export type ExportFormat = 'png' | 'jpg';

export type ExportResolution = 'sd' | 'hd' | 'ultra';

export type ExportScope = 'current' | 'all';

export type LLMProviderId = 'aliyun' | 'openai' | 'anthropic' | 'custom';

export interface LLMSettings {
  provider: LLMProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
  webSearch: boolean;
}

export type TemplateFamily =
  | 'atelier'
  | 'minimal'
  | 'paper'
  | 'creative'
  | 'pastel'
  | 'morandi'
  | 'gradient';

export type TemplateFilterId = 'all' | 'recommended' | TemplateFamily | 'favorites';

export interface CustomizeSettings {
  pageMode: PageMode;
  aspectRatio: AspectRatioId;
  textAlign: TextAlignMode;
  fontSizeScale: number;
  lineHeight: number;
  headingScale: number;
  headingFollowBody: boolean;
  tableScale: number;
  tableFollowBody: boolean;
  headingFont: FontChoiceId;
  bodyFont: FontChoiceId;
  paragraphSpacing: number;
  firstLineIndent: boolean;
  codeTheme: CodeThemeId;
}

export interface WidgetSettings {
  headerEnabled: boolean;
  headerScope: WidgetScope;
  headerLayout: HeaderLayoutId;
  headerText1: string;
  headerText2: string;

  footerEnabled: boolean;
  footerScope: WidgetScope;
  footerLayout: FooterLayoutId;
  footerText: string;
  footerDate: string;
  footerDateFormat: DateFormatId;

  watermarkEnabled: boolean;
  watermarkText: string;
}

export interface ExportSettings {
  scope: ExportScope;
  format: ExportFormat;
  resolution: ExportResolution;
}

export interface CardTemplate {
  id: string;
  name: string;
  family: TemplateFamily;
  recommended?: boolean;
  dark?: boolean;

  outerBg: string;
  outerPadding: number;

  cardBg: string;
  cardBorder: string;
  cardRadius: number;
  cardShadow: string;
  cardBackdropBlur?: number;
  cardPaddingX: number;
  cardPaddingY: number;
  cardPattern?: 'none' | 'ruled' | 'dots' | 'grid';
  decoration?:
    | 'none'
    | 'glass-chrome'
    | 'tape'
    | 'torn'
    | 'notebook-bar'
    | 'classical-corners'
    | 'double-frame'
    | 'terminal-dots';

  headingFont: string;
  bodyFont: string;
  titleColor: string;
  h2Color: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  dividerColor: string;

  h1Style: 'marker' | 'underline' | 'bar-left' | 'pill' | 'plain' | 'center-ornament';
  h1AccentBg: string;
  highlightBg: string;
  highlightColor: string;

  quoteBg: string;
  quoteBorder: string;
  quoteBorderLeft?: string;
  quoteColor: string;
  quoteRadius: number;

  watermarkColor: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
}

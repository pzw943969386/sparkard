import type { LLMProviderId } from '@/types/studio';

export interface ProviderPreset {
  id: LLMProviderId;
  labelZh: string;
  labelEn: string;
  defaultBaseUrl: string;
  defaultModel: string;
  consoleUrl?: string;
}

export const PROVIDER_PRESETS: Record<LLMProviderId, ProviderPreset> = {
  aliyun: {
    id: 'aliyun',
    labelZh: '阿里云百炼',
    labelEn: 'Aliyun DashScope',
    defaultBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
    consoleUrl: 'https://bailian.console.aliyun.com/',
  },
  openai: {
    id: 'openai',
    labelZh: 'OpenAI',
    labelEn: 'OpenAI',
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    consoleUrl: 'https://platform.openai.com/api-keys',
  },
  anthropic: {
    id: 'anthropic',
    labelZh: 'Anthropic Claude',
    labelEn: 'Anthropic Claude',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-sonnet-4-20250514',
    consoleUrl: 'https://console.anthropic.com/',
  },
  custom: {
    id: 'custom',
    labelZh: '兼容 OpenAI 接口',
    labelEn: 'OpenAI Compatible',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
  },
};

export const PROVIDER_LIST: ProviderPreset[] = [
  PROVIDER_PRESETS.aliyun,
  PROVIDER_PRESETS.openai,
  PROVIDER_PRESETS.anthropic,
  PROVIDER_PRESETS.custom,
];

export const GENERATION_TOKEN_BUDGET = {
  single: 1400,
  split: 1800,
  aiDesign: 2600,
} as const;

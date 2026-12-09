import type { LLMProviderId } from '@/types/cardStudio';

export interface ProviderPreset {
  id: LLMProviderId;
  label: string;
  defaultBaseUrl: string;
  defaultModel: string;
}

export const PROVIDER_PRESETS: Record<LLMProviderId, ProviderPreset> = {
  aliyun: {
    id: 'aliyun',
    label: '阿里云百炼',
    defaultBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic Claude',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-sonnet-4-20250514',
  },
  custom: {
    id: 'custom',
    label: '兼容 OpenAI 接口',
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

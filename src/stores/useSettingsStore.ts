import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LLMProviderId, LLMSettings } from '@/types/cardStudio';
import { PROVIDER_PRESETS } from '@/config/providers';

interface SettingsState {
  settings: LLMSettings;
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  updateSettings: (next: Partial<LLMSettings>) => void;
  switchProvider: (provider: LLMProviderId) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: LLMSettings = {
  provider: 'aliyun',
  baseUrl: PROVIDER_PRESETS.aliyun.defaultBaseUrl,
  apiKey: '',
  model: PROVIDER_PRESETS.aliyun.defaultModel,
  webSearch: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      modalOpen: false,
      setModalOpen: (modalOpen) => set({ modalOpen }),
      updateSettings: (next) =>
        set((state) => ({
          settings: { ...state.settings, ...next },
        })),
      switchProvider: (provider) =>
        set((state) => ({
          settings: {
            ...state.settings,
            provider,
            baseUrl: PROVIDER_PRESETS[provider].defaultBaseUrl,
            model: PROVIDER_PRESETS[provider].defaultModel,
          },
        })),
      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: 'sparkard-llm-settings-v1',
      partialize: (state) => ({ settings: state.settings }),
    }
  )
);

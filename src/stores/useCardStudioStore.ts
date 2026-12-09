import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type {
  AssistantMessage,
  CustomizeSettings,
  ExportSettings,
  LeftNavTab,
  WidgetSettings,
} from '@/types/cardStudio';
import { DEFAULT_SAMPLE_MARKDOWN } from '@/config/cardTemplates';

const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore QuotaExceededError gracefully when embedded images exceed browser storage limit
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_CUSTOMIZE: CustomizeSettings = {
  pageMode: 'single',
  aspectRatio: '3:4',
  textAlign: 'left',
  fontSizeScale: 1.0,
  lineHeight: 1.75,
  headingScale: 1.15,
  headingFollowBody: true,
  tableScale: 0.95,
  tableFollowBody: true,
  headingFont: 'template',
  bodyFont: 'template',
  paragraphSpacing: 1.0,
  firstLineIndent: false,
  codeTheme: 'dark',
};

export const DEFAULT_WIDGETS: WidgetSettings = {
  headerEnabled: true,
  headerScope: 'all',
  headerLayout: 'text-text',
  headerText1: '灵卡文卡',
  headerText2: '极简易用的图文美化工具',

  footerEnabled: false,
  footerScope: 'all',
  footerLayout: 'text-date',
  footerText: 'Sparkard Studio',
  footerDate: todayIso(),
  footerDateFormat: 'zh',

  watermarkEnabled: true,
  watermarkText: '灵卡文卡 · 高颜值文字卡片工具',
};

export const DEFAULT_EXPORT: ExportSettings = {
  scope: 'all',
  format: 'png',
  resolution: 'hd',
};

interface CardStudioState {
  activeTab: LeftNavTab;
  markdown: string;
  templateId: string;
  favoriteTemplates: string[];
  customize: CustomizeSettings;
  widgets: WidgetSettings;
  exportSettings: ExportSettings;
  activePageIndex: number;

  assistantOpen: boolean;
  assistantMessages: AssistantMessage[];
  webImportOpen: boolean;

  setActiveTab: (tab: LeftNavTab) => void;
  setMarkdown: (md: string) => void;
  resetSampleMarkdown: () => void;
  clearMarkdown: () => void;
  setTemplateId: (id: string) => void;
  toggleFavoriteTemplate: (id: string) => void;
  updateCustomize: (patch: Partial<CustomizeSettings>) => void;
  resetTypography: () => void;
  updateWidgets: (patch: Partial<WidgetSettings>) => void;
  updateExportSettings: (patch: Partial<ExportSettings>) => void;
  setActivePageIndex: (index: number) => void;

  setAssistantOpen: (open: boolean) => void;
  toggleAssistant: () => void;
  addAssistantMessage: (role: 'user' | 'assistant', content: string) => string;
  updateAssistantMessage: (id: string, content: string) => void;
  clearAssistantMessages: () => void;

  setWebImportOpen: (open: boolean) => void;
}

export const useCardStudioStore = create<CardStudioState>()(
  persist(
    (set) => ({
      activeTab: 'edit',
      markdown: DEFAULT_SAMPLE_MARKDOWN,
      templateId: 'atelier-mint',
      favoriteTemplates: ['atelier-mint', 'atelier-blush', 'miji-default', 'atelier-obsidian'],
      customize: DEFAULT_CUSTOMIZE,
      widgets: DEFAULT_WIDGETS,
      exportSettings: DEFAULT_EXPORT,
      activePageIndex: 0,

      assistantOpen: true,
      assistantMessages: [],
      webImportOpen: false,

      setActiveTab: (activeTab) => set({ activeTab }),
      setMarkdown: (markdown) => set({ markdown }),
      resetSampleMarkdown: () => set({ markdown: DEFAULT_SAMPLE_MARKDOWN, activePageIndex: 0 }),
      clearMarkdown: () => set({ markdown: '', activePageIndex: 0 }),
      setTemplateId: (templateId) => set({ templateId }),
      toggleFavoriteTemplate: (id) =>
        set((state) => ({
          favoriteTemplates: state.favoriteTemplates.includes(id)
            ? state.favoriteTemplates.filter((item) => item !== id)
            : [...state.favoriteTemplates, id],
        })),
      updateCustomize: (patch) =>
        set((state) => ({ customize: { ...state.customize, ...patch } })),
      resetTypography: () =>
        set((state) => ({
          customize: {
            ...state.customize,
            fontSizeScale: DEFAULT_CUSTOMIZE.fontSizeScale,
            lineHeight: DEFAULT_CUSTOMIZE.lineHeight,
            headingScale: DEFAULT_CUSTOMIZE.headingScale,
            headingFollowBody: DEFAULT_CUSTOMIZE.headingFollowBody,
            tableScale: DEFAULT_CUSTOMIZE.tableScale,
            tableFollowBody: DEFAULT_CUSTOMIZE.tableFollowBody,
            headingFont: DEFAULT_CUSTOMIZE.headingFont,
            bodyFont: DEFAULT_CUSTOMIZE.bodyFont,
            paragraphSpacing: DEFAULT_CUSTOMIZE.paragraphSpacing,
            firstLineIndent: DEFAULT_CUSTOMIZE.firstLineIndent,
          },
        })),
      updateWidgets: (patch) =>
        set((state) => ({ widgets: { ...state.widgets, ...patch } })),
      updateExportSettings: (patch) =>
        set((state) => ({ exportSettings: { ...state.exportSettings, ...patch } })),
      setActivePageIndex: (activePageIndex) => set({ activePageIndex }),

      setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
      toggleAssistant: () => set((state) => ({ assistantOpen: !state.assistantOpen })),
      addAssistantMessage: (role, content) => {
        const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((state) => ({
          assistantMessages: [
            ...state.assistantMessages,
            { id, role, content, createdAt: Date.now() },
          ],
        }));
        return id;
      },
      updateAssistantMessage: (id, content) =>
        set((state) => ({
          assistantMessages: state.assistantMessages.map((m) =>
            m.id === id ? { ...m, content } : m
          ),
        })),
      clearAssistantMessages: () => set({ assistantMessages: [] }),

      setWebImportOpen: (webImportOpen) => set({ webImportOpen }),
    }),
    {
      name: 'sparkard-miji-studio-v1',
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        markdown: state.markdown,
        templateId: state.templateId,
        favoriteTemplates: state.favoriteTemplates,
        customize: state.customize,
        widgets: state.widgets,
        exportSettings: state.exportSettings,
      }),
    }
  )
);

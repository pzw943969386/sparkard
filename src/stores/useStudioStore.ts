import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AIDesignSnapshot,
  AISingleDesignDoc,
  AISplitDesignDoc,
  LayoutMode,
  MobileTab,
  SingleCardDocument,
  SlideItem,
  TargetPlatform,
  TextOffsetStyle,
  UILanguage,
  UITheme,
} from '@/types/studio';
import {
  BRAND_CONFIG,
  SAMPLE_SINGLE_EN,
  SAMPLE_SINGLE_ZH,
  SAMPLE_SLIDES_EN,
  SAMPLE_SLIDES_ZH,
} from '@/config/brand';

interface StudioState {
  mode: LayoutMode;
  platform: TargetPlatform;
  language: UILanguage;
  theme: UITheme;
  singleTemplateId: string;
  splitStyleId: string;
  paletteId: string;
  cardWidth: number;
  mobileTab: MobileTab;

  promptInput: string;
  referenceImage: string | null;
  singleDoc: SingleCardDocument | null;
  slides: SlideItem[] | null;
  activeSlideIndex: number;

  aiSingleDesign: AISingleDesignDoc | null;
  aiSplitDesign: AISplitDesignDoc | null;
  aiSnapshots: AIDesignSnapshot[];

  isGenerating: boolean;
  streamPreview: string;
  errorMessage: string;
  complianceWarning: string;

  // UI controls
  setMode: (mode: LayoutMode) => void;
  setPlatform: (platform: TargetPlatform) => void;
  toggleLanguage: () => void;
  setLanguage: (lang: UILanguage) => void;
  toggleTheme: () => void;
  setSingleTemplateId: (id: string) => void;
  setSplitStyleId: (id: string) => void;
  setPaletteId: (id: string) => void;
  setCardWidth: (width: number) => void;
  setMobileTab: (tab: MobileTab) => void;

  // Composer & generation state
  setPromptInput: (text: string) => void;
  setReferenceImage: (dataUrl: string | null) => void;
  setGenerating: (busy: boolean) => void;
  setStreamPreview: (text: string) => void;
  setErrorMessage: (msg: string) => void;
  setComplianceWarning: (msg: string) => void;

  // Document loading & mutations
  loadSampleData: () => void;
  setSingleDoc: (doc: SingleCardDocument | null) => void;
  setSlides: (slides: SlideItem[] | null) => void;
  setActiveSlideIndex: (index: number) => void;
  setAiSingleDesign: (design: AISingleDesignDoc | null) => void;
  setAiSplitDesign: (design: AISplitDesignDoc | null) => void;
  pushAiSnapshot: (snapshot: Omit<AIDesignSnapshot, 'id' | 'createdAt'>) => void;
  restoreAiSnapshot: (id: string) => void;

  // Single doc inline edits
  patchSingleField: (field: 'title' | 'lead' | 'tip' | 'emoji' | 'category', value: string) => void;
  patchSingleStyle: (field: 'emojiStyle' | 'titleStyle' | 'leadStyle' | 'tipStyle', style: TextOffsetStyle) => void;
  patchSingleSection: (index: number, field: 'heading' | 'text', value: string) => void;
  patchSingleTag: (index: number, value: string) => void;
  reorderSingleSections: (fromIndex: number, toIndex: number) => void;
  addSingleSection: () => void;

  // Slide inline edits
  patchSlideField: (slideIdx: number, field: string, value: string) => void;
  patchSlideStyle: (slideIdx: number, styleKey: string, style: TextOffsetStyle) => void;
  patchSlideTag: (slideIdx: number, tagIdx: number, value: string) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  addContentSlide: () => void;
  removeSlide: (index: number) => void;

  // AI single inline edits
  patchAiSingleField: (field: 'title' | 'lead' | 'tip' | 'emoji' | 'category', value: string) => void;
  patchAiSingleStyle: (field: 'titleStyle' | 'leadStyle' | 'tipStyle' | 'emojiStyle', style: TextOffsetStyle) => void;
  patchAiSingleSection: (index: number, field: 'heading' | 'text', value: string) => void;
  patchAiSingleTag: (index: number, value: string) => void;
}

function moveArrayItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
    return list;
  }
  const copy = [...list];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}

export const useStudioStore = create<StudioState>()(
  persist(
    (set, get) => ({
      mode: 'split',
      platform: 'xhs',
      language: 'zh',
      theme: 'light',
      singleTemplateId: 'bento',
      splitStyleId: 'bento',
      paletteId: 'bento',
      cardWidth: 560,
      mobileTab: 'compose',

      promptInput: '',
      referenceImage: null,
      singleDoc: SAMPLE_SINGLE_ZH,
      slides: SAMPLE_SLIDES_ZH,
      activeSlideIndex: 0,

      aiSingleDesign: null,
      aiSplitDesign: null,
      aiSnapshots: [],

      isGenerating: false,
      streamPreview: '',
      errorMessage: '',
      complianceWarning: '',

      setMode: (mode) => set({ mode, errorMessage: '' }),
      setPlatform: (platform) => set({ platform }),
      toggleLanguage: () =>
        set((state) => ({ language: state.language === 'zh' ? 'en' : 'zh' })),
      setLanguage: (language) => set({ language }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      setSingleTemplateId: (singleTemplateId) => set({ singleTemplateId }),
      setSplitStyleId: (splitStyleId) => set({ splitStyleId }),
      setPaletteId: (paletteId) => set({ paletteId }),
      setCardWidth: (cardWidth) =>
        set({ cardWidth: Math.max(320, Math.min(880, Math.round(cardWidth))) }),
      setMobileTab: (mobileTab) => set({ mobileTab }),

      setPromptInput: (promptInput) => set({ promptInput }),
      setReferenceImage: (referenceImage) => set({ referenceImage }),
      setGenerating: (isGenerating) => set({ isGenerating }),
      setStreamPreview: (streamPreview) => set({ streamPreview }),
      setErrorMessage: (errorMessage) => set({ errorMessage }),
      setComplianceWarning: (complianceWarning) => set({ complianceWarning }),

      loadSampleData: () => {
        const lang = get().language;
        set({
          singleDoc: lang === 'en' ? SAMPLE_SINGLE_EN : SAMPLE_SINGLE_ZH,
          slides: lang === 'en' ? SAMPLE_SLIDES_EN : SAMPLE_SLIDES_ZH,
          activeSlideIndex: 0,
          errorMessage: '',
          complianceWarning: '',
        });
      },

      setSingleDoc: (singleDoc) => set({ singleDoc }),
      setSlides: (slides) =>
        set((state) => ({
          slides,
          activeSlideIndex: slides
            ? Math.min(state.activeSlideIndex, Math.max(0, slides.length - 1))
            : 0,
        })),
      setActiveSlideIndex: (activeSlideIndex) => set({ activeSlideIndex }),
      setAiSingleDesign: (aiSingleDesign) => set({ aiSingleDesign }),
      setAiSplitDesign: (aiSplitDesign) => set({ aiSplitDesign }),

      pushAiSnapshot: (snapshot) =>
        set((state) => {
          const entry: AIDesignSnapshot = {
            ...snapshot,
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            createdAt: Date.now(),
          };
          return {
            aiSnapshots: [entry, ...state.aiSnapshots].slice(
              0,
              BRAND_CONFIG.maxHistorySnapshots
            ),
          };
        }),

      restoreAiSnapshot: (id) =>
        set((state) => {
          const found = state.aiSnapshots.find((item) => item.id === id);
          if (!found) return state;
          if (found.mode === 'single' && found.singleDesign) {
            return {
              mode: 'single',
              singleTemplateId: 'ai',
              aiSingleDesign: found.singleDesign,
            };
          }
          if (found.mode === 'split' && found.splitDesign) {
            return {
              mode: 'split',
              splitStyleId: 'ai',
              aiSplitDesign: found.splitDesign,
              slides: found.splitDesign.slides,
              activeSlideIndex: 0,
            };
          }
          return state;
        }),

      patchSingleField: (field, value) =>
        set((state) =>
          state.singleDoc
            ? { singleDoc: { ...state.singleDoc, [field]: value } }
            : state
        ),

      patchSingleStyle: (field, style) =>
        set((state) =>
          state.singleDoc
            ? {
                singleDoc: {
                  ...state.singleDoc,
                  [field]: { ...(state.singleDoc[field] ?? {}), ...style },
                },
              }
            : state
        ),

      patchSingleSection: (index, field, value) =>
        set((state) => {
          if (!state.singleDoc) return state;
          const sections = state.singleDoc.sections.map((sec, idx) =>
            idx === index ? { ...sec, [field]: value } : sec
          );
          return { singleDoc: { ...state.singleDoc, sections } };
        }),

      patchSingleTag: (index, value) =>
        set((state) => {
          if (!state.singleDoc) return state;
          const tags = [...state.singleDoc.tags];
          tags[index] = value.replace(/^#/, '');
          return { singleDoc: { ...state.singleDoc, tags } };
        }),

      reorderSingleSections: (fromIndex, toIndex) =>
        set((state) => {
          if (!state.singleDoc) return state;
          return {
            singleDoc: {
              ...state.singleDoc,
              sections: moveArrayItem(state.singleDoc.sections, fromIndex, toIndex),
            },
          };
        }),

      addSingleSection: () =>
        set((state) => {
          if (!state.singleDoc) return state;
          const nextNum = state.singleDoc.sections.length + 1;
          const isEn = state.language === 'en';
          return {
            singleDoc: {
              ...state.singleDoc,
              sections: [
                ...state.singleDoc.sections,
                {
                  heading: isEn ? `Point 0${nextNum}` : `要点 0${nextNum}`,
                  text: isEn
                    ? 'Click here to edit your newly added point.'
                    : '点击此处直接编辑新增的段落内容。',
                },
              ],
            },
          };
        }),

      patchSlideField: (slideIdx, field, value) =>
        set((state) => {
          const updateList = (list: SlideItem[]) =>
            list.map((item, idx) =>
              idx === slideIdx ? ({ ...item, [field]: value } as SlideItem) : item
            );
          return {
            slides: state.slides ? updateList(state.slides) : null,
            aiSplitDesign: state.aiSplitDesign
              ? {
                  ...state.aiSplitDesign,
                  slides: updateList(state.aiSplitDesign.slides),
                }
              : null,
          };
        }),

      patchSlideStyle: (slideIdx, styleKey, style) =>
        set((state) => {
          const updateList = (list: SlideItem[]) =>
            list.map((item, idx) => {
              if (idx !== slideIdx) return item;
              const prev = (item as unknown as Record<string, TextOffsetStyle | undefined>)[
                styleKey
              ];
              return {
                ...item,
                [styleKey]: { ...(prev ?? {}), ...style },
              } as SlideItem;
            });
          return {
            slides: state.slides ? updateList(state.slides) : null,
            aiSplitDesign: state.aiSplitDesign
              ? {
                  ...state.aiSplitDesign,
                  slides: updateList(state.aiSplitDesign.slides),
                }
              : null,
          };
        }),

      patchSlideTag: (slideIdx, tagIdx, value) =>
        set((state) => {
          const updateList = (list: SlideItem[]) =>
            list.map((item, idx) => {
              if (idx !== slideIdx || item.type !== 'end') return item;
              const tags = [...(item.tags ?? [])];
              tags[tagIdx] = value.replace(/^#/, '');
              return { ...item, tags };
            });
          return {
            slides: state.slides ? updateList(state.slides) : null,
            aiSplitDesign: state.aiSplitDesign
              ? {
                  ...state.aiSplitDesign,
                  slides: updateList(state.aiSplitDesign.slides),
                }
              : null,
          };
        }),

      reorderSlides: (fromIndex, toIndex) =>
        set((state) => {
          if (!state.slides) return state;
          const nextSlides = moveArrayItem(state.slides, fromIndex, toIndex);
          let nextActive = state.activeSlideIndex;
          if (state.activeSlideIndex === fromIndex) nextActive = toIndex;
          else if (fromIndex < state.activeSlideIndex && toIndex >= state.activeSlideIndex)
            nextActive -= 1;
          else if (fromIndex > state.activeSlideIndex && toIndex <= state.activeSlideIndex)
            nextActive += 1;

          return {
            slides: nextSlides,
            activeSlideIndex: nextActive,
            aiSplitDesign: state.aiSplitDesign
              ? { ...state.aiSplitDesign, slides: nextSlides }
              : null,
          };
        }),

      addContentSlide: () =>
        set((state) => {
          if (!state.slides) return state;
          const isEn = state.language === 'en';
          const newSlide: SlideItem = {
            type: 'content',
            heading: isEn ? '✨ New Key Point' : '✨ 新增要点标题',
            text: isEn
              ? 'Click to customize this slide content directly on the canvas.'
              : '点击画布文字即可直接编辑本页正文内容。',
            extra: isEn ? 'Key takeaway or quote.' : '在这里补充一句金句或延伸提示。',
          };
          const insertAt = Math.max(1, state.slides.length - 1);
          const next = [...state.slides];
          next.splice(insertAt, 0, newSlide);
          return {
            slides: next,
            activeSlideIndex: insertAt,
            aiSplitDesign: state.aiSplitDesign
              ? { ...state.aiSplitDesign, slides: next }
              : null,
          };
        }),

      removeSlide: (index) =>
        set((state) => {
          if (!state.slides || state.slides.length <= 2) return state;
          const next = state.slides.filter((_, idx) => idx !== index);
          return {
            slides: next,
            activeSlideIndex: Math.min(state.activeSlideIndex, next.length - 1),
            aiSplitDesign: state.aiSplitDesign
              ? { ...state.aiSplitDesign, slides: next }
              : null,
          };
        }),

      patchAiSingleField: (field, value) =>
        set((state) =>
          state.aiSingleDesign
            ? {
                aiSingleDesign: {
                  ...state.aiSingleDesign,
                  content: { ...state.aiSingleDesign.content, [field]: value },
                },
              }
            : state
        ),

      patchAiSingleStyle: (field, style) =>
        set((state) => {
          if (!state.aiSingleDesign) return state;
          if (field === 'emojiStyle') {
            return {
              aiSingleDesign: {
                ...state.aiSingleDesign,
                content: {
                  ...state.aiSingleDesign.content,
                  emojiStyle: { ...(state.aiSingleDesign.content.emojiStyle ?? {}), ...style },
                },
              },
            };
          }
          return {
            aiSingleDesign: {
              ...state.aiSingleDesign,
              [field]: { ...(state.aiSingleDesign[field] ?? {}), ...style },
            },
          };
        }),

      patchAiSingleSection: (index, field, value) =>
        set((state) => {
          if (!state.aiSingleDesign) return state;
          const sections = state.aiSingleDesign.content.sections.map((s, i) =>
            i === index ? { ...s, [field]: value } : s
          );
          return {
            aiSingleDesign: {
              ...state.aiSingleDesign,
              content: { ...state.aiSingleDesign.content, sections },
            },
          };
        }),

      patchAiSingleTag: (index, value) =>
        set((state) => {
          if (!state.aiSingleDesign) return state;
          const tags = [...state.aiSingleDesign.content.tags];
          tags[index] = value.replace(/^#/, '');
          return {
            aiSingleDesign: {
              ...state.aiSingleDesign,
              content: { ...state.aiSingleDesign.content, tags },
            },
          };
        }),
    }),
    {
      name: 'sparkard-studio-state-v2',
      partialize: (state) => ({
        mode: state.mode,
        platform: state.platform,
        language: state.language,
        theme: state.theme,
        singleTemplateId: state.singleTemplateId,
        splitStyleId: state.splitStyleId,
        paletteId: state.paletteId,
        cardWidth: state.cardWidth,
      }),
    }
  )
);

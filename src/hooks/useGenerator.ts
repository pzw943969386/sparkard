import { useCallback } from 'react';
import { useStudioStore } from '@/stores/useStudioStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { GENERATION_TOKEN_BUDGET } from '@/config/providers';
import { buildAIDesignSystemPrompt, buildContentSystemPrompt } from '@/config/prompts';
import {
  parseStrictJsonObject,
  requestCompletion,
  tryParseStreamingJson,
  type ChatMessage,
} from '@/lib/llmGateway';
import { formatComplianceAlert, scanCompliance } from '@/lib/contentGuard';
import { translate } from '@/lib/i18n';
import type {
  AISingleDesignDoc,
  AISplitDesignDoc,
  SingleCardDocument,
  SlideItem,
} from '@/types/studio';

export function useGenerator() {
  const studio = useStudioStore();
  const { settings, setModalOpen } = useSettingsStore();

  const runGeneration = useCallback(async () => {
    const lang = studio.language;
    const rawPrompt = studio.promptInput.trim();
    if (!rawPrompt) {
      studio.setErrorMessage(translate(lang, 'errEmptyInput'));
      return;
    }

    if (!settings.apiKey.trim()) {
      studio.setErrorMessage(translate(lang, 'errNoApiKey'));
      setModalOpen(true);
      return;
    }

    const isAiDesign =
      (studio.mode === 'single' && studio.singleTemplateId === 'ai') ||
      (studio.mode === 'split' && studio.splitStyleId === 'ai');

    studio.setGenerating(true);
    studio.setErrorMessage('');
    studio.setComplianceWarning('');
    studio.setStreamPreview('');
    if (window.innerWidth < 1024) {
      studio.setMobileTab('preview');
    }

    try {
      const system = isAiDesign
        ? buildAIDesignSystemPrompt(studio.mode, Boolean(studio.referenceImage), lang)
        : buildContentSystemPrompt(studio.mode, studio.platform, lang);

      const messages: ChatMessage[] =
        isAiDesign && studio.referenceImage
          ? [
              {
                role: 'user',
                content: [
                  { type: 'text', text: rawPrompt },
                  { type: 'image_url', image_url: { url: studio.referenceImage } },
                ],
              },
            ]
          : [{ role: 'user', content: rawPrompt }];

      const maxTokens = isAiDesign
        ? GENERATION_TOKEN_BUDGET.aiDesign
        : studio.mode === 'single'
          ? GENERATION_TOKEN_BUDGET.single
          : GENERATION_TOKEN_BUDGET.split;

      let parsed: unknown = null;
      let lastError: unknown = null;

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const fullText = await requestCompletion({
            settings,
            system,
            messages,
            maxTokens,
            stream: true,
            onToken: (contentAcc, displayAcc) => {
              studio.setStreamPreview(displayAcc);
              const partial = tryParseStreamingJson<Record<string, unknown>>(contentAcc);
              if (!partial) return;
              if (isAiDesign && studio.mode === 'single') {
                if (partial.styleConfig && partial.content) {
                  studio.setAiSingleDesign(partial as unknown as AISingleDesignDoc);
                }
              } else if (isAiDesign && studio.mode === 'split') {
                if (partial.styleConfig && Array.isArray(partial.slides)) {
                  const doc = partial as unknown as AISplitDesignDoc;
                  studio.setAiSplitDesign(doc);
                  studio.setSlides(doc.slides);
                }
              } else if (studio.mode === 'single' && typeof partial.title === 'string') {
                studio.setSingleDoc({
                  emoji: '✨',
                  category: '',
                  title: '',
                  sections: [],
                  tags: [],
                  ...(partial as Partial<SingleCardDocument>),
                });
              } else if (studio.mode === 'split' && Array.isArray(partial.slides)) {
                studio.setSlides(partial.slides as SlideItem[]);
              }
            },
          });

          parsed = parseStrictJsonObject(fullText);
          break;
        } catch (err) {
          lastError = err;
        }
      }

      if (!parsed) {
        throw lastError instanceof Error
          ? lastError
          : new Error(translate(lang, 'errInvalidJson'));
      }

      const report = scanCompliance(JSON.stringify(parsed), lang);
      if (report.flagged) {
        studio.setComplianceWarning(formatComplianceAlert(report, lang));
      }

      if (isAiDesign && studio.mode === 'single') {
        const doc = parsed as AISingleDesignDoc;
        if (!doc.styleConfig || !doc.content) {
          throw new Error(translate(lang, 'errInvalidJson'));
        }
        studio.setAiSingleDesign(doc);
        studio.pushAiSnapshot({
          mode: 'single',
          summary: doc.content.title?.slice(0, 18) || 'AI Single Design',
          singleDesign: doc,
        });
      } else if (isAiDesign && studio.mode === 'split') {
        const doc = parsed as AISplitDesignDoc;
        if (!doc.styleConfig || !Array.isArray(doc.slides) || doc.slides.length === 0) {
          throw new Error(translate(lang, 'errInvalidJson'));
        }
        studio.setAiSplitDesign(doc);
        studio.setSlides(doc.slides);
        studio.setActiveSlideIndex(0);
        const firstTitle =
          doc.slides[0].type === 'cover' ? doc.slides[0].title : 'AI Carousel Design';
        studio.pushAiSnapshot({
          mode: 'split',
          summary: firstTitle.slice(0, 18),
          splitDesign: doc,
        });
      } else if (studio.mode === 'single') {
        const doc = parsed as SingleCardDocument;
        if (!doc.title || !Array.isArray(doc.sections)) {
          throw new Error(translate(lang, 'errInvalidJson'));
        }
        studio.setSingleDoc({
          emoji: doc.emoji || '✨',
          category: doc.category || '',
          title: doc.title,
          lead: doc.lead || '',
          sections: doc.sections,
          tip: doc.tip || '',
          tags: Array.isArray(doc.tags) ? doc.tags : [],
        });
      } else {
        const payload = parsed as { slides?: SlideItem[] };
        if (!Array.isArray(payload.slides) || payload.slides.length === 0) {
          throw new Error(translate(lang, 'errInvalidJson'));
        }
        studio.setSlides(payload.slides);
        studio.setActiveSlideIndex(0);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      studio.setErrorMessage(msg);
    } finally {
      studio.setGenerating(false);
    }
  }, [studio, settings, setModalOpen]);

  return { runGeneration };
}

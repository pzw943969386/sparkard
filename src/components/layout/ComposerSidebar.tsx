import { useRef } from 'react';
import {
  Sparkles,
  Settings,
  CheckCircle2,
  AlertTriangle,
  Upload,
  X,
  History,
  BookOpen,
  MessageSquareText,
  Loader2,
  ArrowUpRight,
} from 'lucide-react';
import { useStudioStore } from '@/stores/useStudioStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useGenerator } from '@/hooks/useGenerator';
import { PROVIDER_PRESETS } from '@/config/providers';
import { BRAND_CONFIG } from '@/config/brand';
import { translate } from '@/lib/i18n';

export function ComposerSidebar({ mobileVisible }: { mobileVisible: boolean }) {
  const studio = useStudioStore();
  const { settings, setModalOpen } = useSettingsStore();
  const { runGeneration } = useGenerator();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = (k: Parameters<typeof translate>[1]) => translate(studio.language, k);

  const isAiMode =
    (studio.mode === 'single' && studio.singleTemplateId === 'ai') ||
    (studio.mode === 'split' && studio.splitStyleId === 'ai');

  const preset = PROVIDER_PRESETS[settings.provider];
  const hasApiKey = Boolean(settings.apiKey.trim());
  const relevantSnapshots = studio.aiSnapshots.filter((s) => s.mode === studio.mode);

  const handleFileChange = (file?: File) => {
    if (!file) return;
    if (!BRAND_CONFIG.acceptedImageMimeTypes.includes(file.type)) {
      studio.setErrorMessage(t('errImageType'));
      return;
    }
    if (file.size > BRAND_CONFIG.maxReferenceImageBytes) {
      studio.setErrorMessage(t('errImageSize'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        studio.setReferenceImage(reader.result);
        studio.setErrorMessage('');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <aside
      className={`${
        mobileVisible ? 'flex' : 'hidden'
      } lg:flex flex-col w-full lg:w-[336px] shrink-0 overflow-y-auto gap-4 min-h-0 pr-0.5`}
    >
      {/* Bento Row 1: Platform Selector (2 Asymmetric-Feel Mini Bento Tiles in Split Mode) */}
      {studio.mode === 'split' && (
        <section className="grid grid-cols-2 gap-3 shrink-0">
          <button
            type="button"
            onClick={() => studio.setPlatform('xhs')}
            className="bento-tile p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5"
            style={
              studio.platform === 'xhs'
                ? {
                    boxShadow: 'inset 0 0 0 2px var(--bento-accent), var(--bento-shadow)',
                  }
                : undefined
            }
          >
            <div className="flex items-center justify-between">
              <span
                className="w-8 h-8 rounded-[12px] flex items-center justify-center"
                style={
                  studio.platform === 'xhs'
                    ? {
                        backgroundColor: 'var(--bento-accent-soft)',
                        color: 'var(--bento-accent)',
                      }
                    : {
                        backgroundColor: 'var(--bento-subtle)',
                        color: 'var(--bento-ink-secondary)',
                      }
                }
              >
                <BookOpen size={15} strokeWidth={2.3} />
              </span>
              {studio.platform === 'xhs' && (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--bento-accent)' }}
                />
              )}
            </div>
            <div>
              <div
                className="text-xs font-extrabold tracking-tight mb-0.5"
                style={{ color: 'var(--bento-ink)' }}
              >
                {t('xhsName')}
              </div>
              <p
                className="text-[10.5px] leading-snug m-0"
                style={{ color: 'var(--bento-ink-muted)' }}
              >
                {t('xhsDesc')}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => studio.setPlatform('wechat')}
            className="bento-tile p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5"
            style={
              studio.platform === 'wechat'
                ? {
                    boxShadow: 'inset 0 0 0 2px var(--bento-accent), var(--bento-shadow)',
                  }
                : undefined
            }
          >
            <div className="flex items-center justify-between">
              <span
                className="w-8 h-8 rounded-[12px] flex items-center justify-center"
                style={
                  studio.platform === 'wechat'
                    ? {
                        backgroundColor: 'var(--bento-accent-soft)',
                        color: 'var(--bento-accent)',
                      }
                    : {
                        backgroundColor: 'var(--bento-subtle)',
                        color: 'var(--bento-ink-secondary)',
                      }
                }
              >
                <MessageSquareText size={15} strokeWidth={2.3} />
              </span>
              {studio.platform === 'wechat' && (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--bento-accent)' }}
                />
              )}
            </div>
            <div>
              <div
                className="text-xs font-extrabold tracking-tight mb-0.5"
                style={{ color: 'var(--bento-ink)' }}
              >
                {t('wechatName')}
              </div>
              <p
                className="text-[10.5px] leading-snug m-0"
                style={{ color: 'var(--bento-ink-muted)' }}
              >
                {t('wechatDesc')}
              </p>
            </div>
          </button>
        </section>
      )}

      {/* Bento Tile: AI Design Reference Image Uploader */}
      {isAiMode && (
        <section className="bento-tile p-4 shrink-0">
          <h3
            className="text-xs font-extrabold tracking-tight mb-2.5"
            style={{ color: 'var(--bento-ink)' }}
          >
            {t('referenceImageTitle')}
          </h3>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
          {studio.referenceImage ? (
            <div className="relative rounded-[16px] overflow-hidden">
              <img
                src={studio.referenceImage}
                alt="Reference style"
                className="w-full h-32 object-cover block"
              />
              <button
                type="button"
                onClick={() => studio.setReferenceImage(null)}
                title={t('referenceRemove')}
                className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer backdrop-blur-xs"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bento-surface-chip w-full p-4 rounded-[16px] flex flex-col items-center gap-2 text-center cursor-pointer"
            >
              <span
                className="w-9 h-9 rounded-[12px] flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--bento-accent-soft)',
                  color: 'var(--bento-accent)',
                }}
              >
                <Upload size={16} strokeWidth={2.3} />
              </span>
              <span
                className="text-[11px] font-semibold leading-snug"
                style={{ color: 'var(--bento-ink-secondary)' }}
              >
                {t('referenceUploadHint')}
              </span>
            </button>
          )}
        </section>
      )}

      {/* Bento Tile: Prompt / Copy Textarea */}
      <section className="bento-tile p-4 flex-1 flex flex-col min-h-[180px]">
        <div className="flex items-center justify-between mb-2.5">
          <h3
            className="text-xs font-extrabold tracking-tight"
            style={{ color: 'var(--bento-ink)' }}
          >
            {t('contentTitle')}
          </h3>
          <span
            className="text-[11px] font-bold tabular-nums px-2.5 py-0.5 rounded-full"
            style={{
              backgroundColor: 'var(--bento-subtle)',
              color: 'var(--bento-ink-secondary)',
            }}
          >
            {studio.promptInput.length}
          </span>
        </div>
        <textarea
          value={studio.promptInput}
          onChange={(e) => studio.setPromptInput(e.target.value)}
          placeholder={
            studio.mode === 'single'
              ? t('placeholderSingle')
              : t('placeholderSplit')
          }
          className="bento-input flex-1 w-full p-3.5 text-[13.5px] leading-relaxed resize-none"
        />
      </section>

      {/* Hero Accent Blue Bento CTA Tile (#2563EB focal tile) */}
      <section className="flex flex-col gap-2.5 shrink-0">
        <button
          type="button"
          disabled={studio.isGenerating || !studio.promptInput.trim()}
          onClick={runGeneration}
          className="bento-tile-accent w-full p-4 text-left flex flex-col justify-between gap-3.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[10.5px] font-bold uppercase tracking-widest text-white/75">
              {isAiMode ? 'CUSTOM AI ENGINE' : 'SPARKARD AI'}
            </span>
            {/* Subtle ascending Bento bar motif */}
            <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
              <span className="w-[4px] h-1.5 rounded-full bg-white/30" />
              <span className="w-[4px] h-2.5 rounded-full bg-white/45" />
              <span className="w-[4px] h-3 rounded-full bg-white/65" />
              <span className="w-[4px] h-4 rounded-full bg-white" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-2 text-[15px] font-extrabold tracking-tight text-white">
              {studio.isGenerating ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>{t('generating')}</span>
                </>
              ) : (
                <>
                  <Sparkles size={17} strokeWidth={2.3} />
                  <span>
                    {isAiMode
                      ? t('generateAiDesign')
                      : studio.mode === 'single'
                        ? t('generateSingle')
                        : t('generateSplit')}
                  </span>
                </>
              )}
            </div>
            <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <ArrowUpRight size={16} strokeWidth={2.5} />
            </span>
          </div>
        </button>

        {studio.errorMessage && (
          <div
            className="p-3 rounded-[18px] text-xs font-semibold flex items-start gap-2"
            style={{
              backgroundColor: 'rgba(244, 63, 94, 0.1)',
              color: '#E11D48',
            }}
          >
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{studio.errorMessage}</span>
          </div>
        )}

        {studio.complianceWarning && (
          <div
            className="p-3 rounded-[18px] text-xs font-semibold flex items-start gap-2"
            style={{
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              color: '#D97706',
            }}
          >
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{studio.complianceWarning}</span>
          </div>
        )}
      </section>

      {/* Bento Tile: AI Design History Snapshots */}
      {isAiMode && relevantSnapshots.length > 0 && (
        <section className="bento-tile p-4 shrink-0">
          <div className="flex items-center gap-2 text-xs font-extrabold mb-2.5" style={{ color: 'var(--bento-ink)' }}>
            <History size={14} style={{ color: 'var(--bento-accent)' }} />
            <span>{t('historyTitle')}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {relevantSnapshots.map((snap) => (
              <button
                key={snap.id}
                type="button"
                onClick={() => studio.restoreAiSnapshot(snap.id)}
                className="bento-surface-chip flex items-center justify-between text-left px-3 py-2 rounded-[12px] text-xs cursor-pointer"
              >
                <span className="truncate font-semibold" style={{ color: 'var(--bento-ink)' }}>
                  {snap.summary}
                </span>
                <span
                  className="text-[10.5px] font-bold shrink-0 ml-2"
                  style={{ color: 'var(--bento-accent)' }}
                >
                  {t('historyRestore')}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Dark Contrast Anchor Bento Tile (#111827): LLM Provider Status */}
      <section className="bento-tile-dark p-4 shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                hasApiKey ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <h3 className="text-xs font-extrabold tracking-tight text-white">
              {t('aiConfigTitle')}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold text-white cursor-pointer transition-colors hover:bg-white/20"
            style={{ backgroundColor: 'var(--bento-dark-card-subtle)' }}
          >
            <Settings size={12} strokeWidth={2.3} />
            <span>{hasApiKey ? t('edit') : t('configure')}</span>
          </button>
        </div>

        <div
          className="flex items-center gap-2 text-[11px] font-semibold px-3 py-2 rounded-[14px] mb-3"
          style={{
            backgroundColor: hasApiKey
              ? 'rgba(16, 185, 129, 0.16)'
              : 'rgba(245, 158, 11, 0.16)',
            color: hasApiKey ? '#6EE7B7' : '#FCD34D',
          }}
        >
          {hasApiKey ? <CheckCircle2 size={14} className="shrink-0" /> : <AlertTriangle size={14} className="shrink-0" />}
          <span className="leading-snug">{hasApiKey ? t('apiReady') : t('apiMissing')}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div
            className="px-3 py-2 rounded-[14px]"
            style={{ backgroundColor: 'var(--bento-dark-card-subtle)' }}
          >
            <div className="text-[10px] font-medium text-white/55 mb-0.5">{t('provider')}</div>
            <div className="text-xs font-bold text-white truncate">
              {studio.language === 'zh' ? preset.labelZh : preset.labelEn}
            </div>
          </div>
          <div
            className="px-3 py-2 rounded-[14px]"
            style={{ backgroundColor: 'var(--bento-dark-card-subtle)' }}
          >
            <div className="text-[10px] font-medium text-white/55 mb-0.5">{t('model')}</div>
            <div className="text-xs font-mono font-bold text-white truncate">
              {settings.model || preset.defaultModel}
            </div>
          </div>
        </div>
      </section>
    </aside>
  );
}

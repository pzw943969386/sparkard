import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Download,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Loader2,
  Sparkles,
  GripHorizontal,
} from 'lucide-react';
import { useStudioStore } from '@/stores/useStudioStore';
import { findPalette } from '@/config/palettes';
import { translate } from '@/lib/i18n';
import { SingleCardCanvas } from '@/templates/SingleCardCanvas';
import { SplitSlideCanvas } from '@/templates/SplitSlideCanvas';
import { AiSingleCanvas, AiSplitCanvas } from '@/templates/AiDesignCanvases';
import {
  exportNodeAsPng,
  exportSlidesBatch,
  sanitizeFilename,
} from '@/lib/imageExporter';
import type { ExportQuality } from '@/types/studio';

export function CanvasStage({ mobileVisible }: { mobileVisible: boolean }) {
  const studio = useStudioStore();
  const palette = findPalette(studio.paletteId);
  const t = (k: Parameters<typeof translate>[1]) => translate(studio.language, k);

  const singleCardRef = useRef<HTMLDivElement | null>(null);
  const slideExportRefs = useRef<Array<HTMLDivElement | null>>([]);
  const streamBoxRef = useRef<HTMLPreElement | null>(null);

  const [aspectRatio, setAspectRatio] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [dragSlideFrom, setDragSlideFrom] = useState<number | null>(null);

  const isAiSingle = studio.mode === 'single' && studio.singleTemplateId === 'ai';
  const isAiSplit = studio.mode === 'split' && studio.splitStyleId === 'ai';

  const hasSingle = isAiSingle ? Boolean(studio.aiSingleDesign) : Boolean(studio.singleDoc);
  const activeSlides = isAiSplit ? studio.aiSplitDesign?.slides ?? null : studio.slides;
  const hasSplit = Boolean(activeSlides && activeSlides.length > 0);
  const hasContent = studio.mode === 'single' ? hasSingle : hasSplit;

  // Auto-scroll stream overlay
  useEffect(() => {
    if (streamBoxRef.current) {
      streamBoxRef.current.scrollTop = streamBoxRef.current.scrollHeight;
    }
  }, [studio.streamPreview]);

  // Measure single card aspect ratio live
  useEffect(() => {
    if (studio.mode !== 'single' || !hasSingle || !singleCardRef.current) {
      setAspectRatio(null);
      return;
    }
    const el = singleCardRef.current;
    const measure = () => {
      if (el.offsetWidth > 0) {
        const ratio = Math.round((el.offsetHeight / el.offsetWidth) * 10) / 10;
        setAspectRatio(`1:${ratio}`);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [studio.mode, hasSingle, studio.cardWidth, studio.singleDoc, studio.aiSingleDesign, studio.singleTemplateId]);

  // Keyboard navigation in split mode
  useEffect(() => {
    if (studio.mode !== 'split' || !activeSlides) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.tagName === 'INPUT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        studio.setActiveSlideIndex(Math.max(0, studio.activeSlideIndex - 1));
      } else if (e.key === 'ArrowRight') {
        studio.setActiveSlideIndex(Math.min(activeSlides.length - 1, studio.activeSlideIndex + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [studio, activeSlides]);

  // Width resize handle for single-card view
  const startWidthResize = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startW = studio.cardWidth;
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      const onMove = (ev: MouseEvent) => {
        const delta = ev.clientX - startX;
        studio.setCardWidth(startW + delta * 2);
      };
      const onUp = () => {
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [studio]
  );

  const handleExportSingle = async (quality: ExportQuality) => {
    if (!singleCardRef.current) return;
    setExporting(true);
    setExportStatus(t('rendering'));
    try {
      const title = isAiSingle
        ? studio.aiSingleDesign?.content.title ?? 'ai_card'
        : studio.singleDoc?.title ?? 'card';
      const file = `${sanitizeFilename(title)}_${quality}.png`;
      await exportNodeAsPng(singleCardRef.current, file, quality);
      setExportStatus(t('exportedOk'));
    } catch {
      setExportStatus(t('exportFailed'));
    } finally {
      setExporting(false);
      window.setTimeout(() => setExportStatus(''), 2200);
    }
  };

  const handleExportCurrentSlide = async () => {
    const node = slideExportRefs.current[studio.activeSlideIndex];
    if (!node) return;
    setExporting(true);
    setExportStatus(t('rendering'));
    try {
      await exportNodeAsPng(
        node,
        `sparkard_slide_${studio.activeSlideIndex + 1}_hd.png`,
        'hd'
      );
      setExportStatus(t('exportedOk'));
    } catch {
      setExportStatus(t('exportFailed'));
    } finally {
      setExporting(false);
      window.setTimeout(() => setExportStatus(''), 2200);
    }
  };

  const handleExportAllSlides = async () => {
    if (!activeSlides) return;
    setExporting(true);
    try {
      await exportSlidesBatch(
        slideExportRefs.current.slice(0, activeSlides.length),
        'sparkard',
        'ultra',
        (cur, tot) => setExportStatus(`${t('exportingProgress')} ${cur}/${tot}`)
      );
      setExportStatus(t('exportedOk'));
    } catch {
      setExportStatus(t('exportFailed'));
    } finally {
      setExporting(false);
      window.setTimeout(() => setExportStatus(''), 2500);
    }
  };

  const renderSlideCard = (idx: number, interactive: boolean) => {
    if (!activeSlides || !activeSlides[idx]) return null;
    if (isAiSplit && studio.aiSplitDesign) {
      return (
        <AiSplitCanvas
          design={studio.aiSplitDesign}
          slideIndex={idx}
          onFieldChange={
            interactive ? (field, val) => studio.patchSlideField(idx, field, val) : undefined
          }
          onStyleChange={
            interactive ? (key, style) => studio.patchSlideStyle(idx, key, style) : undefined
          }
          onTagChange={
            interactive ? (tIdx, val) => studio.patchSlideTag(idx, tIdx, val) : undefined
          }
        />
      );
    }

    return (
      <SplitSlideCanvas
        styleId={studio.splitStyleId}
        slide={activeSlides[idx]}
        index={idx}
        total={activeSlides.length}
        palette={palette}
        handlers={
          interactive
            ? {
                onFieldChange: (field, val) => studio.patchSlideField(idx, field, val),
                onStyleChange: (key, style) => studio.patchSlideStyle(idx, key, style),
                onTagChange: (tIdx, val) => studio.patchSlideTag(idx, tIdx, val),
              }
            : undefined
        }
      />
    );
  };

  return (
    <main
      className={`${
        mobileVisible ? 'flex' : 'hidden'
      } lg:flex flex-1 flex-col min-w-0 min-h-0 gap-4 overflow-hidden`}
    >
      {/* Top Preview Toolbar Bento Tile */}
      <div className="bento-tile px-4 py-2.5 flex items-center justify-between gap-3 shrink-0 !rounded-[20px]">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="text-xs font-extrabold tracking-tight shrink-0"
            style={{ color: 'var(--bento-ink)' }}
          >
            {t('previewTitle')}
          </span>

          {studio.mode === 'single' && aspectRatio && (
            <span
              className="text-[11px] font-bold tabular-nums px-2.5 py-1 rounded-full shrink-0"
              style={{
                backgroundColor: 'var(--bento-subtle)',
                color: 'var(--bento-ink-secondary)',
              }}
            >
              {aspectRatio} · {studio.cardWidth}px
            </span>
          )}

          {studio.mode === 'split' && activeSlides && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex items-center gap-1 shrink-0">
                <span
                  className="text-[11px] font-extrabold tabular-nums px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'var(--bento-ink)',
                    color: 'var(--bento-card)',
                  }}
                >
                  {String(studio.activeSlideIndex + 1).padStart(2, '0')}
                </span>
                <span
                  className="text-[11px] font-bold tabular-nums"
                  style={{ color: 'var(--bento-ink-muted)' }}
                >
                  / {String(activeSlides.length).padStart(2, '0')}
                </span>
              </div>

              {/* Bento Style Progress Dots */}
              <div className="hidden sm:flex items-center gap-1">
                {activeSlides.map((_, idx) => {
                  const active = idx === studio.activeSlideIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => studio.setActiveSlideIndex(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className="h-1.5 rounded-full transition-all cursor-pointer"
                      style={{
                        width: active ? 20 : 6,
                        backgroundColor: active
                          ? 'var(--bento-accent)'
                          : 'var(--bento-subtle-hover)',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {exportStatus && (
            <span
              className="text-xs font-bold px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: 'var(--bento-accent-soft)',
                color: 'var(--bento-accent)',
              }}
            >
              {exportStatus}
            </span>
          )}

          {studio.mode === 'single' && hasSingle && (
            <>
              <button
                type="button"
                disabled={exporting || studio.isGenerating}
                onClick={() => handleExportSingle('hd')}
                className="bento-surface-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Download size={13} strokeWidth={2.3} />
                <span>{t('exportHd')}</span>
              </button>
              <button
                type="button"
                disabled={exporting || studio.isGenerating}
                onClick={() => handleExportSingle('ultra')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] text-xs font-bold text-white cursor-pointer transition-all hover:brightness-105 disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--bento-accent)',
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.24)',
                }}
              >
                <Download size={13} strokeWidth={2.3} />
                <span>{t('exportUltra')}</span>
              </button>
            </>
          )}

          {studio.mode === 'split' && hasSplit && (
            <>
              <button
                type="button"
                disabled={exporting || studio.isGenerating}
                onClick={handleExportCurrentSlide}
                className="bento-surface-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Download size={13} strokeWidth={2.3} />
                <span>{t('exportCurrent')}</span>
              </button>
              <button
                type="button"
                disabled={exporting || studio.isGenerating}
                onClick={handleExportAllSlides}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] text-xs font-bold text-white cursor-pointer transition-all hover:brightness-105 disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--bento-accent)',
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.24)',
                }}
              >
                <Download size={13} strokeWidth={2.3} />
                <span>{t('exportAll')}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Scrollable Bento Studio Stage */}
      <div
        className="flex-1 overflow-auto rounded-[24px] p-6 flex flex-col items-center relative"
        style={{ backgroundColor: 'var(--bento-stage-mat)' }}
      >
        {/* Streaming Progress Overlay */}
        {studio.isGenerating && (
          <div className="bento-tile w-full max-w-xl mb-5 p-5">
            <div
              className="flex items-center gap-2 text-xs font-extrabold mb-3"
              style={{ color: 'var(--bento-accent)' }}
            >
              <span
                className="w-7 h-7 rounded-[10px] flex items-center justify-center"
                style={{ backgroundColor: 'var(--bento-accent-soft)' }}
              >
                <Loader2 size={15} className="animate-spin" />
              </span>
              <span>{t('generating')}</span>
            </div>
            {studio.streamPreview && (
              <pre
                ref={streamBoxRef}
                className="text-[11px] font-mono max-h-28 overflow-auto whitespace-pre-wrap break-all p-3 rounded-[14px] m-0"
                style={{
                  backgroundColor: 'var(--bento-subtle)',
                  color: 'var(--bento-ink-secondary)',
                }}
              >
                {studio.streamPreview}
              </pre>
            )}
          </div>
        )}

        {/* Empty State Bento Card */}
        {!studio.isGenerating && !hasContent && (
          <div className="bento-tile my-auto flex flex-col items-center text-center max-w-sm p-8">
            <div
              className="grid grid-cols-2 gap-1.5 p-2.5 rounded-[18px] mb-5"
              style={{ backgroundColor: 'var(--bento-subtle)' }}
            >
              <span className="w-6 h-6 rounded-[7px] bg-white shadow-xs" />
              <span
                className="w-6 h-6 rounded-[7px]"
                style={{ backgroundColor: 'var(--bento-subtle-hover)' }}
              />
              <span
                className="w-6 h-6 rounded-[7px]"
                style={{ backgroundColor: 'var(--bento-ink)' }}
              />
              <span
                className="w-6 h-6 rounded-[7px]"
                style={{ backgroundColor: 'var(--bento-accent)' }}
              />
            </div>
            <h2
              className="text-base font-extrabold tracking-tight mb-2"
              style={{ color: 'var(--bento-ink)' }}
            >
              {studio.mode === 'single' ? t('emptySingleTitle') : t('emptySplitTitle')}
            </h2>
            <p
              className="text-xs leading-relaxed mb-5"
              style={{ color: 'var(--bento-ink-muted)' }}
            >
              {t('emptyDesc')}
            </p>
            <button
              type="button"
              onClick={studio.loadSampleData}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[14px] text-xs font-bold text-white cursor-pointer transition-all hover:brightness-105"
              style={{
                backgroundColor: 'var(--bento-accent)',
                boxShadow: '0 6px 16px rgba(37, 99, 235, 0.24)',
              }}
            >
              <Sparkles size={14} />
              <span>{t('loadDemo')}</span>
            </button>
          </div>
        )}

        {/* SINGLE PAGE VIEW */}
        {studio.mode === 'single' && hasSingle && (
          <div className="flex flex-col items-center w-full">
            <div
              className="inline-flex items-center gap-2.5 text-[11px] font-medium px-3.5 py-1.5 rounded-full mb-4"
              style={{
                backgroundColor: 'var(--bento-card)',
                color: 'var(--bento-ink-muted)',
                boxShadow: 'var(--bento-shadow-sm)',
              }}
            >
              <span>{t('hintInlineEdit')}</span>
              <span>·</span>
              <span>{t('hintDragWidth')}</span>
            </div>

            <div className="relative flex items-stretch" style={{ width: studio.cardWidth, maxWidth: '100%' }}>
              <div
                ref={singleCardRef}
                className="w-full"
                style={{
                  borderRadius: studio.singleTemplateId === 'bento' ? 28 : 20,
                  boxShadow: '0 16px 40px rgba(17, 24, 39, 0.08), 0 2px 8px rgba(17, 24, 39, 0.04)',
                }}
              >
                {isAiSingle && studio.aiSingleDesign ? (
                  <AiSingleCanvas
                    design={studio.aiSingleDesign}
                    onFieldChange={studio.patchAiSingleField}
                    onStyleChange={studio.patchAiSingleStyle}
                    onSectionChange={studio.patchAiSingleSection}
                    onTagChange={studio.patchAiSingleTag}
                  />
                ) : studio.singleDoc ? (
                  <SingleCardCanvas
                    templateId={studio.singleTemplateId}
                    doc={studio.singleDoc}
                    palette={palette}
                    handlers={{
                      onFieldChange: studio.patchSingleField,
                      onStyleChange: studio.patchSingleStyle,
                      onSectionChange: studio.patchSingleSection,
                      onTagChange: studio.patchSingleTag,
                      onReorderSections: studio.reorderSingleSections,
                    }}
                  />
                ) : null}
              </div>

              {/* Right-Edge Drag Width Resizer */}
              <div
                onMouseDown={startWidthResize}
                title={t('hintDragWidth')}
                className="hidden sm:flex items-center justify-center w-5 -mr-6 ml-1.5 cursor-col-resize group"
              >
                <div
                  className="w-1.5 h-16 rounded-full transition-all group-hover:scale-y-125"
                  style={{ backgroundColor: 'var(--bento-ink-muted)', opacity: 0.45 }}
                />
              </div>
            </div>

            {!isAiSingle && studio.singleDoc && (
              <button
                type="button"
                onClick={studio.addSingleSection}
                className="bento-tile mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 !rounded-[16px] text-xs font-bold cursor-pointer hover:-translate-y-0.5"
                style={{ color: 'var(--bento-ink)' }}
              >
                <Plus size={14} strokeWidth={2.5} style={{ color: 'var(--bento-accent)' }} />
                <span>{t('addSection')}</span>
              </button>
            )}
          </div>
        )}

        {/* SPLIT CAROUSEL VIEW */}
        {studio.mode === 'split' && hasSplit && activeSlides && (
          <div className="flex flex-col items-center gap-5 w-full">
            {/* Active Slide Stage + Prev/Next Buttons */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                disabled={studio.activeSlideIndex === 0}
                onClick={() => studio.setActiveSlideIndex(Math.max(0, studio.activeSlideIndex - 1))}
                className="bento-tile w-10 h-10 !rounded-full flex items-center justify-center cursor-pointer disabled:opacity-30 hover:-translate-y-0.5"
                style={{ color: 'var(--bento-ink)' }}
              >
                <ChevronLeft size={18} strokeWidth={2.4} />
              </button>

              <div
                className="overflow-hidden"
                style={{
                  borderRadius: 24,
                  boxShadow: '0 20px 48px rgba(17, 24, 39, 0.10), 0 4px 12px rgba(17, 24, 39, 0.05)',
                }}
              >
                {renderSlideCard(studio.activeSlideIndex, true)}
              </div>

              <button
                type="button"
                disabled={studio.activeSlideIndex >= activeSlides.length - 1}
                onClick={() =>
                  studio.setActiveSlideIndex(
                    Math.min(activeSlides.length - 1, studio.activeSlideIndex + 1)
                  )
                }
                className="bento-tile w-10 h-10 !rounded-full flex items-center justify-center cursor-pointer disabled:opacity-30 hover:-translate-y-0.5"
                style={{ color: 'var(--bento-ink)' }}
              >
                <ChevronRight size={18} strokeWidth={2.4} />
              </button>
            </div>

            {/* Slide Filmstrip Bento Dock */}
            <div className="bento-tile flex flex-col items-center gap-3 p-4 max-w-full">
              <div className="flex items-center gap-2.5 overflow-x-auto max-w-full pb-1 px-0.5">
                {activeSlides.map((slide, idx) => {
                  const selected = idx === studio.activeSlideIndex;
                  const typeLabel =
                    slide.type === 'cover'
                      ? t('slideCover')
                      : slide.type === 'end'
                        ? t('slideEnd')
                        : `${t('slideContent')} ${idx}`;
                  return (
                    <div
                      key={idx}
                      draggable
                      onDragStart={() => setDragSlideFrom(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragSlideFrom !== null && dragSlideFrom !== idx) {
                          studio.reorderSlides(dragSlideFrom, idx);
                        }
                        setDragSlideFrom(null);
                      }}
                      onClick={() => studio.setActiveSlideIndex(idx)}
                      className="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 group"
                    >
                      <div
                        className="w-[64px] h-[85px] rounded-[12px] overflow-hidden relative transition-all"
                        style={{
                          boxShadow: selected
                            ? '0 0 0 2.5px var(--bento-accent), 0 6px 14px rgba(37, 99, 235, 0.18)'
                            : '0 2px 6px rgba(17, 24, 39, 0.08)',
                          transform: selected ? 'translateY(-2px)' : undefined,
                        }}
                      >
                        <div
                          style={{
                            width: 420,
                            height: 560,
                            transform: 'scale(0.1524)',
                            transformOrigin: 'top left',
                            pointerEvents: 'none',
                          }}
                        >
                          {renderSlideCard(idx, false)}
                        </div>
                      </div>
                      <span
                        className="text-[10px] font-bold flex items-center gap-0.5 tabular-nums"
                        style={{
                          color: selected ? 'var(--bento-accent)' : 'var(--bento-ink-muted)',
                        }}
                      >
                        <GripHorizontal size={10} className="opacity-45" />
                        {typeLabel}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={studio.addContentSlide}
                  className="bento-surface-chip inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] font-bold cursor-pointer"
                >
                  <Plus size={13} strokeWidth={2.5} style={{ color: 'var(--bento-accent)' }} />
                  <span>{t('addSlide')}</span>
                </button>
                {activeSlides.length > 2 && (
                  <button
                    type="button"
                    onClick={() => studio.removeSlide(studio.activeSlideIndex)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] font-bold cursor-pointer text-rose-500 transition-colors hover:bg-rose-500/15"
                    style={{ backgroundColor: 'rgba(244, 63, 94, 0.08)' }}
                  >
                    <Trash2 size={13} strokeWidth={2.3} />
                    <span>{t('deleteSlide')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Off-screen high-resolution export mount for all slides */}
            <div
              aria-hidden="true"
              style={{
                position: 'fixed',
                left: -99999,
                top: 0,
                pointerEvents: 'none',
              }}
            >
              {activeSlides.map((_, idx) => (
                <div
                  key={idx}
                  ref={(el) => {
                    slideExportRefs.current[idx] = el;
                  }}
                  style={{ width: 420, height: 560 }}
                >
                  {renderSlideCard(idx, false)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Copy, Download, Check, LayoutGrid, Rows3 } from 'lucide-react';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import { ASPECT_RATIOS, findCardTemplate } from '@/config/cardTemplates';
import {
  expandBlocksForPagination,
  extractMarkdownTitle,
  mergeAdjacentLists,
  parseMarkdownBlocks,
  splitManualSections,
  type MdBlock,
} from '@/lib/markdownParser';
import {
  copyCardNodeToClipboard,
  exportCardBatch,
  exportCardNode,
  sanitizeFilename,
} from '@/lib/imageExporter';
import { CardRenderer } from './CardRenderer';
import {
  estimatePageBodyBudget,
  getCardMetrics,
  renderCardBlock,
} from './cardLayout';

function getCardHeadingLabel(blocks: MdBlock[], idx: number, isPaginated: boolean): string {
  for (const b of blocks) {
    if (b.type === 'h1' || b.type === 'h2' || b.type === 'h3') {
      const txt = b.nodes.map((n) => n.value).join('').trim();
      if (txt) return txt.slice(0, 14);
    }
  }
  if (!isPaginated) return '长图文卡片';
  return idx === 0 ? '封面卡片' : '卡片正文';
}

interface PreviewCanvasProps {
  registerExportHandler: (fn: () => Promise<void>) => void;
  onBusyChange: (busy: boolean) => void;
  onToast: (msg: string) => void;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({
  registerExportHandler,
  onBusyChange,
  onToast,
}) => {
  const store = useCardStudioStore();
  const template = findCardTemplate(store.templateId);
  const isPaginated = store.customize.pageMode === 'paginated';
  const metrics = useMemo(
    () => getCardMetrics(template, store.customize),
    [template, store.customize]
  );

  const manualSections = useMemo(() => {
    const rawSections = splitManualSections(store.markdown, isPaginated);
    return rawSections.map((sec) => parseMarkdownBlocks(sec));
  }, [store.markdown, isPaginated]);

  const expandedSections = useMemo(
    () => manualSections.map((blocks) => expandBlocksForPagination(blocks)),
    [manualSections]
  );

  const measureRef = useRef<HTMLDivElement | null>(null);
  const [autoPages, setAutoPages] = useState<MdBlock[][] | null>(null);
  const [boardLayout, setBoardLayout] = useState<'grid' | 'stack'>('grid');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (!isPaginated) return;

    const rafId = window.requestAnimationFrame(() => {
      const container = measureRef.current;
      if (!container) return;

      const sectionNodes = Array.from(
        container.querySelectorAll<HTMLElement>('[data-measure-section]')
      );

      const packedPages: MdBlock[][] = [];

      expandedSections.forEach((blocks, sIdx) => {
        if (blocks.length === 0) {
          packedPages.push([]);
          return;
        }

        const secEl = sectionNodes[sIdx];
        const itemNodes = secEl
          ? Array.from(secEl.querySelectorAll<HTMLElement>('[data-measure-item]'))
          : [];

        let currentPage: MdBlock[] = [];
        let currentHeight = 0;
        let pageBudget = estimatePageBodyBudget(
          template,
          store.customize,
          store.widgets,
          packedPages.length
        );

        blocks.forEach((block, bIdx) => {
          const el = itemNodes[bIdx];
          const rectH = el ? el.getBoundingClientRect().height : 28;
          const style = el ? window.getComputedStyle(el) : null;
          const marginTop = style ? parseFloat(style.marginTop) || 0 : 0;
          const marginBottom = style ? parseFloat(style.marginBottom) || 0 : 0;
          const prev = currentPage[currentPage.length - 1];
          const isContinuingList =
            (block.type === 'ul' && prev?.type === 'ul') ||
            (block.type === 'ol' && prev?.type === 'ol');
          const blockHeight = isContinuingList
            ? Math.max(18, rectH - metrics.blockGap * 0.55)
            : rectH + marginTop + marginBottom;

          if (currentPage.length > 0 && currentHeight + blockHeight > pageBudget) {
            packedPages.push(mergeAdjacentLists(currentPage));
            currentPage = [block];
            currentHeight = rectH + marginBottom;
            pageBudget = estimatePageBodyBudget(
              template,
              store.customize,
              store.widgets,
              packedPages.length
            );
          } else {
            currentPage.push(block);
            currentHeight += blockHeight;
          }
        });

        if (currentPage.length > 0) {
          packedPages.push(mergeAdjacentLists(currentPage));
        }
      });

      setAutoPages(packedPages.length > 0 ? packedPages : [[]]);
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [
    isPaginated,
    expandedSections,
    template,
    store.customize,
    store.widgets,
    metrics.blockGap,
  ]);

  const pages: MdBlock[][] = useMemo(
    () => (isPaginated ? (autoPages ?? manualSections) : [manualSections[0] ?? []]),
    [isPaginated, autoPages, manualSections]
  );

  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    cardRefs.current.length = pages.length;
  }, [pages.length]);

  const handleGlobalExport = useCallback(async () => {
    onBusyChange(true);
    try {
      const base = sanitizeFilename(extractMarkdownTitle(store.markdown));
      if (store.exportSettings.scope === 'current' || pages.length === 1) {
        const idx = Math.min(store.activePageIndex, pages.length - 1);
        const node = cardRefs.current[idx];
        if (node) {
          await exportCardNode(
            node,
            base,
            store.exportSettings.format,
            store.exportSettings.resolution
          );
        }
      } else {
        await exportCardBatch(
          cardRefs.current.slice(0, pages.length),
          base,
          store.exportSettings.format,
          store.exportSettings.resolution,
          (cur, tot) => onToast(`正在导出 ${cur}/${tot}...`)
        );
      }
      onToast('导出完成');
    } catch {
      onToast('导出失败');
    } finally {
      onBusyChange(false);
    }
  }, [
    onBusyChange,
    onToast,
    pages.length,
    store.activePageIndex,
    store.exportSettings.format,
    store.exportSettings.resolution,
    store.exportSettings.scope,
    store.markdown,
  ]);

  useEffect(() => {
    registerExportHandler(handleGlobalExport);
  }, [registerExportHandler, handleGlobalExport]);

  const handleCopySingle = async (idx: number) => {
    const node = cardRefs.current[idx];
    if (!node) return;
    try {
      await copyCardNodeToClipboard(node, store.exportSettings.resolution);
      setCopiedIdx(idx);
      onToast('已复制卡片图片到剪贴板');
      window.setTimeout(() => setCopiedIdx(null), 1600);
    } catch (err) {
      onToast(err instanceof Error ? err.message : '复制失败，请使用下载');
    }
  };

  const handleDownloadSingle = async (idx: number) => {
    const node = cardRefs.current[idx];
    if (!node) return;
    onBusyChange(true);
    try {
      const base = sanitizeFilename(extractMarkdownTitle(store.markdown));
      const suffix = pages.length > 1 ? `_${String(idx + 1).padStart(2, '0')}` : '';
      await exportCardNode(
        node,
        `${base}${suffix}`,
        store.exportSettings.format,
        store.exportSettings.resolution
      );
      onToast('导出成功');
    } catch {
      onToast('导出失败');
    } finally {
      onBusyChange(false);
    }
  };

  const ratioSpec =
    ASPECT_RATIOS.find((r) => r.id === store.customize.aspectRatio) ?? ASPECT_RATIOS[1];
  const isGridOverview = isPaginated && pages.length > 1 && boardLayout === 'grid';
  const previewScale = isGridOverview ? 0.72 : 1;
  const scaledWidth = Math.round(metrics.cardWidth * previewScale);
  const scaledHeight = metrics.cardHeight
    ? Math.round(metrics.cardHeight * previewScale)
    : undefined;

  return (
    <main className="flex-1 min-w-0 h-full flex flex-col glass-panel rounded-[20px] overflow-hidden relative">
      {/* Hidden Measurement Container for Exact Auto-Pagination */}
      {isPaginated && (
        <div
          ref={measureRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: -99999,
            top: 0,
            width: metrics.innerContentWidth,
            fontFamily: metrics.bodyFont,
            textAlign: store.customize.textAlign,
            visibility: 'hidden',
            pointerEvents: 'none',
          }}
        >
          {expandedSections.map((blocks, sIdx) => (
            <div key={sIdx} data-measure-section={sIdx}>
              {blocks.map((block, bIdx) => (
                <div key={bIdx} data-measure-item={bIdx} style={{ display: 'flow-root' }}>
                  {renderCardBlock(block, bIdx, template, store.customize, metrics)}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Unified Single-Line 52px Gallery Stage Header */}
      <div className="h-[52px] px-4 border-b border-slate-900/[0.06] flex items-center justify-between gap-2.5 shrink-0 bg-white/45">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => store.setActiveTab('template')}
            className="btn-glass h-7 px-2.5 rounded-full inline-flex items-center gap-1.5 text-[11.5px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0 shadow-inner"
              style={{ background: template.outerBg }}
            />
            <span>{template.name}</span>
          </button>

          <span className="px-2.5 py-0.5 rounded-full lime-banner text-[11px] font-semibold tabular-nums whitespace-nowrap shrink-0">
            {isPaginated
              ? `${store.customize.aspectRatio} · ${pages.length} 页`
              : '整页长图'}
          </span>

          <span className="hidden 2xl:inline text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
            {isPaginated ? `${ratioSpec.width}×${ratioSpec.height}px` : '440px 宽'} ·{' '}
            {store.exportSettings.format.toUpperCase()}
          </span>
        </div>

        {/* Right: Quick Page Mode & Board Layout Switchers */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="segmented-track inline-flex items-center p-[3px] rounded-full gap-0.5">
            <button
              type="button"
              onClick={() => store.updateCustomize({ pageMode: 'single' })}
              className={`px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer ${
                !isPaginated
                  ? 'btn-obsidian font-semibold'
                  : 'text-slate-600 hover:text-[#111318] hover:bg-white/60 font-medium'
              }`}
            >
              整页
            </button>
            <button
              type="button"
              onClick={() => store.updateCustomize({ pageMode: 'paginated' })}
              className={`px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer ${
                isPaginated
                  ? 'btn-obsidian font-semibold'
                  : 'text-slate-600 hover:text-[#111318] hover:bg-white/60 font-medium'
              }`}
            >
              分页
            </button>
          </div>

          {isPaginated && pages.length > 1 && (
            <div className="inline-flex items-center p-[3px] rounded-full segmented-track gap-0.5">
              <button
                type="button"
                title="平铺总览（并排对比）"
                onClick={() => setBoardLayout('grid')}
                className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  boardLayout === 'grid'
                    ? 'bg-white text-[#111318] shadow-[0_1px_3px_rgba(15,23,42,0.14)]'
                    : 'text-slate-500 hover:text-[#111318]'
                }`}
              >
                <LayoutGrid size={12} />
              </button>
              <button
                type="button"
                title="100% 单列精看"
                onClick={() => setBoardLayout('stack')}
                className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  boardLayout === 'stack'
                    ? 'bg-white text-[#111318] shadow-[0_1px_3px_rgba(15,23,42,0.14)]'
                    : 'text-slate-500 hover:text-[#111318]'
                }`}
              >
                <Rows3 size={12} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Architectural Dot-Matrix Frosted Artboard Stage */}
      <div className="flex-1 overflow-auto glass-stage-dots px-6 pb-14 pt-6">
        <div
          className={
            isGridOverview
              ? 'flex flex-wrap items-start justify-center gap-x-6 gap-y-8 max-w-full'
              : 'flex flex-col items-center gap-10 max-w-full'
          }
        >
          {pages.map((pageBlocks, idx) => {
            const safeActiveIndex = Math.min(store.activePageIndex, Math.max(0, pages.length - 1));
            const isSelected = safeActiveIndex === idx;
            const headingLabel = getCardHeadingLabel(pageBlocks, idx, isPaginated);
            return (
              <div
                key={idx}
                onClick={() => store.setActivePageIndex(idx)}
                className="flex flex-col items-center max-w-full group"
              >
                {/* Artboard Header: Numbered Obsidian Pill + Floating White Action Chips */}
                <div
                  className="flex items-center justify-between gap-2 mb-2.5 px-0.5"
                  style={{ width: scaledWidth, maxWidth: '100%' }}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`inline-flex items-center justify-center px-2 py-0.5 rounded-[7px] text-[11px] font-bold tabular-nums transition-colors shrink-0 ${
                        isSelected || pages.length === 1
                          ? 'bg-[#111318] text-white shadow-xs'
                          : 'bg-white/90 text-slate-500 border border-slate-900/[0.08] group-hover:bg-[#111318]/10'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[12.5px] font-semibold text-[#111318] tracking-tight truncate">
                      {headingLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      title="复制图片到剪贴板"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopySingle(idx);
                      }}
                      className="floating-pill h-7 px-2.5 rounded-full text-[11px] font-medium text-[#111318] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check size={11.5} className="text-emerald-500" />
                          <span>已复制</span>
                        </>
                      ) : (
                        <>
                          <Copy size={11} />
                          <span>复制</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      title="下载此卡片"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadSingle(idx);
                      }}
                      className="floating-pill w-7 h-7 rounded-full text-[#111318] flex items-center justify-center cursor-pointer"
                    >
                      <Download size={11.5} />
                    </button>
                  </div>
                </div>

                {/* Elevated Artboard Card Frame (Scaled visually in Grid View, 100% unscaled inside ref for crisp export) */}
                <div
                  className={`rounded-[18px] overflow-hidden transition-all duration-200 artboard-frame ${
                    pages.length > 1 && isSelected
                      ? 'ring-2 ring-[#111318]/80 ring-offset-2 ring-offset-white/60'
                      : 'hover:-translate-y-0.5'
                  }`}
                  style={{
                    width: scaledWidth,
                    height: scaledHeight,
                  }}
                >
                  <div
                    style={{
                      width: metrics.cardWidth,
                      height: metrics.cardHeight,
                      transform: previewScale < 1 ? `scale(${previewScale})` : undefined,
                      transformOrigin: 'top left',
                    }}
                  >
                    <div
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                    >
                      <CardRenderer
                        blocks={pageBlocks}
                        template={template}
                        customize={store.customize}
                        widgets={store.widgets}
                        pageIndex={idx}
                        totalPages={pages.length}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
};

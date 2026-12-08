import type { CSSProperties } from 'react';
import type { ColorPalette, SingleCardDocument, TextOffsetStyle } from '@/types/studio';
import { getSingleBlueprint } from './singleBlueprints';
import { EditableTagChip, InlineEditable } from '@/components/editor/InlineEditable';
import { EmojiBadgeEditor } from '@/components/editor/EmojiBadgeEditor';
import { SortableBlock } from '@/components/editor/SortableBlock';

export interface SingleCardHandlers {
  onFieldChange?: (field: 'title' | 'lead' | 'tip' | 'emoji' | 'category', value: string) => void;
  onStyleChange?: (field: 'emojiStyle' | 'titleStyle' | 'leadStyle' | 'tipStyle', style: TextOffsetStyle) => void;
  onSectionChange?: (index: number, field: 'heading' | 'text', value: string) => void;
  onTagChange?: (index: number, value: string) => void;
  onReorderSections?: (fromIndex: number, toIndex: number) => void;
}

interface SingleCardCanvasProps {
  templateId: string;
  doc: SingleCardDocument;
  palette: ColorPalette;
  handlers?: SingleCardHandlers;
}

export function SingleCardCanvas({
  templateId,
  doc,
  palette,
  handlers,
}: SingleCardCanvasProps) {
  const bp = getSingleBlueprint(templateId);
  const accent = bp.resolveAccent(palette);
  const sections = doc.sections;

  // =========================================================================
  // 1. BENTO GRID (便当格)
  // =========================================================================
  if (bp.id === 'bento') {
    const bentoShadow = '0 1px 2px rgba(17,24,39,0.03), 0 6px 20px rgba(17,24,39,0.035)';
    const isOddCount = sections.length % 2 === 1;

    return (
      <div
        style={{
          background: '#F4F4F5',
          borderRadius: 28,
          padding: 20,
          fontFamily: bp.fontFamily,
          color: '#111827',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ background: '#111827', color: '#FFFFFF', fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 999, letterSpacing: '0.04em' }}>
              {String(sections.length).padStart(2, '0')}
            </span>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF' }}>/ {bp.labelTag}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: 999, background: '#D4D4D8' }} />
            <span style={{ width: 6, height: 6, borderRadius: 999, background: '#D4D4D8' }} />
            <span style={{ width: 18, height: 6, borderRadius: 999, background: accent }} />
            <span style={{ width: 6, height: 6, borderRadius: 999, background: '#D4D4D8' }} />
          </div>
        </div>

        <div style={{ background: '#FFFFFF', borderRadius: 24, padding: '24px 24px 22px', boxShadow: bentoShadow }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ background: `${accent}14`, color: accent, fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 999 }}>
                <InlineEditable value={doc.category || 'Bento Grid'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 11, fontWeight: 700, color: accent }} />
              </span>
              <EmojiBadgeEditor emoji={doc.emoji || '🍱'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '20px', ...doc.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 12px)', gap: 4, padding: 5, borderRadius: 10, background: '#F4F4F5', flexShrink: 0 }}>
              <span style={{ width: 12, height: 12, borderRadius: 4, background: '#FFFFFF' }} />
              <span style={{ width: 12, height: 12, borderRadius: 4, background: '#E4E4E7' }} />
              <span style={{ width: 12, height: 12, borderRadius: 4, background: '#111827' }} />
              <span style={{ width: 12, height: 12, borderRadius: 4, background: accent }} />
            </div>
          </div>
          <InlineEditable value={doc.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block style={{ fontSize: 25, fontWeight: 900, lineHeight: 1.25, color: '#111827', letterSpacing: '-0.02em' }} />
        </div>

        {doc.lead && (
          <div style={{ background: accent, color: '#FFFFFF', borderRadius: 24, padding: '20px 22px', boxShadow: `0 8px 24px ${accent}33` }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', opacity: 0.78, marginBottom: 8 }}>CORE INSIGHT</div>
            <InlineEditable value={doc.lead} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('lead', v) : undefined} darkSurface block style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.65, color: '#FFFFFF' }} />
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
          {sections.map((sec, idx) => {
            const spanFull = isOddCount && idx === sections.length - 1;
            return (
              <SortableBlock
                key={idx}
                index={idx}
                onReorder={handlers?.onReorderSections}
                accentColor={accent}
                style={{
                  gridColumn: spanFull ? 'span 2 / span 2' : undefined,
                  background: '#FFFFFF',
                  borderRadius: 22,
                  padding: '18px 18px 20px',
                  boxShadow: bentoShadow,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <span style={{ alignSelf: 'flex-start', fontSize: 11, fontWeight: 800, color: accent, background: `${accent}12`, padding: '2px 9px', borderRadius: 999, fontVariantNumeric: 'tabular-nums' }}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <InlineEditable value={sec.heading} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'heading', v) : undefined} block style={{ fontSize: 14.5, fontWeight: 800, lineHeight: 1.38, color: '#111827' }} />
                <InlineEditable value={sec.text} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'text', v) : undefined} block style={{ fontSize: 12.5, lineHeight: 1.68, color: '#4B5563' }} />
              </SortableBlock>
            );
          })}
        </div>

        {doc.tip && (
          <div style={{ background: '#111827', color: '#FFFFFF', borderRadius: 24, padding: '20px 22px', boxShadow: bentoShadow }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.65)', marginBottom: 8 }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, background: accent }} />
              <span>KEY TAKEAWAY</span>
            </div>
            <InlineEditable value={doc.tip} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('tip', v) : undefined} darkSurface block style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.65, color: '#FFFFFF' }} />
          </div>
        )}

        {doc.tags.length > 0 && (
          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: '12px 16px', boxShadow: bentoShadow, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {doc.tags.map((tag, idx) => (
              <EditableTagChip key={idx} text={tag} color="#111827" background="#F4F4F5" borderRadius={999} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. APPLE iOS MEMO (苹果备忘录长图)
  // =========================================================================
  if (bp.id === 'memo') {
    const memoAmber = '#D99B00';
    return (
      <div
        style={{
          backgroundColor: '#FFFDF7',
          backgroundImage: 'radial-gradient(rgba(180,155,100,0.14) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
          borderRadius: 24,
          overflow: 'hidden',
          fontFamily: bp.fontFamily,
          color: '#1C1917',
        }}
      >
        <div style={{ padding: '16px 22px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(217,155,0,0.16)', background: 'rgba(255,253,247,0.95)' }}>
          <span style={{ color: memoAmber, fontSize: 14, fontWeight: 600 }}>‹ 备忘录</span>
          <span style={{ fontSize: 11, color: '#A8A29E' }}>今天 10:28 · iCloud</span>
          <span style={{ color: memoAmber, fontSize: 14, fontWeight: 600 }}>完成</span>
        </div>

        <div style={{ padding: '24px 28px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <EmojiBadgeEditor emoji={doc.emoji || '📝'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '26px', ...doc.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
            <span style={{ fontSize: 11.5, fontWeight: 700, color: '#92400E', background: '#FEF08A', padding: '3px 10px', borderRadius: 6 }}>
              <InlineEditable value={doc.category || '置顶笔记'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 11.5, fontWeight: 700, color: '#92400E' }} />
            </span>
          </div>

          <InlineEditable value={doc.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block style={{ fontSize: 25, fontWeight: 900, lineHeight: 1.38, color: '#1C1917', background: 'linear-gradient(transparent 64%, rgba(254,240,138,0.85) 64%)', marginBottom: 16 }} />

          {doc.lead && (
            <div style={{ paddingLeft: 14, borderLeft: `3px solid ${memoAmber}`, marginBottom: 22 }}>
              <InlineEditable value={doc.lead} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('lead', v) : undefined} block style={{ fontSize: 14, lineHeight: 1.75, color: '#57534E' }} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {sections.map((sec, idx) => (
              <SortableBlock
                key={idx}
                index={idx}
                onReorder={handlers?.onReorderSections}
                accentColor={memoAmber}
                style={{ paddingBottom: 14, borderBottom: '1px dashed rgba(180,155,100,0.28)' }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <span style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${memoAmber}`, color: memoAmber, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, flexShrink: 0, marginTop: 3 }}>
                    ✓
                  </span>
                  <div style={{ flex: 1 }}>
                    <InlineEditable value={sec.heading} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'heading', v) : undefined} block style={{ fontSize: 15.5, fontWeight: 800, lineHeight: 1.4, color: '#1C1917', marginBottom: 6 }} />
                    <InlineEditable value={sec.text} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'text', v) : undefined} block style={{ fontSize: 13.5, lineHeight: 1.8, color: '#44403C' }} />
                  </div>
                </div>
              </SortableBlock>
            ))}
          </div>

          {doc.tip && (
            <div style={{ marginTop: 18, background: '#FEF9C3', borderRadius: 12, padding: '14px 16px' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#A16207', marginBottom: 4 }}>✦ 备忘总结</div>
              <InlineEditable value={doc.tip} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('tip', v) : undefined} block style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.65, color: '#713F12' }} />
            </div>
          )}

          {doc.tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 18 }}>
              {doc.tags.map((tag, idx) => (
                <EditableTagChip key={idx} text={tag} color="#92400E" background="#FEF3C7" borderRadius={8} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: '12px 24px 14px', borderTop: '1px solid rgba(217,155,0,0.16)', display: 'flex', justifyContent: 'space-between', color: memoAmber, fontSize: 12, fontWeight: 600, background: 'rgba(255,253,247,0.95)' }}>
          <span>☑ 清单</span>
          <span>📷 扫描</span>
          <span>✎ 新建备忘录</span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. STICKY NOTE & WASHI TAPE (便利贴拼贴长图)
  // =========================================================================
  if (bp.id === 'sticky') {
    const noteColors = ['#FEF9C3', '#E0F2FE', '#FCE7F3', '#DCFCE7'];
    return (
      <div
        style={{
          backgroundColor: '#F3EFE6',
          backgroundImage: 'linear-gradient(to right, rgba(120,113,108,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,113,108,0.09) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          borderRadius: 20,
          padding: '28px 24px 24px',
          fontFamily: bp.fontFamily,
          color: '#292524',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {/* Top Hero Sticky Note with Washi Tape */}
        <div style={{ position: 'relative', background: '#FEF9C3', borderRadius: 4, padding: '28px 24px 22px', boxShadow: '0 8px 22px rgba(120,90,30,0.12)' }}>
          <div style={{ position: 'absolute', top: -11, left: '50%', transform: 'translateX(-50%) rotate(-2deg)', width: 114, height: 24, background: `${accent}44`, borderLeft: '2px dotted rgba(255,255,255,0.65)', borderRight: '2px dotted rgba(255,255,255,0.65)', pointerEvents: 'none' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#FFFFFF', background: accent, padding: '3px 11px', borderRadius: 4, transform: 'rotate(-1.5deg)' }}>
              <InlineEditable value={doc.category || '干货便利贴'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} darkSurface style={{ fontSize: 11, fontWeight: 800, color: '#FFFFFF' }} />
            </span>
            <EmojiBadgeEditor emoji={doc.emoji || '🗒️'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '28px', ...doc.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
          </div>
          <InlineEditable value={doc.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block style={{ fontSize: 24, fontWeight: 900, lineHeight: 1.32, color: '#1C1917' }} />
          {doc.lead && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1.5px dashed rgba(120,113,108,0.28)' }}>
              <InlineEditable value={doc.lead} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('lead', v) : undefined} block style={{ fontSize: 13.5, lineHeight: 1.7, color: '#57534E' }} />
            </div>
          )}
        </div>

        {/* Stacked Pastel Sticky Slips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sections.map((sec, idx) => (
            <SortableBlock
              key={idx}
              index={idx}
              onReorder={handlers?.onReorderSections}
              accentColor={accent}
              style={{
                background: '#FFFFFF',
                borderRadius: 6,
                padding: '16px 18px',
                borderLeft: `5px solid ${accent}`,
                boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                transform: idx % 2 === 0 ? 'rotate(-0.4deg)' : 'rotate(0.4deg)',
              }}
            >
              <div style={{ display: 'inline-block', fontSize: 10.5, fontWeight: 800, background: noteColors[idx % noteColors.length], color: '#292524', padding: '2px 8px', borderRadius: 4, marginBottom: 8 }}>
                STICKY 0{idx + 1}
              </div>
              <InlineEditable value={sec.heading} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'heading', v) : undefined} block style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.4, color: '#1C1917', marginBottom: 6 }} />
              <InlineEditable value={sec.text} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'text', v) : undefined} block style={{ fontSize: 13.5, lineHeight: 1.72, color: '#44403C' }} />
            </SortableBlock>
          ))}
        </div>

        {doc.tip && (
          <div style={{ background: '#FEF9C3', padding: '14px 18px', borderRadius: 4, boxShadow: '0 4px 12px rgba(120,90,30,0.1)', transform: 'rotate(-0.5deg)' }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: accent, marginBottom: 4 }}>📌 别忘了</div>
            <InlineEditable value={doc.tip} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('tip', v) : undefined} block style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.65, color: '#292524' }} />
          </div>
        )}

        {doc.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {doc.tags.map((tag, idx) => (
              <EditableTagChip key={idx} text={tag} color="#292524" background="#FFFFFF" borderColor="rgba(120,113,108,0.25)" borderRadius={4} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. SPIRAL GRID NOTEBOOK (方格手账本长图)
  // =========================================================================
  if (bp.id === 'gridnote') {
    return (
      <div
        style={{
          backgroundColor: '#FAF9F5',
          backgroundImage: 'linear-gradient(to right, rgba(37,99,235,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,99,235,0.07) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          borderRadius: 16,
          overflow: 'hidden',
          position: 'relative',
          fontFamily: bp.fontFamily,
          color: '#111827',
        }}
      >
        <div style={{ height: 34, background: '#EAE6DD', display: 'flex', alignItems: 'center', justifyContent: 'space-evenly', padding: '0 24px', borderBottom: '1px solid #D6D1C6' }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <span style={{ width: 6, height: 13, borderRadius: 99, background: 'linear-gradient(90deg, #52525B, #A1A1AA, #3F3F46)' }} />
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#D6D1C6', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.25)' }} />
            </div>
          ))}
        </div>

        <div style={{ position: 'absolute', left: 34, top: 34, bottom: 0, width: 1.5, background: 'rgba(239, 68, 68, 0.25)', pointerEvents: 'none' }} />

        <div style={{ padding: '22px 26px 26px 50px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: accent, letterSpacing: '0.08em' }}>
              ✎ <InlineEditable value={doc.category || 'STUDY NOTE'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 11, fontWeight: 800, color: accent }} />
            </span>
            <EmojiBadgeEditor emoji={doc.emoji || '📓'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '24px', ...doc.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
          </div>

          <InlineEditable value={doc.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block style={{ fontSize: 25, fontWeight: 900, lineHeight: 1.38, color: '#111827', background: `linear-gradient(transparent 62%, ${accent}38 62%)`, marginBottom: 14 }} />

          {doc.lead && (
            <div style={{ background: 'rgba(255,255,255,0.85)', border: '1.5px dashed #A1A1AA', borderRadius: 10, padding: '12px 14px', marginBottom: 20 }}>
              <InlineEditable value={doc.lead} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('lead', v) : undefined} block style={{ fontSize: 13.5, lineHeight: 1.7, color: '#3F3F46' }} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {sections.map((sec, idx) => (
              <SortableBlock key={idx} index={idx} onReorder={handlers?.onReorderSections} accentColor={accent}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <span style={{ width: 24, height: 24, borderRadius: '50%', border: `2px solid ${accent}`, color: accent, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 900, flexShrink: 0, marginTop: 2 }}>
                    {idx + 1}
                  </span>
                  <div style={{ flex: 1 }}>
                    <InlineEditable value={sec.heading} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'heading', v) : undefined} block style={{ fontSize: 15.5, fontWeight: 900, lineHeight: 1.4, color: '#111827', background: `linear-gradient(transparent 66%, ${accent}2e 66%)`, marginBottom: 6 }} />
                    <InlineEditable value={sec.text} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'text', v) : undefined} block style={{ fontSize: 13.5, lineHeight: 1.82, color: '#27272A' }} />
                  </div>
                </div>
              </SortableBlock>
            ))}
          </div>

          {doc.tip && (
            <div style={{ marginTop: 20, padding: '14px 16px', background: 'rgba(255,255,255,0.9)', border: `1.5px dashed ${accent}`, borderRadius: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: accent, marginBottom: 4 }}>✎ 划重点总结</div>
              <InlineEditable value={doc.tip} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('tip', v) : undefined} block style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.65, color: '#18181B' }} />
            </div>
          )}

          {doc.tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 18 }}>
              {doc.tags.map((tag, idx) => (
                <EditableTagChip key={idx} text={tag} color={accent} background="#FFFFFF" borderColor={`${accent}66`} borderRadius={999} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. EDITORIAL MAGAZINE (杂志画报长图)
  // =========================================================================
  if (bp.id === 'magazine') {
    return (
      <div style={{ background: '#F7F4EE', borderRadius: 8, padding: '28px 30px 30px', fontFamily: bp.fontFamily, color: '#181410' }}>
        <div style={{ borderTop: '3px solid #181410', borderBottom: '1px solid #181410', padding: '7px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, letterSpacing: '2.5px', color: '#57534E', fontFamily: '"Inter", sans-serif', fontWeight: 700, marginBottom: 20 }}>
          <span>SPARKARD JOURNAL</span>
          <span><InlineEditable value={doc.category || 'EDITORIAL'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 10, letterSpacing: '2px', color: accent, fontWeight: 800 }} /></span>
        </div>

        <InlineEditable value={doc.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block style={{ fontSize: 28, fontWeight: 900, lineHeight: 1.3, color: '#181410', marginBottom: 16 }} />

        <div style={{ width: 44, height: 3, background: accent, marginBottom: 16 }} />

        {doc.lead && (
          <div style={{ marginBottom: 22, paddingLeft: 16, borderLeft: `2px solid ${accent}` }}>
            <InlineEditable value={doc.lead} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('lead', v) : undefined} block style={{ fontSize: 14.5, fontStyle: 'italic', lineHeight: 1.8, color: '#57534E' }} />
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {sections.map((sec, idx) => (
            <SortableBlock
              key={idx}
              index={idx}
              onReorder={handlers?.onReorderSections}
              accentColor={accent}
              style={{ paddingTop: idx === 0 ? 0 : 16, borderTop: idx === 0 ? 'none' : '0.75px solid rgba(24,20,16,0.16)' }}
            >
              <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '2px', color: accent, fontFamily: '"Inter", sans-serif', marginBottom: 6 }}>
                CHAPTER 0{idx + 1}
              </div>
              <InlineEditable value={sec.heading} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'heading', v) : undefined} block style={{ fontSize: 17, fontWeight: 900, lineHeight: 1.4, color: '#181410', marginBottom: 6 }} />
              <InlineEditable value={sec.text} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'text', v) : undefined} block style={{ fontSize: 14, lineHeight: 1.85, color: '#292524' }} />
            </SortableBlock>
          ))}
        </div>

        {doc.tip && (
          <div style={{ marginTop: 22, padding: '16px 18px', background: 'rgba(255,255,255,0.7)', borderTop: `2px solid ${accent}`, borderBottom: '1px solid rgba(24,20,16,0.16)' }}>
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '2px', color: accent, fontFamily: '"Inter", sans-serif', marginBottom: 6 }}>EDITOR&apos;S NOTE</div>
            <InlineEditable value={doc.tip} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('tip', v) : undefined} block style={{ fontSize: 13.5, fontStyle: 'italic', lineHeight: 1.75, color: '#44403C' }} />
          </div>
        )}

        {doc.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 18, fontFamily: '"Inter", sans-serif' }}>
            {doc.tags.map((tag, idx) => (
              <EditableTagChip key={idx} text={tag} color="#181410" background="transparent" borderColor="rgba(24,20,16,0.28)" borderRadius={2} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 6. CHAT BUBBLE UI (聊天对话长图)
  // =========================================================================
  if (bp.id === 'chat') {
    const avatar = (bg: string, label: string) => (
      <div style={{ width: 34, height: 34, borderRadius: 8, background: bg, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, flexShrink: 0 }}>
        {label}
      </div>
    );

    return (
      <div style={{ background: '#EDEDED', borderRadius: 22, overflow: 'hidden', fontFamily: bp.fontFamily, color: '#111827' }}>
        <div style={{ padding: '14px 18px', background: '#F7F7F7', borderBottom: '1px solid #E5E5E5', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 18, fontWeight: 600 }}>‹</span>
          <span style={{ fontSize: 14, fontWeight: 700 }}>{bp.labelTag}</span>
          <span style={{ fontSize: 14, fontWeight: 700 }}>•••</span>
        </div>

        <div style={{ padding: '18px 18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ alignSelf: 'center', fontSize: 10.5, color: '#71717A', background: 'rgba(0,0,0,0.06)', padding: '2px 10px', borderRadius: 6 }}>
            今天 10:28
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            {avatar('#111827', '问')}
            <div style={{ background: '#FFFFFF', borderRadius: '4px 16px 16px 16px', padding: '14px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: accent, marginBottom: 4 }}>
                <InlineEditable value={doc.category || '干货提问'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 11, fontWeight: 700, color: accent }} />
              </div>
              <InlineEditable value={doc.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block style={{ fontSize: 19, fontWeight: 900, lineHeight: 1.38, color: '#111827' }} />
            </div>
          </div>

          {doc.lead && (
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', gap: 10 }}>
              <div style={{ background: accent, color: '#FFFFFF', borderRadius: '16px 4px 16px 16px', padding: '12px 15px', maxWidth: '84%' }}>
                <InlineEditable value={doc.lead} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('lead', v) : undefined} darkSurface block style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.65, color: '#FFFFFF' }} />
              </div>
              {avatar(accent, doc.emoji || '✨')}
            </div>
          )}

          {sections.map((sec, idx) => {
            const isRight = idx % 2 === 1;
            return (
              <SortableBlock key={idx} index={idx} onReorder={handlers?.onReorderSections} accentColor={accent}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: isRight ? 'flex-end' : 'flex-start', gap: 10 }}>
                  {!isRight && avatar('#111827', `0${idx + 1}`)}
                  <div
                    style={{
                      background: isRight ? accent : '#FFFFFF',
                      color: isRight ? '#FFFFFF' : '#111827',
                      borderRadius: isRight ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                      padding: '13px 15px',
                      maxWidth: '84%',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    }}
                  >
                    <InlineEditable value={sec.heading} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'heading', v) : undefined} darkSurface={isRight} block style={{ fontSize: 14.5, fontWeight: 800, lineHeight: 1.4, color: isRight ? '#FFFFFF' : '#111827', marginBottom: 5 }} />
                    <InlineEditable value={sec.text} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'text', v) : undefined} darkSurface={isRight} block style={{ fontSize: 13, lineHeight: 1.7, color: isRight ? 'rgba(255,255,255,0.92)' : '#374151' }} />
                  </div>
                  {isRight && avatar(accent, `0${idx + 1}`)}
                </div>
              </SortableBlock>
            );
          })}

          {doc.tip && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              {avatar('#111827', '💡')}
              <div style={{ background: '#FFFFFF', borderRadius: '4px 16px 16px 16px', padding: '12px 15px', maxWidth: '84%' }}>
                <InlineEditable value={doc.tip} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('tip', v) : undefined} block style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.6, color: '#111827' }} />
              </div>
            </div>
          )}

          {doc.tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 4 }}>
              {doc.tags.map((tag, idx) => (
                <EditableTagChip key={idx} text={tag} color="#374151" background="#FFFFFF" borderRadius={999} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: '10px 14px 14px', background: '#F7F7F7', borderTop: '1px solid #E5E5E5', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 26, height: 26, borderRadius: '50%', border: '1.5px solid #52525B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11 }}>🎙</span>
          <div style={{ flex: 1, background: '#FFFFFF', borderRadius: 8, padding: '6px 12px', fontSize: 12, color: '#9CA3AF' }}>发一条评论聊聊...</div>
          <span style={{ width: 26, height: 26, borderRadius: '50%', border: '1.5px solid #52525B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>+</span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 7. MACOS GLASS WINDOW (桌面弹窗长图)
  // =========================================================================
  if (bp.id === 'macwin') {
    return (
      <div style={{ background: `linear-gradient(140deg, ${accent}24 0%, #EEF2FF 45%, #FCE7F3 100%)`, borderRadius: 24, padding: 20, fontFamily: bp.fontFamily }}>
        <div style={{ background: 'rgba(255,255,255,0.94)', borderRadius: 18, overflow: 'hidden', boxShadow: '0 20px 44px rgba(15,23,42,0.12), 0 0 0 1px rgba(255,255,255,0.85)' }}>
          <div style={{ height: 38, background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', padding: '0 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF5F56' }} />
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFBD2E' }} />
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#27C93F' }} />
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', background: '#FFFFFF', padding: '2px 12px', borderRadius: 6, border: '1px solid #E2E8F0', fontFamily: 'monospace' }}>
              {bp.labelTag}
            </span>
            <span style={{ fontSize: 10, color: '#94A3B8', fontFamily: 'monospace' }}>MD</span>
          </div>

          <div style={{ padding: '24px 24px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: `${accent}16`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <EmojiBadgeEditor emoji={doc.emoji || '🪟'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '22px', ...doc.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
              </div>
              <span style={{ fontSize: 11, fontWeight: 800, color: accent, background: `${accent}12`, padding: '4px 10px', borderRadius: 8 }}>
                <InlineEditable value={doc.category || 'WORKSPACE'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 11, fontWeight: 800, color: accent }} />
              </span>
            </div>

            <InlineEditable value={doc.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block style={{ fontSize: 24, fontWeight: 900, lineHeight: 1.3, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 14 }} />

            {doc.lead && (
              <div style={{ padding: '12px 14px', background: '#F8FAFC', borderRadius: 12, border: '1px solid #E2E8F0', marginBottom: 18 }}>
                <InlineEditable value={doc.lead} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('lead', v) : undefined} block style={{ fontSize: 13.5, lineHeight: 1.7, color: '#475569' }} />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {sections.map((sec, idx) => (
                <SortableBlock key={idx} index={idx} onReorder={handlers?.onReorderSections} accentColor={accent} style={{ padding: '14px 16px', background: '#F8FAFC', borderRadius: 12, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 10.5, fontFamily: 'monospace', fontWeight: 700, color: accent, marginBottom: 4 }}>## 0{idx + 1}</div>
                  <InlineEditable value={sec.heading} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'heading', v) : undefined} block style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.38, color: '#0F172A', marginBottom: 5 }} />
                  <InlineEditable value={sec.text} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'text', v) : undefined} block style={{ fontSize: 13, lineHeight: 1.72, color: '#334155' }} />
                </SortableBlock>
              ))}
            </div>

            {doc.tip && (
              <div style={{ marginTop: 16, padding: '13px 15px', borderRadius: 12, background: `${accent}10`, borderLeft: `3px solid ${accent}` }}>
                <InlineEditable value={doc.tip} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('tip', v) : undefined} block style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.62, color: '#0F172A' }} />
              </div>
            )}

            {doc.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 16 }}>
                {doc.tags.map((tag, idx) => (
                  <EditableTagChip key={idx} text={tag} color={accent} background={`${accent}12`} borderRadius={8} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 8. POP POSTER (大字报波普长图)
  // =========================================================================
  if (bp.id === 'poster') {
    return (
      <div
        style={{
          backgroundColor: '#FEF3C7',
          backgroundImage: 'radial-gradient(rgba(17,24,39,0.12) 1.5px, transparent 1.5px)',
          backgroundSize: '16px 16px',
          borderRadius: 18,
          padding: 20,
          fontFamily: bp.fontFamily,
        }}
      >
        <div style={{ background: '#FFFFFF', border: '3px solid #111111', borderRadius: 14, boxShadow: '7px 7px 0 #111111', padding: '24px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ background: '#FEF08A', border: '2px solid #111111', boxShadow: '3px 3px 0 #111111', padding: '3px 10px', borderRadius: 6, fontSize: 11.5, fontWeight: 900, color: '#111111', transform: 'rotate(-1.5deg)' }}>
              <InlineEditable value={doc.category || '必看干货'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 11.5, fontWeight: 900, color: '#111111' }} />
            </span>
            <EmojiBadgeEditor emoji={doc.emoji || '⚡'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '28px', ...doc.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
          </div>

          <InlineEditable value={doc.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block style={{ fontSize: 26, fontWeight: 900, lineHeight: 1.26, color: '#111111', marginBottom: 16 }} />

          {doc.lead && (
            <div style={{ background: accent, color: '#FFFFFF', border: '2.5px solid #111111', boxShadow: '4px 4px 0 #111111', borderRadius: 10, padding: '12px 15px', marginBottom: 18 }}>
              <InlineEditable value={doc.lead} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('lead', v) : undefined} darkSurface block style={{ fontSize: 13.5, fontWeight: 800, lineHeight: 1.6, color: '#FFFFFF' }} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {sections.map((sec, idx) => (
              <SortableBlock key={idx} index={idx} onReorder={handlers?.onReorderSections} accentColor="#111111" style={{ background: '#FFFDF5', border: '2px solid #111111', boxShadow: '4px 4px 0 #111111', borderRadius: 10, padding: '14px 16px' }}>
                <span style={{ display: 'inline-block', background: '#111111', color: '#FEF08A', fontSize: 11, fontWeight: 900, padding: '2px 8px', borderRadius: 4, marginBottom: 6 }}>
                  NO.0{idx + 1}
                </span>
                <InlineEditable value={sec.heading} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'heading', v) : undefined} block style={{ fontSize: 15.5, fontWeight: 900, lineHeight: 1.38, color: '#111111', marginBottom: 5 }} />
                <InlineEditable value={sec.text} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'text', v) : undefined} block style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.7, color: '#1F2937' }} />
              </SortableBlock>
            ))}
          </div>

          {doc.tip && (
            <div style={{ marginTop: 18, background: '#FEF08A', border: '2.5px solid #111111', boxShadow: '4px 4px 0 #111111', borderRadius: 10, padding: '13px 15px' }}>
              <InlineEditable value={doc.tip} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('tip', v) : undefined} block style={{ fontSize: 13.5, fontWeight: 900, lineHeight: 1.6, color: '#111111' }} />
            </div>
          )}

          {doc.tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 18 }}>
              {doc.tags.map((tag, idx) => (
                <EditableTagChip key={idx} text={tag} color="#111111" background="#FEF08A" borderColor="#111111" borderRadius={4} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 9. NIGHT QUOTE (暗夜微光金句长图)
  // =========================================================================
  const nightBg: CSSProperties = {
    backgroundColor: '#0B0D12',
    backgroundImage: `radial-gradient(circle at 85% 10%, ${accent}38 0%, transparent 45%), radial-gradient(circle at 12% 92%, ${accent}22 0%, transparent 42%)`,
    borderRadius: 24,
    padding: '26px 24px',
    fontFamily: bp.fontFamily,
    color: '#F9FAFB',
  };

  return (
    <div style={nightBg}>
      <div style={{ background: 'rgba(255,255,255,0.045)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: '26px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '2px', color: accent }}>
            <InlineEditable value={doc.category || bp.labelTag} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} darkSurface style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '2px', color: accent }} />
          </span>
          <EmojiBadgeEditor emoji={doc.emoji || '🌙'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '22px', ...doc.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
        </div>

        <div style={{ fontSize: 54, lineHeight: 0.7, fontFamily: 'Georgia, serif', color: accent, opacity: 0.85, marginBottom: 10, userSelect: 'none' }}>“</div>

        <InlineEditable value={doc.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} darkSurface block style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.35, color: '#FFFFFF', marginBottom: 14 }} />

        {doc.lead && (
          <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <InlineEditable value={doc.lead} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('lead', v) : undefined} darkSurface block style={{ fontSize: 14, lineHeight: 1.78, color: 'rgba(255,255,255,0.72)' }} />
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sections.map((sec, idx) => (
            <SortableBlock key={idx} index={idx} onReorder={handlers?.onReorderSections} accentColor={accent} style={{ padding: '14px 16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14 }}>
              <InlineEditable value={sec.heading} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'heading', v) : undefined} darkSurface block style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.4, color: '#FFFFFF', marginBottom: 6 }} />
              <InlineEditable value={sec.text} onChange={handlers?.onSectionChange ? (v) => handlers.onSectionChange?.(idx, 'text', v) : undefined} darkSurface block style={{ fontSize: 13.5, lineHeight: 1.78, color: 'rgba(255,255,255,0.76)' }} />
            </SortableBlock>
          ))}
        </div>

        {doc.tip && (
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.12)', display: 'flex', gap: 8 }}>
            <span style={{ color: accent }}>✦</span>
            <InlineEditable value={doc.tip} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('tip', v) : undefined} darkSurface block style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.68, color: 'rgba(255,255,255,0.92)' }} />
          </div>
        )}

        {doc.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 18 }}>
            {doc.tags.map((tag, idx) => (
              <EditableTagChip key={idx} text={tag} color="#FFFFFF" background="rgba(255,255,255,0.1)" borderColor="rgba(255,255,255,0.16)" borderRadius={999} darkSurface onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import type { CSSProperties } from 'react';
import type { ColorPalette, SlideItem, TextOffsetStyle } from '@/types/studio';
import { getSplitBlueprint } from './splitBlueprints';
import { EditableTagChip, InlineEditable } from '@/components/editor/InlineEditable';
import { EmojiBadgeEditor } from '@/components/editor/EmojiBadgeEditor';

export interface SlideEditHandlers {
  onFieldChange?: (field: string, value: string) => void;
  onStyleChange?: (styleKey: string, style: TextOffsetStyle) => void;
  onTagChange?: (tagIdx: number, value: string) => void;
}

interface SplitSlideCanvasProps {
  styleId: string;
  slide: SlideItem;
  index: number;
  total: number;
  palette: ColorPalette;
  handlers?: SlideEditHandlers;
}

export function SplitSlideCanvas({
  styleId,
  slide,
  index,
  total,
  palette,
  handlers,
}: SplitSlideCanvasProps) {
  const bp = getSplitBlueprint(styleId);
  const accent = bp.resolveAccent(palette);
  const pageNum = String(index + 1).padStart(2, '0');
  const totalNum = String(total).padStart(2, '0');

  const baseBox: CSSProperties = {
    width: '420px',
    height: '560px',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: bp.fontFamily,
    boxSizing: 'border-box',
  };

  const dots = (activeColor: string, idleColor: string, square = false) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          style={{
            height: 5,
            width: i === index ? 18 : 5,
            borderRadius: square ? 1 : 999,
            background: i === index ? activeColor : idleColor,
          }}
        />
      ))}
    </div>
  );

  // =========================================================================
  // 1. BENTO GRID (便当格)
  // =========================================================================
  if (bp.id === 'bento') {
    const bentoShadow = '0 1px 2px rgba(17,24,39,0.03), 0 6px 18px rgba(17,24,39,0.04)';
    const topStrip = (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ background: '#111827', color: '#FFFFFF', fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 999, fontVariantNumeric: 'tabular-nums' }}>
            {pageNum}
          </span>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF', fontVariantNumeric: 'tabular-nums' }}>
            / {totalNum}
          </span>
        </div>
        {dots(accent, '#D4D4D8')}
      </div>
    );

    const shell: CSSProperties = {
      ...baseBox,
      background: '#F4F4F5',
      padding: '18px 18px 20px',
      gap: 12,
    };

    if (slide.type === 'cover') {
      return (
        <div style={shell}>
          {topStrip}
          <div style={{ flex: 1, background: '#FFFFFF', borderRadius: 24, padding: '24px 22px', boxShadow: bentoShadow, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ background: `${accent}14`, color: accent, fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 999 }}>
                <InlineEditable value={slide.category || bp.labelTag} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 11, fontWeight: 700, color: accent }} />
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 11px)', gap: 3.5, padding: 4.5, borderRadius: 9, background: '#F4F4F5' }}>
                <span style={{ width: 11, height: 11, borderRadius: 3.5, background: '#FFFFFF' }} />
                <span style={{ width: 11, height: 11, borderRadius: 3.5, background: '#E4E4E7' }} />
                <span style={{ width: 11, height: 11, borderRadius: 3.5, background: '#111827' }} />
                <span style={{ width: 11, height: 11, borderRadius: 3.5, background: accent }} />
              </div>
            </div>
            <InlineEditable
              value={slide.title}
              onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined}
              block
              draggableOffset={Boolean(handlers?.onStyleChange)}
              offsetStyle={slide.titleStyle}
              onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('titleStyle', s) : undefined}
              style={{ fontSize: 27, fontWeight: 900, lineHeight: 1.25, color: '#111827', letterSpacing: '-0.02em' }}
            />
            <div style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF' }}>Bento Grid · Visual Deck</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '126px 1fr', gap: 12, height: 158, flexShrink: 0 }}>
            <div style={{ background: accent, color: '#FFFFFF', borderRadius: 24, padding: 16, boxShadow: `0 8px 20px ${accent}33`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <EmojiBadgeEditor emoji={slide.emoji || '🍱'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '30px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{totalNum}</div>
                <div style={{ fontSize: 10, fontWeight: 600, opacity: 0.82, marginTop: 4 }}>SLIDES</div>
              </div>
            </div>
            <div style={{ background: '#FFFFFF', borderRadius: 24, padding: 18, boxShadow: bentoShadow, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#9CA3AF', letterSpacing: '0.06em' }}>SUMMARY</div>
              <InlineEditable value={slide.subtitle || ''} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('subtitle', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subtitleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subtitleStyle', s) : undefined} style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.58, color: '#4B5563' }} />
            </div>
          </div>
        </div>
      );
    }

    if (slide.type === 'content') {
      return (
        <div style={shell}>
          {topStrip}
          <div style={{ flex: 1, background: '#FFFFFF', borderRadius: 24, padding: '24px 22px', boxShadow: bentoShadow, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ background: `${accent}14`, color: accent, fontSize: 11, fontWeight: 800, padding: '4px 12px', borderRadius: 999, fontVariantNumeric: 'tabular-nums' }}>
                POINT {String(index).padStart(2, '0')}
              </span>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF' }}>{bp.labelTag}</span>
            </div>
            <InlineEditable value={slide.heading} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('heading', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.headingStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('headingStyle', s) : undefined} style={{ fontSize: 21, fontWeight: 900, lineHeight: 1.32, color: '#111827', letterSpacing: '-0.015em' }} />
            <InlineEditable value={slide.text} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('text', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.textStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('textStyle', s) : undefined} style={{ fontSize: 14.5, lineHeight: 1.75, color: '#4B5563' }} />
          </div>
          {slide.extra && (
            <div style={{ display: 'grid', gridTemplateColumns: '98px 1fr', gap: 12, minHeight: 114, flexShrink: 0 }}>
              <div style={{ background: '#111827', color: '#FFFFFF', borderRadius: 22, padding: '16px 14px', boxShadow: bentoShadow, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 10, fontWeight: 700, opacity: 0.65 }}>KEY</span>
                <span style={{ fontSize: 28, fontWeight: 900, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{String(index).padStart(2, '0')}</span>
              </div>
              <div style={{ background: '#FFFFFF', borderRadius: 22, padding: '16px 18px', boxShadow: bentoShadow, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: accent, letterSpacing: '0.06em' }}>TAKEAWAY</span>
                <InlineEditable value={slide.extra} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('extra', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.extraStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('extraStyle', s) : undefined} style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.55, color: '#111827' }} />
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div style={shell}>
        {topStrip}
        <div style={{ flex: 1, background: accent, color: '#FFFFFF', borderRadius: 24, padding: '26px 24px', boxShadow: `0 10px 26px ${accent}33`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ width: 54, height: 54, borderRadius: 16, background: 'rgba(255,255,255,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <EmojiBadgeEditor emoji={slide.emoji || '🚀'} align="center" onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '28px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.16)' }}>FINISH</span>
          </div>
          <InlineEditable value={slide.cta} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('cta', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.ctaStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('ctaStyle', s) : undefined} style={{ fontSize: 25, fontWeight: 900, lineHeight: 1.28, color: '#FFFFFF', letterSpacing: '-0.02em' }} />
        </div>
        {slide.sub && (
          <div style={{ background: '#FFFFFF', borderRadius: 22, padding: '16px 20px', boxShadow: bentoShadow, flexShrink: 0 }}>
            <InlineEditable value={slide.sub} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('sub', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subStyle', s) : undefined} style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.6, color: '#4B5563' }} />
          </div>
        )}
        {slide.tags && slide.tags.length > 0 && (
          <div style={{ background: '#111827', borderRadius: 22, padding: '14px 16px', boxShadow: bentoShadow, display: 'flex', flexWrap: 'wrap', gap: 6, flexShrink: 0 }}>
            {slide.tags.map((tag, idx) => (
              <EditableTagChip key={idx} text={tag} color="#FFFFFF" background="rgba(255,255,255,0.12)" borderRadius={999} darkSurface onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. APPLE iOS MEMO (苹果备忘录 — 小红书头号爆款风)
  // =========================================================================
  if (bp.id === 'memo') {
    const memoAmber = '#D99B00';
    const memoBg: CSSProperties = {
      ...baseBox,
      backgroundColor: '#FFFDF7',
      backgroundImage: 'radial-gradient(rgba(180,155,100,0.14) 1px, transparent 1px)',
      backgroundSize: '18px 18px',
      color: '#1C1917',
    };

    const navBar = (
      <div style={{ padding: '16px 20px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(217,155,0,0.15)', background: 'rgba(255,253,247,0.92)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: memoAmber, fontSize: 14, fontWeight: 600 }}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>‹</span>
          <span>备忘录</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: memoAmber, fontSize: 13, fontWeight: 600 }}>
          <span style={{ width: 22, height: 22, borderRadius: '50%', border: `1.5px solid ${memoAmber}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11 }}>•••</span>
          <span>完成</span>
        </div>
      </div>
    );

    const bottomBar = (
      <div style={{ marginTop: 'auto', padding: '12px 24px 16px', borderTop: '1px solid rgba(217,155,0,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: memoAmber, fontSize: 12, fontWeight: 600, background: 'rgba(255,253,247,0.92)' }}>
        <span>☑ 清单</span>
        <span style={{ color: '#A8A29E', fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>{pageNum} / {totalNum}</span>
        <span>✎ 编辑</span>
      </div>
    );

    return (
      <div style={memoBg}>
        {navBar}
        <div style={{ textAlign: 'center', fontSize: 11, color: '#A8A29E', marginTop: 12, marginBottom: 4 }}>
          今天 10:28 · 全部 iCloud
        </div>

        <div style={{ flex: 1, padding: '14px 26px 18px', display: 'flex', flexDirection: 'column' }}>
          {slide.type === 'cover' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, marginTop: 14 }}>
                <EmojiBadgeEditor emoji={slide.emoji || '📝'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '30px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#92400E', background: '#FEF08A', padding: '3px 10px', borderRadius: 6 }}>
                  <InlineEditable value={slide.category || '置顶笔记'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 12, fontWeight: 700, color: '#92400E' }} />
                </span>
              </div>

              <div style={{ background: 'linear-gradient(transparent 62%, rgba(254, 240, 138, 0.85) 62%)', display: 'inline', paddingBottom: 2 }}>
                <InlineEditable
                  value={slide.title}
                  onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined}
                  block
                  draggableOffset={Boolean(handlers?.onStyleChange)}
                  offsetStyle={slide.titleStyle}
                  onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('titleStyle', s) : undefined}
                  style={{ fontSize: 28, fontWeight: 900, lineHeight: 1.38, color: '#1C1917', letterSpacing: '-0.01em' }}
                />
              </div>

              {slide.subtitle && (
                <div style={{ marginTop: 22, paddingLeft: 14, borderLeft: `3px solid ${memoAmber}` }}>
                  <InlineEditable value={slide.subtitle} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('subtitle', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subtitleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subtitleStyle', s) : undefined} style={{ fontSize: 15, lineHeight: 1.75, color: '#57534E' }} />
                </div>
              )}

              <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#78716C' }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: memoAmber, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>✓</span>
                <span>左滑查看完整干货笔记（共 {total} 页）</span>
              </div>
            </>
          )}

          {slide.type === 'content' && (
            <>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 8, marginBottom: 18 }}>
                <span style={{ width: 22, height: 22, borderRadius: '50%', border: `2px solid ${memoAmber}`, color: memoAmber, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, flexShrink: 0, marginTop: 4 }}>
                  {index}
                </span>
                <InlineEditable
                  value={slide.heading}
                  onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('heading', v) : undefined}
                  block
                  draggableOffset={Boolean(handlers?.onStyleChange)}
                  offsetStyle={slide.headingStyle}
                  onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('headingStyle', s) : undefined}
                  style={{ fontSize: 21, fontWeight: 800, lineHeight: 1.38, color: '#1C1917', background: 'linear-gradient(transparent 66%, rgba(254,240,138,0.8) 66%)' }}
                />
              </div>

              <div style={{ flex: 1, paddingLeft: 4 }}>
                <InlineEditable value={slide.text} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('text', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.textStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('textStyle', s) : undefined} style={{ fontSize: 15.5, lineHeight: 1.88, color: '#292524' }} />
              </div>

              {slide.extra && (
                <div style={{ marginTop: 14, background: '#FEF9C3', borderRadius: 12, padding: '12px 15px', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <span style={{ color: memoAmber, fontWeight: 800, fontSize: 14 }}>✦</span>
                  <InlineEditable value={slide.extra} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('extra', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.extraStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('extraStyle', s) : undefined} style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.6, color: '#713F12' }} />
                </div>
              )}
            </>
          )}

          {slide.type === 'end' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ marginBottom: 16 }}>
                <EmojiBadgeEditor emoji={slide.emoji || '📌'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '36px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
              </div>
              <InlineEditable value={slide.cta} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('cta', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.ctaStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('ctaStyle', s) : undefined} style={{ fontSize: 25, fontWeight: 900, lineHeight: 1.35, color: '#1C1917', background: 'linear-gradient(transparent 66%, rgba(254,240,138,0.85) 66%)', marginBottom: 14 }} />
              {slide.sub && (
                <InlineEditable value={slide.sub} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('sub', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subStyle', s) : undefined} style={{ fontSize: 14, lineHeight: 1.7, color: '#57534E', marginBottom: 22 }} />
              )}
              {slide.tags && slide.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                  {slide.tags.map((tag, idx) => (
                    <EditableTagChip key={idx} text={tag} color="#92400E" background="#FEF3C7" borderRadius={8} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        {bottomBar}
      </div>
    );
  }

  // =========================================================================
  // 3. STICKY NOTE & WASHI TAPE (便利贴拼贴风)
  // =========================================================================
  if (bp.id === 'sticky') {
    const deskBg: CSSProperties = {
      ...baseBox,
      backgroundColor: '#F3EFE6',
      backgroundImage: 'linear-gradient(to right, rgba(120,113,108,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,113,108,0.09) 1px, transparent 1px)',
      backgroundSize: '20px 20px',
      padding: '26px 24px 20px',
      justifyContent: 'space-between',
    };

    const tapeStrip = (
      <div
        style={{
          position: 'absolute',
          top: -12,
          left: '50%',
          transform: 'translateX(-50%) rotate(-2deg)',
          width: 112,
          height: 26,
          background: `${accent}42`,
          borderLeft: '2px dotted rgba(255,255,255,0.65)',
          borderRight: '2px dotted rgba(255,255,255,0.65)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
          pointerEvents: 'none',
        }}
      />
    );

    const stickyNoteCard: CSSProperties = {
      position: 'relative',
      background: '#FEF9C3',
      borderRadius: 4,
      padding: '32px 24px 26px',
      boxShadow: '0 10px 24px rgba(120,90,30,0.12), 0 2px 4px rgba(0,0,0,0.06)',
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
    };

    return (
      <div style={deskBg}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: '#78716C', letterSpacing: '0.1em' }}>
            MEMO PAD · {pageNum}/{totalNum}
          </span>
          {dots(accent, 'rgba(120,113,108,0.28)')}
        </div>

        <div style={stickyNoteCard}>
          {tapeStrip}

          {slide.type === 'cover' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#FFFFFF', background: accent, padding: '4px 12px', borderRadius: 4, transform: 'rotate(-1.5deg)', display: 'inline-block' }}>
                  <InlineEditable value={slide.category || '重点贴士'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} darkSurface style={{ fontSize: 11, fontWeight: 800, color: '#FFFFFF' }} />
                </span>
                <EmojiBadgeEditor emoji={slide.emoji || '🗒️'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '32px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
              </div>

              <InlineEditable value={slide.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.titleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('titleStyle', s) : undefined} style={{ fontSize: 27, fontWeight: 900, lineHeight: 1.32, color: '#292524', marginBottom: 18 }} />

              {slide.subtitle && (
                <div style={{ background: '#FFFFFF', padding: '14px 16px', borderRadius: 6, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', transform: 'rotate(0.7deg)', marginTop: 'auto' }}>
                  <InlineEditable value={slide.subtitle} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('subtitle', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subtitleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subtitleStyle', s) : undefined} style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.65, color: '#57534E' }} />
                </div>
              )}
            </>
          )}

          {slide.type === 'content' && (
            <>
              <div style={{ fontSize: 11, fontWeight: 800, color: accent, marginBottom: 10 }}>
                ★ STICKY #{String(index).padStart(2, '0')}
              </div>
              <InlineEditable value={slide.heading} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('heading', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.headingStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('headingStyle', s) : undefined} style={{ fontSize: 21, fontWeight: 900, lineHeight: 1.35, color: '#1C1917', marginBottom: 16, paddingBottom: 12, borderBottom: '1.5px dashed rgba(120,113,108,0.3)' }} />
              <div style={{ flex: 1 }}>
                <InlineEditable value={slide.text} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('text', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.textStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('textStyle', s) : undefined} style={{ fontSize: 15, lineHeight: 1.82, color: '#44403C' }} />
              </div>
              {slide.extra && (
                <div style={{ marginTop: 14, background: '#FFFFFF', borderRadius: 4, padding: '12px 14px', boxShadow: '0 3px 10px rgba(0,0,0,0.06)', transform: 'rotate(-0.8deg)', borderLeft: `4px solid ${accent}` }}>
                  <InlineEditable value={slide.extra} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('extra', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.extraStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('extraStyle', s) : undefined} style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.58, color: '#292524' }} />
                </div>
              )}
            </>
          )}

          {slide.type === 'end' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ marginBottom: 14 }}>
                <EmojiBadgeEditor emoji={slide.emoji || '💛'} align="center" onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '38px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
              </div>
              <InlineEditable value={slide.cta} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('cta', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.ctaStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('ctaStyle', s) : undefined} style={{ fontSize: 24, fontWeight: 900, lineHeight: 1.32, color: '#1C1917', marginBottom: 14 }} />
              {slide.sub && (
                <InlineEditable value={slide.sub} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('sub', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subStyle', s) : undefined} style={{ fontSize: 13.5, lineHeight: 1.65, color: '#57534E', marginBottom: 20 }} />
              )}
              {slide.tags && slide.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                  {slide.tags.map((tag, idx) => (
                    <EditableTagChip key={idx} text={tag} color="#1C1917" background="#FFFFFF" borderColor="rgba(120,113,108,0.25)" borderRadius={4} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. SPIRAL GRID NOTEBOOK (方格手账本 — 学霸笔记风)
  // =========================================================================
  if (bp.id === 'gridnote') {
    const spiralRings = (
      <div style={{ height: 34, background: '#EAE6DD', display: 'flex', alignItems: 'center', justifyContent: 'space-evenly', padding: '0 22px', borderBottom: '1px solid #D6D1C6', flexShrink: 0 }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <span style={{ width: 6, height: 14, borderRadius: 99, background: 'linear-gradient(90deg, #52525B, #A1A1AA, #3F3F46)' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#D6D1C6', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.25)' }} />
          </div>
        ))}
      </div>
    );

    const gridPaper: CSSProperties = {
      ...baseBox,
      backgroundColor: '#FAF9F5',
      backgroundImage: 'linear-gradient(to right, rgba(37,99,235,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,99,235,0.07) 1px, transparent 1px)',
      backgroundSize: '22px 22px',
    };

    return (
      <div style={gridPaper}>
        {spiralRings}
        {/* Classic notebook left red margin line */}
        <div style={{ position: 'absolute', left: 32, top: 34, bottom: 0, width: 1.5, background: 'rgba(239, 68, 68, 0.25)', pointerEvents: 'none' }} />

        <div style={{ flex: 1, padding: '20px 24px 20px 46px', display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: accent, letterSpacing: '0.08em' }}>
              DATE: 2026 / NO.{pageNum}
            </span>
            {dots(accent, 'rgba(0,0,0,0.14)')}
          </div>

          {slide.type === 'cover' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 18, marginBottom: 16 }}>
                <EmojiBadgeEditor emoji={slide.emoji || '📓'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '32px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
                <span style={{ fontSize: 12, fontWeight: 800, color: '#111827', padding: '2px 10px', border: `1.5px solid ${accent}`, borderRadius: 999 }}>
                  <InlineEditable value={slide.category || '干货手账'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 12, fontWeight: 800, color: '#111827' }} />
                </span>
              </div>

              <InlineEditable
                value={slide.title}
                onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined}
                block
                draggableOffset={Boolean(handlers?.onStyleChange)}
                offsetStyle={slide.titleStyle}
                onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('titleStyle', s) : undefined}
                style={{ fontSize: 27, fontWeight: 900, lineHeight: 1.38, color: '#111827', background: `linear-gradient(transparent 62%, ${accent}38 62%)` }}
              />

              {slide.subtitle && (
                <div style={{ marginTop: 22, padding: '14px 16px', background: 'rgba(255,255,255,0.85)', border: '1.5px dashed #A1A1AA', borderRadius: 10 }}>
                  <InlineEditable value={slide.subtitle} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('subtitle', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subtitleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subtitleStyle', s) : undefined} style={{ fontSize: 14, lineHeight: 1.72, color: '#3F3F46' }} />
                </div>
              )}

              <div style={{ marginTop: 'auto', fontSize: 11, fontWeight: 700, color: '#71717A', display: 'flex', justifyContent: 'space-between' }}>
                <span>✎ STUDY NOTES</span>
                <span>PAGE {pageNum} / {totalNum}</span>
              </div>
            </>
          )}

          {slide.type === 'content' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ width: 28, height: 28, borderRadius: '50%', border: `2px solid ${accent}`, color: accent, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 900, flexShrink: 0 }}>
                  {index}
                </span>
                <InlineEditable value={slide.heading} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('heading', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.headingStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('headingStyle', s) : undefined} style={{ fontSize: 20, fontWeight: 900, lineHeight: 1.35, color: '#111827', background: `linear-gradient(transparent 65%, ${accent}35 65%)` }} />
              </div>

              <div style={{ flex: 1, marginTop: 6 }}>
                <InlineEditable value={slide.text} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('text', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.textStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('textStyle', s) : undefined} style={{ fontSize: 15, lineHeight: 1.9, color: '#27272A' }} />
              </div>

              {slide.extra && (
                <div style={{ marginTop: 14, padding: '12px 14px', background: 'rgba(255,255,255,0.9)', border: `1.5px dashed ${accent}`, borderRadius: 10 }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: accent, marginBottom: 4 }}>✎ 划重点</div>
                  <InlineEditable value={slide.extra} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('extra', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.extraStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('extraStyle', s) : undefined} style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.6, color: '#18181B' }} />
                </div>
              )}
            </>
          )}

          {slide.type === 'end' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ marginBottom: 14 }}>
                <EmojiBadgeEditor emoji={slide.emoji || '✨'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '36px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
              </div>
              <InlineEditable value={slide.cta} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('cta', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.ctaStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('ctaStyle', s) : undefined} style={{ fontSize: 24, fontWeight: 900, lineHeight: 1.35, color: '#111827', background: `linear-gradient(transparent 64%, ${accent}38 64%)`, marginBottom: 14 }} />
              {slide.sub && (
                <InlineEditable value={slide.sub} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('sub', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subStyle', s) : undefined} style={{ fontSize: 14, lineHeight: 1.7, color: '#52525B', marginBottom: 20 }} />
              )}
              {slide.tags && slide.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {slide.tags.map((tag, idx) => (
                    <EditableTagChip key={idx} text={tag} color={accent} background="#FFFFFF" borderColor={`${accent}66`} borderRadius={999} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. EDITORIAL MAGAZINE (杂志画报高级感)
  // =========================================================================
  if (bp.id === 'magazine') {
    const magBg: CSSProperties = {
      ...baseBox,
      background: '#F7F4EE',
      color: '#181410',
      padding: '24px 28px 22px',
    };

    const masthead = (
      <div style={{ borderTop: '2.5px solid #181410', borderBottom: '0.75px solid #181410', padding: '7px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, letterSpacing: '2.2px', color: '#57534E', fontFamily: '"Inter", sans-serif', fontWeight: 700, marginBottom: 22 }}>
        <span>SPARKARD JOURNAL</span>
        <span>ISSUE {pageNum} / {totalNum}</span>
      </div>
    );

    return (
      <div style={magBg}>
        {masthead}

        {/* Giant Editorial Serif Watermark */}
        <div style={{ position: 'absolute', right: 16, bottom: 26, fontSize: 130, fontWeight: 900, lineHeight: 0.85, color: 'rgba(24,20,16,0.045)', pointerEvents: 'none', userSelect: 'none' }}>
          {pageNum}
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
          {slide.type === 'cover' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '2.5px', color: accent, fontFamily: '"Inter", sans-serif', textTransform: 'uppercase' }}>
                  <InlineEditable value={slide.category || 'FEATURED ESSAY'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 10, fontWeight: 800, letterSpacing: '2.5px', color: accent }} />
                </span>
                <span style={{ flex: 1, height: 1, background: 'rgba(24,20,16,0.18)' }} />
              </div>

              <InlineEditable value={slide.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.titleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('titleStyle', s) : undefined} style={{ fontSize: 31, fontWeight: 900, lineHeight: 1.28, color: '#181410', letterSpacing: '-0.01em' }} />

              <div style={{ width: 42, height: 3, background: accent, margin: '22px 0' }} />

              {slide.subtitle && (
                <InlineEditable value={slide.subtitle} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('subtitle', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subtitleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subtitleStyle', s) : undefined} style={{ fontSize: 15, lineHeight: 1.8, color: '#57534E', maxWidth: 330 }} />
              )}

              <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '0.75px solid rgba(24,20,16,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: '"Inter", sans-serif' }}>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '2px', color: '#78716C' }}>VOL. 2026 EDITION</span>
                {dots(accent, 'rgba(24,20,16,0.18)', true)}
              </div>
            </>
          )}

          {slide.type === 'content' && (
            <>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '2px', color: accent, fontFamily: '"Inter", sans-serif', marginBottom: 10 }}>
                CHAPTER 0{index}
              </div>
              <InlineEditable value={slide.heading} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('heading', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.headingStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('headingStyle', s) : undefined} style={{ fontSize: 23, fontWeight: 900, lineHeight: 1.34, color: '#181410', marginBottom: 18 }} />

              <div style={{ flex: 1 }}>
                <InlineEditable value={slide.text} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('text', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.textStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('textStyle', s) : undefined} style={{ fontSize: 15.5, lineHeight: 1.9, color: '#292524' }} />
              </div>

              {slide.extra && (
                <div style={{ marginTop: 18, padding: '14px 16px', borderLeft: `2.5px solid ${accent}`, background: 'rgba(255,255,255,0.65)' }}>
                  <InlineEditable value={slide.extra} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('extra', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.extraStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('extraStyle', s) : undefined} style={{ fontSize: 13.5, fontStyle: 'italic', lineHeight: 1.65, color: '#44403C' }} />
                </div>
              )}

              <div style={{ marginTop: 18, paddingTop: 12, borderTop: '0.75px solid rgba(24,20,16,0.16)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, letterSpacing: '2px', color: '#78716C', fontFamily: '"Inter", sans-serif' }}>EDITORIAL</span>
                {dots(accent, 'rgba(24,20,16,0.18)', true)}
              </div>
            </>
          )}

          {slide.type === 'end' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: accent, fontFamily: '"Inter", sans-serif', marginBottom: 18 }}>
                — THE END —
              </div>
              <InlineEditable value={slide.cta} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('cta', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.ctaStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('ctaStyle', s) : undefined} style={{ fontSize: 27, fontWeight: 900, lineHeight: 1.32, color: '#181410', marginBottom: 16 }} />
              {slide.sub && (
                <InlineEditable value={slide.sub} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('sub', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subStyle', s) : undefined} style={{ fontSize: 14, lineHeight: 1.75, color: '#57534E', maxWidth: 310, marginBottom: 24 }} />
              )}
              {slide.tags && slide.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, justifyContent: 'center', fontFamily: '"Inter", sans-serif' }}>
                  {slide.tags.map((tag, idx) => (
                    <EditableTagChip key={idx} text={tag} color="#181410" background="transparent" borderColor="rgba(24,20,16,0.3)" borderRadius={2} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 6. CHAT BUBBLE UI (聊天对话框 — 问答/安利高代入感)
  // =========================================================================
  if (bp.id === 'chat') {
    const chatShell: CSSProperties = {
      ...baseBox,
      background: '#EDEDED',
      color: '#111827',
    };

    const topBar = (
      <div style={{ padding: '14px 18px', background: '#F7F7F7', borderBottom: '1px solid #E5E5E5', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <span style={{ fontSize: 18, fontWeight: 600, color: '#111827' }}>‹</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{bp.labelTag} ({total})</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>•••</span>
      </div>
    );

    const inputBar = (
      <div style={{ padding: '10px 14px 14px', background: '#F7F7F7', borderTop: '1px solid #E5E5E5', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <span style={{ width: 28, height: 28, borderRadius: '50%', border: '1.5px solid #52525B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#52525B' }}>🎙</span>
        <div style={{ flex: 1, background: '#FFFFFF', borderRadius: 8, padding: '6px 12px', fontSize: 12, color: '#9CA3AF' }}>
          第 {index + 1} / {total} 条干货消息...
        </div>
        <span style={{ width: 28, height: 28, borderRadius: '50%', border: '1.5px solid #52525B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#52525B' }}>+</span>
      </div>
    );

    const avatar = (bg: string, label: string) => (
      <div style={{ width: 36, height: 36, borderRadius: 8, background: bg, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, flexShrink: 0 }}>
        {label}
      </div>
    );

    return (
      <div style={chatShell}>
        {topBar}
        <div style={{ flex: 1, padding: '16px 16px', display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
          <div style={{ alignSelf: 'center', fontSize: 10.5, color: '#71717A', background: 'rgba(0,0,0,0.06)', padding: '2px 10px', borderRadius: 6 }}>
            今天 10:28 · 0{index + 1}
          </div>

          {slide.type === 'cover' && (
            <>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                {avatar('#111827', '问')}
                <div style={{ background: '#FFFFFF', borderRadius: '4px 16px 16px 16px', padding: '14px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', maxWidth: 310 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: accent, marginBottom: 6 }}>
                    <InlineEditable value={slide.category || '灵魂发问'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 11, fontWeight: 700, color: accent }} />
                  </div>
                  <InlineEditable value={slide.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.titleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('titleStyle', s) : undefined} style={{ fontSize: 21, fontWeight: 900, lineHeight: 1.35, color: '#111827' }} />
                </div>
              </div>

              {slide.subtitle && (
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                  <div style={{ background: accent, color: '#FFFFFF', borderRadius: '16px 4px 16px 16px', padding: '14px 16px', boxShadow: `0 4px 14px ${accent}33`, maxWidth: 295 }}>
                    <InlineEditable value={slide.subtitle} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('subtitle', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subtitleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subtitleStyle', s) : undefined} style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.65, color: '#FFFFFF' }} />
                  </div>
                  {avatar(accent, slide.emoji || '✨')}
                </div>
              )}

              <div style={{ alignSelf: 'center', marginTop: 'auto', fontSize: 11, color: '#71717A' }}>
                对方正在输入干货（右滑看聊天记录）...
              </div>
            </>
          )}

          {slide.type === 'content' && (
            <>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                {avatar('#111827', `0${index}`)}
                <div style={{ background: '#FFFFFF', borderRadius: '4px 16px 16px 16px', padding: '12px 15px', maxWidth: 310, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                  <InlineEditable value={slide.heading} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('heading', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.headingStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('headingStyle', s) : undefined} style={{ fontSize: 16.5, fontWeight: 800, lineHeight: 1.4, color: '#111827' }} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', gap: 10 }}>
                <div style={{ background: accent, color: '#FFFFFF', borderRadius: '16px 4px 16px 16px', padding: '14px 16px', maxWidth: 305, boxShadow: `0 4px 14px ${accent}2a` }}>
                  <InlineEditable value={slide.text} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('text', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.textStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('textStyle', s) : undefined} style={{ fontSize: 14, lineHeight: 1.72, color: '#FFFFFF' }} />
                </div>
                {avatar(accent, '答')}
              </div>

              {slide.extra && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 'auto' }}>
                  {avatar('#111827', '💡')}
                  <div style={{ background: '#FFFFFF', borderRadius: '4px 16px 16px 16px', padding: '11px 14px', maxWidth: 305, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                    <InlineEditable value={slide.extra} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('extra', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.extraStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('extraStyle', s) : undefined} style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.55, color: '#111827' }} />
                  </div>
                </div>
              )}
            </>
          )}

          {slide.type === 'end' && (
            <>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <div style={{ background: accent, color: '#FFFFFF', borderRadius: '16px 4px 16px 16px', padding: '16px 18px', maxWidth: 310, boxShadow: `0 6px 18px ${accent}33` }}>
                  <InlineEditable value={slide.cta} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('cta', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.ctaStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('ctaStyle', s) : undefined} style={{ fontSize: 20, fontWeight: 900, lineHeight: 1.38, color: '#FFFFFF' }} />
                </div>
                {avatar(accent, slide.emoji || '🚀')}
              </div>

              {slide.sub && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  {avatar('#111827', '赞')}
                  <div style={{ background: '#FFFFFF', borderRadius: '4px 16px 16px 16px', padding: '13px 16px', maxWidth: 305 }}>
                    <InlineEditable value={slide.sub} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('sub', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subStyle', s) : undefined} style={{ fontSize: 13.5, lineHeight: 1.65, color: '#374151' }} />
                  </div>
                </div>
              )}

              {slide.tags && slide.tags.length > 0 && (
                <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                  {slide.tags.map((tag, idx) => (
                    <EditableTagChip key={idx} text={tag} color="#374151" background="#FFFFFF" borderRadius={999} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
        {inputBar}
      </div>
    );
  }

  // =========================================================================
  // 7. MACOS GLASS WINDOW (桌面弹窗风 — AI/效率/职场爆款)
  // =========================================================================
  if (bp.id === 'macwin') {
    const outerGradient: CSSProperties = {
      ...baseBox,
      background: `linear-gradient(140deg, ${accent}24 0%, #EEF2FF 45%, #FCE7F3 100%)`,
      padding: 20,
    };

    const windowFrame: CSSProperties = {
      flex: 1,
      background: 'rgba(255,255,255,0.92)',
      borderRadius: 18,
      boxShadow: '0 20px 44px rgba(15,23,42,0.14), 0 0 0 1px rgba(255,255,255,0.8)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    };

    const titlebar = (
      <div style={{ height: 38, background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', padding: '0 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF5F56' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFBD2E' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#27C93F' }} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', background: '#FFFFFF', padding: '2px 12px', borderRadius: 6, border: '1px solid #E2E8F0', fontFamily: 'monospace' }}>
          {bp.labelTag}
        </span>
        <span style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', fontVariantNumeric: 'tabular-nums' }}>
          {pageNum}/{totalNum}
        </span>
      </div>
    );

    return (
      <div style={outerGradient}>
        <div style={windowFrame}>
          {titlebar}

          <div style={{ flex: 1, padding: '24px 22px 20px', display: 'flex', flexDirection: 'column' }}>
            {slide.type === 'cover' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <EmojiBadgeEditor emoji={slide.emoji || '🪟'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '24px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 800, color: accent, background: `${accent}12`, padding: '4px 11px', borderRadius: 8 }}>
                    <InlineEditable value={slide.category || 'WORKSPACE'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 11, fontWeight: 800, color: accent }} />
                  </span>
                </div>

                <InlineEditable value={slide.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.titleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('titleStyle', s) : undefined} style={{ fontSize: 26, fontWeight: 900, lineHeight: 1.3, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 18 }} />

                {slide.subtitle && (
                  <div style={{ padding: '14px 16px', background: '#F8FAFC', borderRadius: 12, border: '1px solid #E2E8F0' }}>
                    <InlineEditable value={slide.subtitle} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('subtitle', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subtitleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subtitleStyle', s) : undefined} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#475569' }} />
                  </div>
                )}

                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid #F1F5F9' }}>
                  <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#94A3B8' }}>UTF-8 · Markdown</span>
                  {dots(accent, '#CBD5E1')}
                </div>
              </>
            )}

            {slide.type === 'content' && (
              <>
                <div style={{ fontSize: 11, fontFamily: 'monospace', fontWeight: 700, color: accent, marginBottom: 10 }}>
                  ## Section_0{index}
                </div>
                <InlineEditable value={slide.heading} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('heading', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.headingStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('headingStyle', s) : undefined} style={{ fontSize: 20, fontWeight: 900, lineHeight: 1.35, color: '#0F172A', marginBottom: 16 }} />
                <div style={{ flex: 1 }}>
                  <InlineEditable value={slide.text} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('text', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.textStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('textStyle', s) : undefined} style={{ fontSize: 14.5, lineHeight: 1.82, color: '#334155' }} />
                </div>
                {slide.extra && (
                  <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 12, background: `${accent}10`, borderLeft: `3px solid ${accent}` }}>
                    <InlineEditable value={slide.extra} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('extra', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.extraStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('extraStyle', s) : undefined} style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.6, color: '#0F172A' }} />
                  </div>
                )}
              </>
            )}

            {slide.type === 'end' && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: 60, height: 60, borderRadius: 16, background: `${accent}16`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <EmojiBadgeEditor emoji={slide.emoji || '🚀'} align="center" onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '30px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
                </div>
                <InlineEditable value={slide.cta} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('cta', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.ctaStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('ctaStyle', s) : undefined} style={{ fontSize: 23, fontWeight: 900, lineHeight: 1.32, color: '#0F172A', marginBottom: 12 }} />
                {slide.sub && (
                  <InlineEditable value={slide.sub} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('sub', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subStyle', s) : undefined} style={{ fontSize: 13.5, lineHeight: 1.65, color: '#64748B', marginBottom: 20 }} />
                )}
                {slide.tags && slide.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                    {slide.tags.map((tag, idx) => (
                      <EditableTagChip key={idx} text={tag} color={accent} background={`${accent}12`} borderRadius={8} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 8. POP POSTER (大字报波普风 — 强点击率吸睛封)
  // =========================================================================
  if (bp.id === 'poster') {
    const popBg: CSSProperties = {
      ...baseBox,
      backgroundColor: '#FEF3C7',
      backgroundImage: 'radial-gradient(rgba(17,24,39,0.12) 1.5px, transparent 1.5px)',
      backgroundSize: '16px 16px',
      padding: 20,
    };

    const neoCard: CSSProperties = {
      flex: 1,
      background: '#FFFFFF',
      border: '3px solid #111111',
      borderRadius: 14,
      boxShadow: '7px 7px 0px #111111',
      padding: '22px 20px',
      display: 'flex',
      flexDirection: 'column',
    };

    return (
      <div style={popBg}>
        <div style={neoCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ background: '#111111', color: '#FEF08A', fontSize: 11, fontWeight: 900, padding: '4px 10px', borderRadius: 4, letterSpacing: '0.06em' }}>
              {bp.labelTag}
            </span>
            <span style={{ background: accent, color: '#FFFFFF', border: '2px solid #111111', fontSize: 11, fontWeight: 900, padding: '2px 9px', borderRadius: 4, fontVariantNumeric: 'tabular-nums' }}>
              {pageNum}/{totalNum}
            </span>
          </div>

          {slide.type === 'cover' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <span style={{ background: '#FEF08A', border: '2px solid #111111', boxShadow: '3px 3px 0 #111111', padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 900, color: '#111111', transform: 'rotate(-2deg)' }}>
                  <InlineEditable value={slide.category || '必看干货'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} style={{ fontSize: 12, fontWeight: 900, color: '#111111' }} />
                </span>
                <EmojiBadgeEditor emoji={slide.emoji || '⚡'} onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '30px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
              </div>

              <InlineEditable value={slide.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.titleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('titleStyle', s) : undefined} style={{ fontSize: 28, fontWeight: 900, lineHeight: 1.24, color: '#111111', letterSpacing: '-0.02em', marginBottom: 18 }} />

              {slide.subtitle && (
                <div style={{ marginTop: 'auto', background: accent, color: '#FFFFFF', border: '2.5px solid #111111', boxShadow: '4px 4px 0 #111111', borderRadius: 10, padding: '14px 15px' }}>
                  <InlineEditable value={slide.subtitle} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('subtitle', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subtitleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subtitleStyle', s) : undefined} style={{ fontSize: 13.5, fontWeight: 800, lineHeight: 1.58, color: '#FFFFFF' }} />
                </div>
              )}
            </>
          )}

          {slide.type === 'content' && (
            <>
              <div style={{ display: 'inline-flex', alignSelf: 'flex-start', background: accent, color: '#FFFFFF', border: '2px solid #111111', boxShadow: '3px 3px 0 #111111', padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 900, marginBottom: 12 }}>
                NO.0{index}
              </div>
              <InlineEditable value={slide.heading} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('heading', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.headingStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('headingStyle', s) : undefined} style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.3, color: '#111111', marginBottom: 14 }} />
              <div style={{ flex: 1 }}>
                <InlineEditable value={slide.text} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('text', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.textStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('textStyle', s) : undefined} style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.78, color: '#1F2937' }} />
              </div>
              {slide.extra && (
                <div style={{ marginTop: 14, background: '#FEF08A', border: '2px solid #111111', boxShadow: '4px 4px 0 #111111', borderRadius: 8, padding: '11px 14px' }}>
                  <InlineEditable value={slide.extra} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('extra', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.extraStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('extraStyle', s) : undefined} style={{ fontSize: 13, fontWeight: 900, lineHeight: 1.55, color: '#111111' }} />
                </div>
              )}
            </>
          )}

          {slide.type === 'end' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: 12, background: '#FEF08A', border: '2.5px solid #111111', boxShadow: '4px 4px 0 #111111', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
                <EmojiBadgeEditor emoji={slide.emoji || '🔥'} align="center" onEmojiChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('emoji', v) : undefined} style={{ fontSize: '32px', ...slide.emojiStyle }} onStyleChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('emojiStyle', s) : undefined} />
              </div>
              <InlineEditable value={slide.cta} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('cta', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.ctaStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('ctaStyle', s) : undefined} style={{ fontSize: 25, fontWeight: 900, lineHeight: 1.28, color: '#111111', marginBottom: 14 }} />
              {slide.sub && (
                <InlineEditable value={slide.sub} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('sub', v) : undefined} block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subStyle', s) : undefined} style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.6, color: '#374151', marginBottom: 20 }} />
              )}
              {slide.tags && slide.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                  {slide.tags.map((tag, idx) => (
                    <EditableTagChip key={idx} text={tag} color="#111111" background="#FEF08A" borderColor="#111111" borderRadius={4} onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 9. NIGHT QUOTE (暗夜微光金句风 — 情绪/深夜阅读)
  // =========================================================================
  const nightBg: CSSProperties = {
    ...baseBox,
    backgroundColor: '#0B0D12',
    backgroundImage: `radial-gradient(circle at 82% 14%, ${accent}38 0%, transparent 48%), radial-gradient(circle at 18% 88%, ${accent}22 0%, transparent 45%)`,
    color: '#F9FAFB',
    padding: '24px 24px 22px',
  };

  const glassFrame: CSSProperties = {
    flex: 1,
    background: 'rgba(255,255,255,0.045)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 22,
    padding: '26px 24px',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  };

  return (
    <div style={nightBg}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '2px', color: 'rgba(255,255,255,0.55)' }}>
          {bp.labelTag}
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.65)', fontVariantNumeric: 'tabular-nums' }}>
          {pageNum} / {totalNum}
        </span>
      </div>

      <div style={glassFrame}>
        <div style={{ fontSize: 64, lineHeight: 0.7, fontFamily: 'Georgia, serif', color: accent, opacity: 0.85, marginBottom: 14, userSelect: 'none' }}>
          “
        </div>

        {slide.type === 'cover' && (
          <>
            <InlineEditable value={slide.title} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('title', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.titleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('titleStyle', s) : undefined} style={{ fontSize: 27, fontWeight: 800, lineHeight: 1.34, color: '#FFFFFF', letterSpacing: '-0.01em', marginBottom: 18 }} />
            {slide.subtitle && (
              <InlineEditable value={slide.subtitle} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('subtitle', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subtitleStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subtitleStyle', s) : undefined} style={{ fontSize: 14.5, lineHeight: 1.8, color: 'rgba(255,255,255,0.7)' }} />
            )}
            <div style={{ marginTop: 'auto', paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: accent }}>
                <InlineEditable value={slide.category || '深夜思考'} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('category', v) : undefined} darkSurface style={{ fontSize: 11, fontWeight: 700, color: accent }} />
              </span>
              {dots(accent, 'rgba(255,255,255,0.22)')}
            </div>
          </>
        )}

        {slide.type === 'content' && (
          <>
            <InlineEditable value={slide.heading} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('heading', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.headingStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('headingStyle', s) : undefined} style={{ fontSize: 21, fontWeight: 800, lineHeight: 1.38, color: '#FFFFFF', marginBottom: 16 }} />
            <div style={{ flex: 1 }}>
              <InlineEditable value={slide.text} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('text', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.textStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('textStyle', s) : undefined} style={{ fontSize: 15, lineHeight: 1.88, color: 'rgba(255,255,255,0.78)' }} />
            </div>
            {slide.extra && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ color: accent, fontSize: 12 }}>✦</span>
                <InlineEditable value={slide.extra} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('extra', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.extraStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('extraStyle', s) : undefined} style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.65, color: 'rgba(255,255,255,0.92)' }} />
              </div>
            )}
          </>
        )}

        {slide.type === 'end' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <InlineEditable value={slide.cta} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('cta', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.ctaStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('ctaStyle', s) : undefined} style={{ fontSize: 25, fontWeight: 800, lineHeight: 1.35, color: '#FFFFFF', marginBottom: 16 }} />
            {slide.sub && (
              <InlineEditable value={slide.sub} onChange={handlers?.onFieldChange ? (v) => handlers.onFieldChange?.('sub', v) : undefined} darkSurface block draggableOffset={Boolean(handlers?.onStyleChange)} offsetStyle={slide.subStyle} onOffsetChange={handlers?.onStyleChange ? (s) => handlers.onStyleChange?.('subStyle', s) : undefined} style={{ fontSize: 14, lineHeight: 1.75, color: 'rgba(255,255,255,0.68)', marginBottom: 22 }} />
            )}
            {slide.tags && slide.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 'auto' }}>
                {slide.tags.map((tag, idx) => (
                  <EditableTagChip key={idx} text={tag} color="#FFFFFF" background="rgba(255,255,255,0.1)" borderColor="rgba(255,255,255,0.16)" borderRadius={999} darkSurface onChange={handlers?.onTagChange ? (v) => handlers.onTagChange?.(idx, v) : undefined} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

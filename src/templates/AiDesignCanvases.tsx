import type { CSSProperties } from 'react';
import type {
  AIDecorationItem,
  AISingleDesignDoc,
  AISplitDesignDoc,
  TextOffsetStyle,
} from '@/types/studio';
import { EditableTagChip, InlineEditable } from '@/components/editor/InlineEditable';
import { EmojiBadgeEditor } from '@/components/editor/EmojiBadgeEditor';

const ANCHOR_MAP: Record<NonNullable<AIDecorationItem['position']>, CSSProperties> = {
  'top-left': { top: 0, left: 0 },
  'top-right': { top: 0, right: 0 },
  'bottom-left': { bottom: 0, left: 0 },
  'bottom-right': { bottom: 0, right: 0 },
  'top-center': { top: 0, left: '50%', transform: 'translateX(-50%)' },
  'bottom-center': { bottom: 0, left: '50%', transform: 'translateX(-50%)' },
  center: { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
};

function DecorationLayer({
  items,
  slideFilter,
}: {
  items?: AIDecorationItem[];
  slideFilter?: 'cover' | 'content' | 'end';
}) {
  if (!items || items.length === 0) return null;

  return (
    <>
      {items.map((item, idx) => {
        if (slideFilter && item.slide && item.slide !== 'all' && item.slide !== slideFilter) {
          return null;
        }
        const pos = ANCHOR_MAP[item.position ?? 'top-right'] ?? ANCHOR_MAP['top-right'];
        const rawStyle = item.style ?? {};
        const common: CSSProperties = {
          position: 'absolute',
          pointerEvents: 'none',
          ...pos,
          ...rawStyle,
        };

        if (item.type === 'circle') {
          return <div key={idx} style={{ ...common, borderRadius: '50%' }} />;
        }

        if (item.type === 'blob') {
          return (
            <div
              key={idx}
              style={{
                ...common,
                borderRadius:
                  rawStyle.borderRadius ?? '62% 38% 34% 66% / 58% 34% 66% 42%',
              }}
            />
          );
        }

        if (item.type === 'dots') {
          const cols = rawStyle.columns ?? 4;
          const rows = rawStyle.rows ?? 3;
          const dotSize = rawStyle.dotSize ?? '5px';
          return (
            <div
              key={idx}
              style={{
                ...common,
                display: 'grid',
                gridTemplateColumns: `repeat(${cols}, ${dotSize})`,
                gap: rawStyle.gap ?? '6px',
                padding: 12,
              }}
            >
              {Array.from({ length: cols * rows }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    width: dotSize,
                    height: dotSize,
                    borderRadius: '50%',
                    background: rawStyle.color ?? 'rgba(0,0,0,0.12)',
                  }}
                />
              ))}
            </div>
          );
        }

        if (item.type === 'pattern') {
          const pType = rawStyle.patternType ?? 'dots';
          const color = rawStyle.color ?? '#000000';
          const size = rawStyle.size ?? '20px';
          let bgImg = `radial-gradient(circle, ${color} 1.2px, transparent 1.2px)`;
          if (pType === 'grid') {
            bgImg = `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`;
          }
          return (
            <div
              key={idx}
              style={{
                ...common,
                backgroundImage: bgImg,
                backgroundSize: `${size} ${size}`,
                opacity: rawStyle.opacity ?? 0.12,
              }}
            />
          );
        }

        return <div key={idx} style={common} />;
      })}
    </>
  );
}

interface AiSingleCanvasProps {
  design: AISingleDesignDoc;
  onFieldChange?: (field: 'title' | 'lead' | 'tip' | 'emoji' | 'category', value: string) => void;
  onStyleChange?: (field: 'titleStyle' | 'leadStyle' | 'tipStyle' | 'emojiStyle', style: TextOffsetStyle) => void;
  onSectionChange?: (index: number, field: 'heading' | 'text', value: string) => void;
  onTagChange?: (index: number, value: string) => void;
}

export function AiSingleCanvas({
  design,
  onFieldChange,
  onStyleChange,
  onSectionChange,
  onTagChange,
}: AiSingleCanvasProps) {
  const { styleConfig, content } = design;
  const container = styleConfig?.container ?? {};
  const headerTitle = styleConfig?.header?.title ?? {};

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        padding: container.padding ?? '32px',
        borderRadius: container.borderRadius ?? '18px',
        background: container.background ?? '#ffffff',
        boxShadow: container.boxShadow,
        fontFamily: '"PingFang SC", "Hiragino Sans GB", sans-serif',
      }}
    >
      <DecorationLayer items={styleConfig?.decorations} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          {content.emoji && (
            <EmojiBadgeEditor
              emoji={content.emoji}
              onEmojiChange={onFieldChange ? (v) => onFieldChange('emoji', v) : undefined}
              style={{ fontSize: '28px', ...content.emojiStyle }}
              onStyleChange={onStyleChange ? (s) => onStyleChange('emojiStyle', s) : undefined}
            />
          )}
          {content.category && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 999,
                color: headerTitle.color ?? '#18181b',
                background: 'rgba(128,128,128,0.14)',
              }}
            >
              {content.category}
            </span>
          )}
        </div>

        <InlineEditable
          value={content.title}
          onChange={onFieldChange ? (v) => onFieldChange('title', v) : undefined}
          draggableOffset={Boolean(onStyleChange)}
          offsetStyle={design.titleStyle}
          onOffsetChange={onStyleChange ? (s) => onStyleChange('titleStyle', s) : undefined}
          block
          style={{
            fontSize: headerTitle.fontSize ?? '25px',
            fontWeight: headerTitle.fontWeight ?? 800,
            color: headerTitle.color ?? '#18181b',
            lineHeight: headerTitle.lineHeight ?? 1.3,
            marginBottom: headerTitle.marginBottom ?? '14px',
          }}
        />

        {content.lead && (
          <InlineEditable
            value={content.lead}
            onChange={onFieldChange ? (v) => onFieldChange('lead', v) : undefined}
            draggableOffset={Boolean(onStyleChange)}
            offsetStyle={design.leadStyle}
            onOffsetChange={onStyleChange ? (s) => onStyleChange('leadStyle', s) : undefined}
            block
            style={{
              fontSize: styleConfig?.lead?.fontSize ?? '14px',
              color: styleConfig?.lead?.color ?? '#52525b',
              fontStyle: styleConfig?.lead?.fontStyle ?? 'normal',
              lineHeight: styleConfig?.lead?.lineHeight ?? 1.7,
              marginBottom: styleConfig?.lead?.marginBottom ?? '20px',
            }}
          />
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 18 }}>
          {(content.sections ?? []).map((sec, idx) => {
            const secCfg = styleConfig?.sections?.[idx] ?? styleConfig?.sections?.[0] ?? {};
            return (
              <div
                key={idx}
                style={{
                  background: secCfg.background ?? 'rgba(255,255,255,0.65)',
                  borderLeft: secCfg.borderLeft,
                  borderRadius: secCfg.borderRadius ?? '12px',
                  padding: secCfg.padding ?? '14px 16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  {secCfg.heading?.before && <span>{secCfg.heading.before}</span>}
                  <InlineEditable
                    value={sec.heading}
                    onChange={onSectionChange ? (v) => onSectionChange(idx, 'heading', v) : undefined}
                    style={{
                      fontSize: secCfg.heading?.fontSize ?? '16px',
                      fontWeight: secCfg.heading?.fontWeight ?? 700,
                      color: secCfg.heading?.color ?? '#18181b',
                    }}
                  />
                </div>
                <InlineEditable
                  value={sec.text}
                  onChange={onSectionChange ? (v) => onSectionChange(idx, 'text', v) : undefined}
                  block
                  style={{
                    fontSize: secCfg.text?.fontSize ?? '14px',
                    color: secCfg.text?.color ?? '#3f3f46',
                    lineHeight: secCfg.text?.lineHeight ?? 1.75,
                  }}
                />
              </div>
            );
          })}
        </div>

        {content.tip && (
          <InlineEditable
            value={content.tip}
            onChange={onFieldChange ? (v) => onFieldChange('tip', v) : undefined}
            draggableOffset={Boolean(onStyleChange)}
            offsetStyle={design.tipStyle}
            onOffsetChange={onStyleChange ? (s) => onStyleChange('tipStyle', s) : undefined}
            block
            style={{
              background: styleConfig?.tip?.background ?? 'rgba(0,0,0,0.06)',
              color: styleConfig?.tip?.color ?? '#27272a',
              fontSize: styleConfig?.tip?.fontSize ?? '13px',
              padding: styleConfig?.tip?.padding ?? '12px 16px',
              borderRadius: styleConfig?.tip?.borderRadius ?? '10px',
              marginBottom: '18px',
            }}
          />
        )}

        {content.tags && content.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {content.tags.map((tag, idx) => (
              <EditableTagChip
                key={idx}
                text={tag}
                color={String(styleConfig?.tags?.color ?? '#27272a')}
                background={String(styleConfig?.tags?.background ?? 'rgba(0,0,0,0.08)')}
                borderRadius={styleConfig?.tags?.borderRadius ?? 999}
                onChange={onTagChange ? (v) => onTagChange(idx, v) : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface AiSplitCanvasProps {
  design: AISplitDesignDoc;
  slideIndex: number;
  onFieldChange?: (field: string, value: string) => void;
  onStyleChange?: (styleKey: string, style: TextOffsetStyle) => void;
  onTagChange?: (tagIdx: number, value: string) => void;
}

export function AiSplitCanvas({
  design,
  slideIndex,
  onFieldChange,
  onStyleChange,
  onTagChange,
}: AiSplitCanvasProps) {
  const slide = design.slides[slideIndex];
  if (!slide) return null;
  const sc = design.styleConfig ?? {};

  const boxBase: CSSProperties = {
    width: '420px',
    height: '560px',
    borderRadius: 16,
    padding: '34px 30px',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    fontFamily: '"PingFang SC", "Hiragino Sans GB", sans-serif',
  };

  if (slide.type === 'cover') {
    const cfg = sc.cover ?? {};
    return (
      <div style={{ ...boxBase, justifyContent: 'center', textAlign: 'center', background: cfg.background ?? 'linear-gradient(135deg,#6366f1,#ec4899)' }}>
        <DecorationLayer items={sc.decorations} slideFilter="cover" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          {slide.emoji && (
            <div style={{ marginBottom: 18 }}>
              <EmojiBadgeEditor
                emoji={slide.emoji}
                align="center"
                onEmojiChange={onFieldChange ? (v) => onFieldChange('emoji', v) : undefined}
                style={{ fontSize: String(cfg.emoji?.fontSize ?? '50px'), ...slide.emojiStyle }}
                onStyleChange={onStyleChange ? (s) => onStyleChange('emojiStyle', s) : undefined}
              />
            </div>
          )}
          <InlineEditable
            value={slide.title}
            onChange={onFieldChange ? (v) => onFieldChange('title', v) : undefined}
            draggableOffset={Boolean(onStyleChange)}
            offsetStyle={slide.titleStyle}
            onOffsetChange={onStyleChange ? (s) => onStyleChange('titleStyle', s) : undefined}
            block
            style={{
              fontSize: cfg.title?.fontSize ?? '30px',
              fontWeight: cfg.title?.fontWeight ?? 800,
              color: cfg.title?.color ?? '#ffffff',
              lineHeight: 1.25,
              marginBottom: cfg.title?.marginBottom ?? '14px',
            }}
          />
          {slide.subtitle && (
            <InlineEditable
              value={slide.subtitle}
              onChange={onFieldChange ? (v) => onFieldChange('subtitle', v) : undefined}
              draggableOffset={Boolean(onStyleChange)}
              offsetStyle={slide.subtitleStyle}
              onOffsetChange={onStyleChange ? (s) => onStyleChange('subtitleStyle', s) : undefined}
              block
              style={{
                fontSize: cfg.subtitle?.fontSize ?? '15px',
                color: cfg.subtitle?.color ?? 'rgba(255,255,255,0.88)',
                lineHeight: 1.6,
              }}
            />
          )}
        </div>
      </div>
    );
  }

  if (slide.type === 'content') {
    const cfg = sc.content ?? {};
    return (
      <div style={{ ...boxBase, justifyContent: 'flex-start', paddingTop: 42, background: cfg.background ?? '#ffffff' }}>
        <DecorationLayer items={sc.decorations} slideFilter="content" />
        <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <InlineEditable
            value={slide.heading}
            onChange={onFieldChange ? (v) => onFieldChange('heading', v) : undefined}
            draggableOffset={Boolean(onStyleChange)}
            offsetStyle={slide.headingStyle}
            onOffsetChange={onStyleChange ? (s) => onStyleChange('headingStyle', s) : undefined}
            block
            style={{
              fontSize: cfg.heading?.fontSize ?? '22px',
              fontWeight: cfg.heading?.fontWeight ?? 700,
              color: cfg.heading?.color ?? '#111827',
              marginBottom: cfg.heading?.marginBottom ?? '16px',
              lineHeight: 1.32,
            }}
          />
          <InlineEditable
            value={slide.text}
            onChange={onFieldChange ? (v) => onFieldChange('text', v) : undefined}
            draggableOffset={Boolean(onStyleChange)}
            offsetStyle={slide.textStyle}
            onOffsetChange={onStyleChange ? (s) => onStyleChange('textStyle', s) : undefined}
            block
            style={{
              fontSize: cfg.text?.fontSize ?? '15px',
              color: cfg.text?.color ?? '#374151',
              lineHeight: cfg.text?.lineHeight ?? 1.85,
              marginBottom: cfg.text?.marginBottom ?? '18px',
            }}
          />
          {slide.extra && (
            <InlineEditable
              value={slide.extra}
              onChange={onFieldChange ? (v) => onFieldChange('extra', v) : undefined}
              draggableOffset={Boolean(onStyleChange)}
              offsetStyle={slide.extraStyle}
              onOffsetChange={onStyleChange ? (s) => onStyleChange('extraStyle', s) : undefined}
              block
              style={{
                marginTop: 'auto',
                paddingTop: 14,
                borderTop: '1px solid rgba(128,128,128,0.2)',
                fontSize: cfg.extra?.fontSize ?? '13px',
                color: cfg.extra?.color ?? '#6b7280',
                fontStyle: cfg.extra?.fontStyle ?? 'italic',
                lineHeight: 1.6,
              }}
            />
          )}
        </div>
      </div>
    );
  }

  const cfg = sc.end ?? {};
  return (
    <div style={{ ...boxBase, justifyContent: 'center', textAlign: 'center', background: cfg.background ?? '#f8fafc' }}>
      <DecorationLayer items={sc.decorations} slideFilter="end" />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <InlineEditable
          value={slide.cta}
          onChange={onFieldChange ? (v) => onFieldChange('cta', v) : undefined}
          draggableOffset={Boolean(onStyleChange)}
          offsetStyle={slide.ctaStyle}
          onOffsetChange={onStyleChange ? (s) => onStyleChange('ctaStyle', s) : undefined}
          block
          style={{
            fontSize: cfg.cta?.fontSize ?? '24px',
            fontWeight: cfg.cta?.fontWeight ?? 800,
            color: cfg.cta?.color ?? '#111827',
            marginBottom: cfg.cta?.marginBottom ?? '10px',
            lineHeight: 1.3,
          }}
        />
        {slide.sub && (
          <InlineEditable
            value={slide.sub}
            onChange={onFieldChange ? (v) => onFieldChange('sub', v) : undefined}
            draggableOffset={Boolean(onStyleChange)}
            offsetStyle={slide.subStyle}
            onOffsetChange={onStyleChange ? (s) => onStyleChange('subStyle', s) : undefined}
            block
            style={{
              fontSize: cfg.sub?.fontSize ?? '14px',
              color: cfg.sub?.color ?? '#6b7280',
              marginBottom: cfg.sub?.marginBottom ?? '22px',
              lineHeight: 1.6,
            }}
          />
        )}
        {slide.tags && slide.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {slide.tags.map((tag, idx) => (
              <EditableTagChip
                key={idx}
                text={tag}
                color={String(cfg.tags?.color ?? '#1e293b')}
                background={String(cfg.tags?.background ?? '#e2e8f0')}
                borderRadius={cfg.tags?.borderRadius ?? 999}
                onChange={onTagChange ? (v) => onTagChange(idx, v) : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, useRef, useEffect, type CSSProperties } from 'react';
import type { TextOffsetStyle } from '@/types/studio';

interface EmojiBadgeEditorProps {
  emoji: string;
  onEmojiChange?: (next: string) => void;
  style?: TextOffsetStyle & CSSProperties;
  onStyleChange?: (next: TextOffsetStyle) => void;
  align?: 'left' | 'center' | 'right';
}

const QUICK_EMOJIS = ['✨', '🔥', '💡', '📌', '🚀', '🎨', '📚', '☕', '🌿', '💎', '🎯', '❤️'];

export function EmojiBadgeEditor({
  emoji,
  onEmojiChange,
  style,
  onStyleChange,
  align = 'left',
}: EmojiBadgeEditorProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(emoji);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: globalThis.MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const baseSize = Number.parseInt(String(style?.fontSize ?? '28'), 10) || 28;
  const offsetX = Number.parseInt(String(style?.marginLeft ?? '0'), 10) || 0;
  const offsetY = Number.parseInt(String(style?.marginTop ?? '0'), 10) || 0;

  if (!onEmojiChange) {
    return (
      <span
        style={{
          display: 'inline-block',
          lineHeight: 1,
          fontSize: `${baseSize}px`,
          ...style,
        }}
      >
        {emoji}
      </span>
    );
  }

  const updateStyle = (patch: Partial<TextOffsetStyle>) => {
    onStyleChange?.({
      fontSize: `${baseSize}px`,
      marginLeft: `${offsetX}px`,
      marginTop: `${offsetY}px`,
      ...patch,
    });
  };

  return (
    <div
      ref={rootRef}
      style={{
        position: 'relative',
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems:
          align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
      }}
    >
      <button
        type="button"
        onClick={() => {
          setDraft(emoji);
          setOpen((v) => !v);
        }}
        title="Click to edit emoji & size"
        style={{
          background: 'transparent',
          border: open ? '1.5px dashed rgba(37,99,235,0.75)' : '1.5px solid transparent',
          borderRadius: 10,
          padding: 2,
          cursor: 'pointer',
          lineHeight: 1,
          fontSize: `${baseSize}px`,
          marginLeft: `${offsetX}px`,
          marginTop: `${offsetY}px`,
          ...style,
        }}
      >
        {emoji}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: align === 'center' ? '50%' : align === 'right' ? 'auto' : 0,
            right: align === 'right' ? 0 : 'auto',
            transform: align === 'center' ? 'translateX(-50%)' : 'none',
            zIndex: 60,
            background: '#FFFFFF',
            color: '#111827',
            border: 'none',
            borderRadius: 20,
            padding: 12,
            width: 210,
            boxShadow: '0 4px 12px rgba(17,24,39,0.08), 0 16px 36px rgba(17,24,39,0.14)',
            fontFamily: '"Inter", system-ui, sans-serif',
          }}
        >
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <input
              type="text"
              value={draft}
              onChange={(e) => {
                const next = e.target.value.slice(0, 4);
                setDraft(next);
                if (next.trim()) onEmojiChange(next.trim());
              }}
              style={{
                width: 56,
                textAlign: 'center',
                border: 'none',
                background: '#F4F4F5',
                borderRadius: 10,
                padding: '4px 6px',
                fontSize: 16,
                outline: 'none',
              }}
            />
            {onStyleChange && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}>
                <button
                  type="button"
                  onClick={() => updateStyle({ fontSize: `${Math.max(16, baseSize - 4)}px` })}
                  style={{
                    width: 26,
                    height: 26,
                    border: 'none',
                    borderRadius: 8,
                    background: '#F4F4F5',
                    color: '#111827',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  -
                </button>
                <span style={{ fontSize: 11, fontWeight: 700, flex: 1, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
                  {baseSize}px
                </span>
                <button
                  type="button"
                  onClick={() => updateStyle({ fontSize: `${Math.min(84, baseSize + 4)}px` })}
                  style={{
                    width: 26,
                    height: 26,
                    border: 'none',
                    borderRadius: 8,
                    background: '#F4F4F5',
                    color: '#111827',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  +
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              gap: 4,
            }}
          >
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  setDraft(em);
                  onEmojiChange(em);
                }}
                style={{
                  border: 'none',
                  background: em === emoji ? '#EFF6FF' : 'transparent',
                  borderRadius: 10,
                  padding: 4,
                  fontSize: 16,
                  cursor: 'pointer',
                }}
              >
                {em}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

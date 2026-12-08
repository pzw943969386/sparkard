import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import type { TextOffsetStyle } from '@/types/studio';

interface InlineEditableProps {
  value: string;
  onChange?: (next: string) => void;
  style?: CSSProperties;
  darkSurface?: boolean;
  block?: boolean;
  draggableOffset?: boolean;
  offsetStyle?: TextOffsetStyle;
  onOffsetChange?: (next: TextOffsetStyle) => void;
}

export function InlineEditable({
  value,
  onChange,
  style,
  darkSurface = false,
  block = false,
  draggableOffset = false,
  offsetStyle,
  onOffsetChange,
}: InlineEditableProps) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const node = elRef.current;
    if (!node || editing || document.activeElement === node) return;
    if (node.innerText !== (value ?? '')) {
      node.innerText = value ?? '';
    }
  }, [value, editing]);

  const combinedStyle: CSSProperties = {
    ...style,
    ...offsetStyle,
    whiteSpace: style?.whiteSpace ?? 'pre-wrap',
    wordBreak: 'break-word',
  };

  if (!onChange) {
    return block ? (
      <div style={combinedStyle}>{value}</div>
    ) : (
      <span style={combinedStyle}>{value}</span>
    );
  }

  const handleMouseDown = (e: MouseEvent<HTMLElement>) => {
    if (!draggableOffset || editing || !onOffsetChange) return;
    const originX = e.clientX;
    const originY = e.clientY;
    const startLeft = Number.parseInt(offsetStyle?.marginLeft ?? '0', 10) || 0;
    const startTop = Number.parseInt(offsetStyle?.marginTop ?? '0', 10) || 0;
    let moved = false;

    const onMove = (ev: globalThis.MouseEvent) => {
      const dx = ev.clientX - originX;
      const dy = ev.clientY - originY;
      if (Math.hypot(dx, dy) > 4) {
        moved = true;
        setDragging(true);
        document.body.style.cursor = 'move';
        onOffsetChange({
          ...offsetStyle,
          marginLeft: `${startLeft + dx}px`,
          marginTop: `${startTop + dy}px`,
        });
      }
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      setDragging(false);
      if (!moved) {
        elRef.current?.focus();
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const interactiveStyle: CSSProperties = {
    ...combinedStyle,
    outline: 'none',
    cursor: dragging ? 'move' : editing ? 'text' : draggableOffset ? 'grab' : 'text',
    display: block ? 'block' : combinedStyle.display ?? 'inline-block',
  };

  const className = darkSurface ? 'editable-field editable-field-dark' : 'editable-field';

  return (
    <div
      ref={elRef}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      className={className}
      style={interactiveStyle}
      onMouseDown={handleMouseDown}
      onFocus={() => setEditing(true)}
      onBlur={(e) => {
        setEditing(false);
        const text = e.currentTarget.innerText.replace(/\n{3,}/g, '\n\n').trim();
        onChange(text);
      }}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    />
  );
}

interface EditableTagChipProps {
  text: string;
  color: string;
  background?: string;
  borderColor?: string;
  borderRadius?: number | string;
  onChange?: (next: string) => void;
  darkSurface?: boolean;
}

export function EditableTagChip({
  text,
  color,
  background = 'transparent',
  borderColor,
  borderRadius = 4,
  onChange,
  darkSurface = false,
}: EditableTagChipProps) {
  const clean = text.startsWith('#') ? text.slice(1) : text;

  const chipStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    fontSize: 11,
    fontWeight: 700,
    color,
    background,
    border: borderColor ? `1px solid ${borderColor}` : 'none',
    borderRadius,
    padding: '3px 8px',
    whiteSpace: 'nowrap',
    lineHeight: 1.3,
  };

  if (!onChange) {
    return <span style={chipStyle}>#{clean}</span>;
  }

  return (
    <span style={chipStyle}>
      <span>#</span>
      <InlineEditable
        value={clean}
        onChange={onChange}
        darkSurface={darkSurface}
        style={{ fontSize: 11, fontWeight: 700, color, whiteSpace: 'nowrap' }}
      />
    </span>
  );
}

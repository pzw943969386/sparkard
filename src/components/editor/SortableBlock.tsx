import { useState, type CSSProperties, type ReactNode } from 'react';
import { GripVertical } from 'lucide-react';

interface SortableBlockProps {
  index: number;
  onReorder?: (from: number, to: number) => void;
  accentColor: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function SortableBlock({
  index,
  onReorder,
  accentColor,
  style,
  children,
}: SortableBlockProps) {
  const [isOver, setIsOver] = useState(false);

  if (!onReorder) {
    return <div style={style}>{children}</div>;
  }

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', String(index));
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!isOver) setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        const from = Number.parseInt(e.dataTransfer.getData('text/plain'), 10);
        if (!Number.isNaN(from) && from !== index) {
          onReorder(from, index);
        }
      }}
      style={{
        position: 'relative',
        borderTop: isOver ? `2px solid ${accentColor}` : '2px solid transparent',
        transition: 'border-color 0.15s ease',
        ...style,
      }}
      className="group"
    >
      <span
        data-export-ignore="true"
        title="Drag to reorder"
        style={{
          position: 'absolute',
          left: -18,
          top: '50%',
          transform: 'translateY(-50%)',
          color: accentColor,
          opacity: 0.45,
          cursor: 'grab',
        }}
        className="opacity-0 group-hover:opacity-70 transition-opacity print:hidden"
      >
        <GripVertical size={14} />
      </span>
      {children}
    </div>
  );
}

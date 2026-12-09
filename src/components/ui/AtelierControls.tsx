import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/* ==================== 1. Animated Apple/Linear Toggle Switch ==================== */
interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  ariaLabel,
  size = 'md',
}) => {
  const isSm = size === 'sm';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex items-center shrink-0 rounded-full transition-all duration-200 cursor-pointer border ${
        isSm ? 'w-[34px] h-[20px]' : 'w-[40px] h-[22px]'
      } ${
        checked
          ? 'bg-gradient-to-b from-[#252935] to-[#111318] border-[#111318] shadow-[inset_0_1px_1px_rgba(255,255,255,0.18),0_2px_8px_rgba(17,19,24,0.22)]'
          : 'bg-slate-900/[0.09] border-slate-900/[0.08] shadow-[inset_0_1px_2px_rgba(15,23,42,0.1)] hover:bg-slate-900/[0.13]'
      }`}
    >
      <span
        className={`rounded-full transition-all duration-200 flex items-center justify-center shadow-[0_1px_3px_rgba(15,23,42,0.28)] ${
          isSm ? 'w-[14px] h-[14px]' : 'w-[16px] h-[16px]'
        } ${
          checked
            ? isSm
              ? 'translate-x-[16px] bg-[#E7F895]'
              : 'translate-x-[20px] bg-[#E7F895]'
            : 'translate-x-[2px] bg-white'
        }`}
      />
    </button>
  );
};

/* ==================== 2. Custom Frosted Glass Select ==================== */
export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface GlassSelectProps<T extends string> {
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export function GlassSelect<T extends string>({
  value,
  options,
  onChange,
  size = 'md',
  className = '',
}: GlassSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const activeOption = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full btn-glass rounded-xl flex items-center justify-between gap-2 text-left cursor-pointer ${
          size === 'sm' ? 'px-2.5 py-1.5 text-[11.5px]' : 'px-3 py-2 text-xs'
        }`}
      >
        <span className="font-medium text-[#111318] truncate">{activeOption?.label}</span>
        <ChevronDown
          size={13}
          className={`text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#111318]' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 py-1 rounded-2xl bg-white/96 backdrop-blur-xl border border-slate-900/[0.08] shadow-[0_14px_34px_-6px_rgba(15,23,42,0.16),0_2px_6px_rgba(15,23,42,0.06)] z-50 animate-popover max-h-56 overflow-y-auto min-w-[128px]">
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                  selected
                    ? 'bg-[#EFFACA]/80 text-[#172305] font-semibold'
                    : 'text-slate-700 hover:bg-slate-900/[0.04]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {selected && <Check size={12.5} className="text-[#111318] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ==================== 3. Precision Filled Range Slider ==================== */
interface AtelierSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatValue?: (val: number) => string;
  onChange: (value: number) => void;
  rightSlot?: React.ReactNode;
}

export const AtelierSlider: React.FC<AtelierSliderProps> = ({
  label,
  value,
  min,
  max,
  step,
  formatValue = (v) => v.toFixed(2),
  onChange,
  rightSlot,
}) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700">{label}</span>
        <div className="flex items-center gap-2">
          {rightSlot}
          <span className="px-2 py-0.5 rounded-md bg-slate-900/[0.055] text-[#111318] text-[11px] font-semibold tabular-nums">
            {formatValue(value)}
          </span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="atelier-range"
        style={{
          background: `linear-gradient(to right, #111318 0%, #111318 ${pct}%, rgba(17, 19, 24, 0.11) ${pct}%, rgba(17, 19, 24, 0.11) 100%)`,
        }}
      />
    </div>
  );
};

/* ==================== 4. Tactile Segmented Pill Control ==================== */
interface SegmentedPillProps<T extends string> {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
  fullWidth?: boolean;
  size?: 'sm' | 'md';
}

export function SegmentedPill<T extends string>({
  value,
  options,
  onChange,
  fullWidth = false,
  size = 'md',
}: SegmentedPillProps<T>) {
  return (
    <div
      className={`segmented-track p-[3px] rounded-xl items-center gap-0.5 ${
        fullWidth ? 'grid' : 'inline-flex'
      }`}
      style={
        fullWidth
          ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }
          : undefined
      }
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-[9px] transition-all duration-150 cursor-pointer whitespace-nowrap ${
              size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-[11.5px]'
            } ${
              active
                ? 'btn-obsidian font-semibold'
                : 'text-slate-600 hover:text-[#111318] hover:bg-white/60 font-medium'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

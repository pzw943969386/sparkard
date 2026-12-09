import React, { useMemo, useState } from 'react';
import { Star, Check } from 'lucide-react';
import { CARD_TEMPLATES, TEMPLATE_FILTERS } from '@/config/cardTemplates';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import type { CardTemplate, TemplateFilterId } from '@/types/cardStudio';

const MiniTemplatePreview: React.FC<{ tpl: CardTemplate }> = ({ tpl }) => {
  return (
    <div
      className="w-full h-[138px] rounded-[13px] overflow-hidden flex flex-col justify-between select-none relative"
      style={{
        background: tpl.outerBg,
        padding: 10,
      }}
    >
      <div
        className="flex-1 flex flex-col justify-between overflow-hidden relative"
        style={{
          backgroundColor: tpl.cardBg,
          border: tpl.cardBorder,
          borderRadius: Math.min(11, tpl.cardRadius),
          padding: '8px 10px',
          boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
        }}
      >
        {tpl.decoration === 'glass-chrome' && (
          <div
            className="flex items-center justify-between pb-1 mb-1"
            style={{ borderBottom: `1px solid ${tpl.dividerColor}` }}
          >
            <span
              className="text-[7px] font-bold px-1.5 py-[1px] rounded"
              style={{
                backgroundColor: tpl.dark ? '#D9F95B' : '#111318',
                color: tpl.dark ? '#0B0E14' : '#FFFFFF',
              }}
            >
              01
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: tpl.h1AccentBg }}
            />
          </div>
        )}
        {tpl.decoration === 'tape' && (
          <div
            style={{
              position: 'absolute',
              top: -4,
              left: 12,
              width: 24,
              height: 8,
              backgroundColor: tpl.h1AccentBg,
              opacity: 0.8,
              transform: 'rotate(-5deg)',
            }}
          />
        )}
        {tpl.decoration === 'terminal-dots' && (
          <div className="flex gap-1 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          </div>
        )}
        <div>
          <div
            className="text-[11px] font-bold truncate leading-snug tracking-tight"
            style={{
              fontFamily: tpl.headingFont,
              color: tpl.titleColor,
            }}
          >
            <span
              style={
                tpl.h1Style === 'marker'
                  ? {
                      backgroundImage: `linear-gradient(transparent 54%, ${tpl.h1AccentBg} 54%)`,
                      padding: '0 3px',
                    }
                  : tpl.h1Style === 'pill'
                    ? {
                        backgroundColor: tpl.h1AccentBg,
                        padding: '1px 6px',
                        borderRadius: 4,
                      }
                    : tpl.h1Style === 'bar-left'
                      ? {
                          borderLeft: `2.5px solid ${tpl.h1AccentBg}`,
                          paddingLeft: 4,
                        }
                      : undefined
              }
            >
              欢迎使用灵卡
            </span>
          </div>
          <div
            className="mt-1.5 text-[8.5px] leading-relaxed line-clamp-2"
            style={{ color: tpl.textColor, opacity: 0.82 }}
          >
            极简通透的文字卡片视觉系统，全功能免费开放。
          </div>
        </div>
        <div
          className="mt-1.5 px-2 py-1 text-[8px] truncate"
          style={{
            backgroundColor: tpl.quoteBg,
            border: tpl.quoteBorder,
            borderLeft: tpl.quoteBorderLeft ?? tpl.quoteBorder,
            borderRadius: Math.min(6, tpl.quoteRadius),
            color: tpl.quoteColor,
          }}
        >
          开始你的创作之旅吧！
        </div>
      </div>
    </div>
  );
};

export const TemplatePanel: React.FC = () => {
  const { templateId, setTemplateId, favoriteTemplates, toggleFavoriteTemplate } =
    useCardStudioStore();
  const [filter, setFilter] = useState<TemplateFilterId>('recommended');

  const filtered = useMemo(() => {
    if (filter === 'all') return CARD_TEMPLATES;
    if (filter === 'recommended') return CARD_TEMPLATES.filter((t) => t.recommended);
    if (filter === 'favorites') {
      return CARD_TEMPLATES.filter((t) => favoriteTemplates.includes(t.id));
    }
    return CARD_TEMPLATES.filter((t) => t.family === filter);
  }, [filter, favoriteTemplates]);

  return (
    <div className="h-full flex flex-col glass-panel rounded-[20px] overflow-hidden">
      {/* Unified 52px Architectural Header */}
      <div className="h-[52px] px-4 border-b border-slate-900/[0.06] flex items-center justify-between shrink-0 bg-white/45">
        <h2 className="text-[14px] font-bold tracking-tight text-[#111318] m-0">
          样式模板
        </h2>
        <span className="text-[10.5px] px-2.5 py-0.5 rounded-full lime-banner font-semibold">
          {CARD_TEMPLATES.length} 款全免费
        </span>
      </div>

      {/* Single-Row Horizontal Scrollable Filter Strip */}
      <div className="px-3.5 py-2.5 border-b border-slate-900/[0.06] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 bg-white/30">
        {TEMPLATE_FILTERS.map((cat) => {
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'btn-obsidian font-semibold' : 'btn-glass font-medium'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* 2-Column Template Grid */}
      <div className="flex-1 overflow-y-auto p-3.5">
        {filtered.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-xs text-slate-400">
            暂无收藏模板，点击卡片右上角星标即可收藏
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((tpl) => {
              const selected = templateId === tpl.id;
              const isFav = favoriteTemplates.includes(tpl.id);
              return (
                <div
                  key={tpl.id}
                  onClick={() => setTemplateId(tpl.id)}
                  className={`group rounded-2xl p-1.5 transition-all cursor-pointer relative border ${
                    selected
                      ? 'border-[#111318] bg-[#EFFACA]/65 shadow-[0_6px_18px_rgba(17,19,24,0.08)]'
                      : 'border-white/90 bg-white/65 hover:bg-white/95 hover:-translate-y-0.5 shadow-2xs'
                  }`}
                >
                  <MiniTemplatePreview tpl={tpl} />

                  {/* Favorite toggle */}
                  <button
                    type="button"
                    title={isFav ? '取消收藏' : '收藏模板'}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavoriteTemplate(tpl.id);
                    }}
                    className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                      isFav
                        ? 'bg-[#111318] text-[#E7F895] shadow-xs'
                        : 'bg-white/90 text-slate-400 opacity-0 group-hover:opacity-100 hover:text-[#111318]'
                    }`}
                  >
                    <Star size={11} fill={isFav ? 'currentColor' : 'none'} />
                  </button>

                  <div className="mt-1.5 px-1 flex items-center justify-between gap-1">
                    <span className="text-[11.5px] font-semibold text-[#111318] truncate">
                      {tpl.name}
                    </span>
                    {selected && (
                      <span className="w-4 h-4 rounded-full bg-[#111318] text-[#E7F895] flex items-center justify-center shrink-0">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

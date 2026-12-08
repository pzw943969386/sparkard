import { Palette, LayoutGrid } from 'lucide-react';
import { useStudioStore } from '@/stores/useStudioStore';
import { SINGLE_TEMPLATES, SPLIT_TEMPLATES } from '@/templates/catalog';
import { COLOR_PALETTES, findPalette } from '@/config/palettes';
import { translate } from '@/lib/i18n';

export function StyleSidebar({ mobileVisible }: { mobileVisible: boolean }) {
  const {
    mode,
    language,
    singleTemplateId,
    setSingleTemplateId,
    splitStyleId,
    setSplitStyleId,
    paletteId,
    setPaletteId,
  } = useStudioStore();

  const t = (k: Parameters<typeof translate>[1]) => translate(language, k);
  const items = mode === 'single' ? SINGLE_TEMPLATES : SPLIT_TEMPLATES;
  const activeId = mode === 'single' ? singleTemplateId : splitStyleId;
  const onSelect = mode === 'single' ? setSingleTemplateId : setSplitStyleId;
  const currentPalette = findPalette(paletteId);

  return (
    <aside
      className={`${
        mobileVisible ? 'flex' : 'hidden'
      } lg:flex flex-col w-full lg:w-[292px] shrink-0 gap-4 min-h-0 overflow-hidden`}
    >
      {/* Bento Tile 1: Curated Templates Module */}
      <section className="bento-tile flex-1 flex flex-col min-h-0 p-4">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span
              className="w-7 h-7 rounded-[10px] flex items-center justify-center"
              style={{
                backgroundColor: 'var(--bento-accent-soft)',
                color: 'var(--bento-accent)',
              }}
            >
              <LayoutGrid size={14} strokeWidth={2.3} />
            </span>
            <h2
              className="text-xs font-extrabold tracking-tight"
              style={{ color: 'var(--bento-ink)' }}
            >
              {mode === 'single' ? t('templateTitle') : t('splitStyleTitle')}
            </h2>
          </div>

          <span
            className="text-[11px] font-extrabold tabular-nums px-2.5 py-0.5 rounded-full"
            style={{
              backgroundColor: 'var(--bento-subtle)',
              color: 'var(--bento-ink)',
            }}
          >
            {items.length}
          </span>
        </div>

        {/* 2x5 Curated Mini Bento Template Grid */}
        <div className="flex-1 overflow-y-auto pr-0.5 grid grid-cols-2 gap-2 content-start">
          {items.map((item) => {
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                title={language === 'zh' ? item.descZh : item.descEn}
                className="flex flex-col gap-1 px-3 py-2.5 rounded-[16px] text-left transition-all cursor-pointer"
                style={
                  selected
                    ? {
                        backgroundColor: 'var(--bento-accent-soft)',
                        boxShadow: 'inset 0 0 0 1.5px var(--bento-accent)',
                      }
                    : {
                        backgroundColor: 'var(--bento-subtle)',
                      }
                }
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] leading-none shrink-0">{item.icon}</span>
                  <span
                    className="text-xs font-extrabold truncate"
                    style={{
                      color: selected ? 'var(--bento-accent)' : 'var(--bento-ink)',
                    }}
                  >
                    {language === 'zh' ? item.nameZh : item.nameEn}
                  </span>
                </div>
                <span
                  className="text-[10px] font-medium truncate leading-tight"
                  style={{
                    color: selected ? 'var(--bento-accent)' : 'var(--bento-ink-muted)',
                    opacity: selected ? 0.85 : 1,
                  }}
                >
                  {language === 'zh' ? item.descZh : item.descEn}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bento Tile 2: Curated Color Palettes Module (3x2) */}
      <section className="bento-tile p-4 shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span
              className="w-7 h-7 rounded-[10px] flex items-center justify-center"
              style={{
                backgroundColor: 'var(--bento-subtle)',
                color: 'var(--bento-ink)',
              }}
            >
              <Palette size={14} strokeWidth={2.3} />
            </span>
            <h2
              className="text-xs font-extrabold tracking-tight"
              style={{ color: 'var(--bento-ink)' }}
            >
              {t('paletteTitle')}
            </h2>
          </div>

          <span
            className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full tabular-nums"
            style={{
              backgroundColor: 'var(--bento-subtle)',
              color: 'var(--bento-ink-secondary)',
            }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: currentPalette.accent }}
            />
            {currentPalette.accent}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {COLOR_PALETTES.map((pal) => {
            const selected = pal.id === paletteId;
            return (
              <button
                key={pal.id}
                type="button"
                onClick={() => setPaletteId(pal.id)}
                className="flex items-center gap-2 px-2.5 py-2.5 rounded-[14px] transition-all cursor-pointer"
                style={
                  selected
                    ? {
                        backgroundColor: 'var(--bento-card)',
                        boxShadow: `inset 0 0 0 2px ${pal.accent}, var(--bento-shadow-sm)`,
                      }
                    : {
                        backgroundColor: 'var(--bento-subtle)',
                      }
                }
              >
                <span
                  className="w-4 h-4 rounded-full shrink-0"
                  style={{
                    backgroundColor: pal.accent,
                    boxShadow: 'inset 0 0 0 1px rgba(17,24,39,0.08)',
                  }}
                />
                <span
                  className="text-[11px] font-bold truncate"
                  style={{
                    color: selected ? 'var(--bento-ink)' : 'var(--bento-ink-secondary)',
                  }}
                >
                  {language === 'zh' ? pal.labelZh : pal.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}

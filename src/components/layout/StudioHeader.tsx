import { Layers, FileText, Moon, Sun, Sparkles, Languages } from 'lucide-react';
import { useStudioStore } from '@/stores/useStudioStore';
import { translate } from '@/lib/i18n';
import { BRAND_CONFIG } from '@/config/brand';

export function StudioHeader() {
  const {
    mode,
    setMode,
    language,
    toggleLanguage,
    theme,
    toggleTheme,
    isGenerating,
    loadSampleData,
  } = useStudioStore();

  const t = (k: Parameters<typeof translate>[1]) => translate(language, k);

  return (
    <header className="flex items-center justify-between gap-3 lg:gap-4 shrink-0 select-none">
      {/* Left Bento Tile: Brand Identity */}
      <div className="bento-tile px-4 py-2.5 flex items-center gap-3 !rounded-[20px]">
        {/* Signature 2x2 Mini Bento Swatch Mark */}
        <div
          className="grid grid-cols-2 gap-[3px] p-[4px] rounded-[10px] shrink-0"
          style={{ backgroundColor: 'var(--bento-subtle)' }}
          aria-hidden="true"
        >
          <span className="w-[10px] h-[10px] rounded-[3px] bg-white shadow-[0_1px_2px_rgba(17,24,39,0.08)]" />
          <span
            className="w-[10px] h-[10px] rounded-[3px]"
            style={{ backgroundColor: theme === 'dark' ? '#374151' : '#E4E4E7' }}
          />
          <span
            className="w-[10px] h-[10px] rounded-[3px]"
            style={{ backgroundColor: 'var(--bento-ink)' }}
          />
          <span
            className="w-[10px] h-[10px] rounded-[3px]"
            style={{ backgroundColor: 'var(--bento-accent)' }}
          />
        </div>

        <div className="flex items-center gap-2">
          <h1
            className="text-[15px] font-extrabold tracking-tight leading-none"
            style={{ color: 'var(--bento-ink)' }}
          >
            {language === 'zh' ? BRAND_CONFIG.appNameZh : BRAND_CONFIG.appNameEn}
          </h1>
          <span
            className="hidden sm:inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full leading-none"
            style={{
              backgroundColor: 'var(--bento-accent-soft)',
              color: 'var(--bento-accent)',
            }}
          >
            Bento AI
          </span>
        </div>
      </div>

      {/* Center Bento Tile: Mode Switcher */}
      <div className="bento-tile p-1.5 flex items-center gap-1 !rounded-[20px]">
        <button
          type="button"
          disabled={isGenerating}
          onClick={() => setMode('single')}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-[14px] text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          style={
            mode === 'single'
              ? {
                  backgroundColor: 'var(--bento-ink)',
                  color: 'var(--bento-card)',
                }
              : {
                  backgroundColor: 'transparent',
                  color: 'var(--bento-ink-secondary)',
                }
          }
        >
          <FileText size={14} strokeWidth={2.2} />
          <span>{t('singleMode')}</span>
        </button>

        <button
          type="button"
          disabled={isGenerating}
          onClick={() => setMode('split')}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-[14px] text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          style={
            mode === 'split'
              ? {
                  backgroundColor: 'var(--bento-ink)',
                  color: 'var(--bento-card)',
                }
              : {
                  backgroundColor: 'transparent',
                  color: 'var(--bento-ink-secondary)',
                }
          }
        >
          <Layers size={14} strokeWidth={2.2} />
          <span>{t('multiMode')}</span>
        </button>
      </div>

      {/* Right Bento Tile: Utility Actions */}
      <div className="bento-tile px-2 py-1.5 flex items-center gap-1.5 !rounded-[20px]">
        <button
          type="button"
          onClick={loadSampleData}
          disabled={isGenerating}
          className="bento-surface-chip hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-[14px] text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          <Sparkles size={13} strokeWidth={2.4} style={{ color: 'var(--bento-accent)' }} />
          <span>{t('loadDemo')}</span>
        </button>

        <button
          type="button"
          onClick={toggleLanguage}
          title="Switch Language"
          className="bento-surface-chip inline-flex items-center gap-1 px-3 py-2 rounded-[14px] text-xs font-bold cursor-pointer"
        >
          <Languages size={14} strokeWidth={2.2} />
          <span>{language === 'zh' ? '中' : 'EN'}</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'light' ? t('darkMode') : t('lightMode')}
          className="bento-surface-chip w-9 h-9 rounded-[14px] flex items-center justify-center cursor-pointer"
        >
          {theme === 'light' ? <Moon size={15} strokeWidth={2.2} /> : <Sun size={15} strokeWidth={2.2} />}
        </button>
      </div>
    </header>
  );
}

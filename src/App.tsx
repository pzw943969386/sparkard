import { useEffect } from 'react';
import { Palette, Eye, PenTool } from 'lucide-react';
import { useStudioStore } from '@/stores/useStudioStore';
import { findPalette } from '@/config/palettes';
import { translate } from '@/lib/i18n';
import { StudioHeader } from '@/components/layout/StudioHeader';
import { StyleSidebar } from '@/components/layout/StyleSidebar';
import { CanvasStage } from '@/components/layout/CanvasStage';
import { ComposerSidebar } from '@/components/layout/ComposerSidebar';
import { ProviderModal } from '@/components/modals/ProviderModal';
import type { MobileTab } from '@/types/studio';

function hexToRgbTuple(hex: string): string {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16) || 37;
  const g = Number.parseInt(clean.slice(2, 4), 16) || 99;
  const b = Number.parseInt(clean.slice(4, 6), 16) || 235;
  return `${r}, ${g}, ${b}`;
}

export function App() {
  const { theme, paletteId, mobileTab, setMobileTab, language } = useStudioStore();
  const palette = findPalette(paletteId);
  const t = (k: Parameters<typeof translate>[1]) => translate(language, k);

  // Sync dark/light class on root HTML element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Sync card palette CSS variables (Bento UI chrome stays anchored to #2563EB / #111827)
  useEffect(() => {
    const root = document.documentElement;
    const rgb = hexToRgbTuple(palette.accent);
    root.style.setProperty('--palette-accent', palette.accent);
    root.style.setProperty('--palette-accent-soft', `rgba(${rgb}, 0.12)`);
  }, [palette]);

  const mobileTabs: Array<{ id: MobileTab; label: string; icon: React.ReactNode }> = [
    { id: 'style', label: t('tabStyle'), icon: <Palette size={15} /> },
    { id: 'preview', label: t('tabPreview'), icon: <Eye size={15} /> },
    { id: 'compose', label: t('tabCompose'), icon: <PenTool size={15} /> },
  ];

  return (
    <div
      className="h-full flex flex-col overflow-hidden p-3 lg:p-4 gap-3 lg:gap-4"
      style={{ backgroundColor: 'var(--bento-canvas)' }}
    >
      <StudioHeader />

      {/* Mobile Bento Tab Navigation */}
      <nav className="bento-tile flex lg:hidden p-1.5 gap-1.5 shrink-0 !rounded-[20px]">
        {mobileTabs.map((tab) => {
          const active = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileTab(tab.id)}
              className="flex-1 py-2.5 px-3 rounded-[14px] flex items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer"
              style={
                active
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
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Three-Column Modular Bento Workbench (16px gap) */}
      <div className="flex-1 flex min-h-0 gap-4 overflow-hidden">
        <StyleSidebar mobileVisible={mobileTab === 'style'} />
        <CanvasStage mobileVisible={mobileTab === 'preview'} />
        <ComposerSidebar mobileVisible={mobileTab === 'compose'} />
      </div>

      <ProviderModal />
    </div>
  );
}

export default App;

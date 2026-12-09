import React, { useState } from 'react';
import {
  PenLine,
  LayoutGrid,
  SlidersHorizontal,
  Blocks,
  Sparkles,
  Bot,
  ChevronDown,
  KeyRound,
  Loader2,
  Download,
} from 'lucide-react';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { SegmentedPill } from '@/components/ui/AtelierControls';
import type {
  ExportFormat,
  ExportResolution,
  ExportScope,
  LeftNavTab,
} from '@/types/cardStudio';

const NAV_TABS: Array<{ id: LeftNavTab; label: string; icon: React.ReactNode }> = [
  { id: 'edit', label: '编辑', icon: <PenLine size={13.5} strokeWidth={2.1} /> },
  { id: 'template', label: '模板', icon: <LayoutGrid size={13.5} strokeWidth={2.1} /> },
  { id: 'customize', label: '自定义', icon: <SlidersHorizontal size={13.5} strokeWidth={2.1} /> },
  { id: 'widgets', label: '小组件', icon: <Blocks size={13.5} strokeWidth={2.1} /> },
  { id: 'ai-card', label: 'AI图文', icon: <Sparkles size={13.5} strokeWidth={2.1} /> },
];

interface TopNavBarProps {
  onExport: () => void;
  exportBusy: boolean;
  toast: string;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  onExport,
  exportBusy,
  toast,
}) => {
  const store = useCardStudioStore();
  const { settings, setModalOpen } = useSettingsStore();
  const hasApiKey = Boolean(settings.apiKey.trim());

  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  return (
    <header
      className="h-[62px] px-4 lg:px-5 flex items-center justify-between gap-3 shrink-0 select-none relative z-30"
      onClick={() => exportMenuOpen && setExportMenuOpen(false)}
    >
      {/* Left: Brand Lockup */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => store.setActiveTab('edit')}
          className="inline-flex items-center gap-2.5 cursor-pointer group"
        >
          <span className="w-8 h-8 rounded-[11px] btn-obsidian !p-0 flex items-center justify-center text-[#E7F895]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M4 7.5L12 3L20 7.5L12 12L4 7.5Z" fill="currentColor" />
              <path
                d="M4 12.5L12 17L20 12.5"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 16.5L12 21L20 16.5"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.55"
              />
            </svg>
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-[14px] font-bold tracking-tight text-[#111318]">
              SPARKARD
            </span>
            <span className="hidden sm:inline text-[11px] font-medium text-slate-400">
              灵卡工坊
            </span>
          </div>
        </button>

        {toast && (
          <span className="ml-1 px-3 py-1 rounded-full btn-lime text-[11px] font-semibold animate-popover">
            {toast}
          </span>
        )}
      </div>

      {/* Center: Tactile Recessed Glass Segmented Pill Nav */}
      <nav
        aria-label="主功能导航"
        className="glass-panel p-1 rounded-full flex items-center gap-0.5"
      >
        {NAV_TABS.map((tab) => {
          const active = store.activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => store.setActiveTab(tab.id)}
              className={`h-8 px-3.5 rounded-full text-xs inline-flex items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                active
                  ? 'btn-obsidian font-semibold'
                  : 'text-slate-600 hover:text-[#111318] hover:bg-white/70 font-medium'
              }`}
            >
              <span className={active ? 'text-[#E7F895]' : 'text-slate-400'}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: Tactile Glass + Specular Obsidian Actions */}
      <div
        className="flex items-center gap-2 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          title={hasApiKey ? `当前模型：${settings.model}` : '配置 AI 模型 API Key'}
          className="btn-glass h-[34px] px-3 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span
            className={`w-2 h-2 rounded-full ring-2 ring-white ${
              hasApiKey ? 'bg-emerald-500' : 'bg-amber-400'
            }`}
          />
          <KeyRound size={12.5} className="text-slate-400" />
          <span className="hidden lg:inline max-w-[110px] truncate font-medium">
            {hasApiKey ? settings.model : '配置模型'}
          </span>
        </button>

        <button
          type="button"
          onClick={store.toggleAssistant}
          title={store.assistantOpen ? '收起 AI 助手' : '打开 AI 助手'}
          className={`h-[34px] px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
            store.assistantOpen ? 'btn-obsidian font-semibold' : 'btn-glass'
          }`}
        >
          <Bot size={13.5} className={store.assistantOpen ? 'text-[#E7F895]' : 'text-slate-500'} />
          <span>AI助手</span>
        </button>

        <div className="relative inline-flex items-center rounded-full btn-obsidian p-0 overflow-visible">
          <button
            type="button"
            disabled={exportBusy}
            onClick={() => {
              setExportMenuOpen(false);
              onExport();
            }}
            className="h-[34px] pl-3.5 pr-2.5 rounded-l-full text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 hover:bg-white/[0.06] transition"
          >
            {exportBusy ? (
              <Loader2 size={13} className="animate-spin text-[#E7F895]" />
            ) : (
              <Download size={13} className="text-[#E7F895]" />
            )}
            <span>导出图片</span>
          </button>
          <span className="w-[1px] h-4 bg-white/15 shrink-0" />
          <button
            type="button"
            aria-label="导出选项"
            onClick={() => setExportMenuOpen((v) => !v)}
            className="h-[34px] px-2.5 rounded-r-full text-white/80 hover:text-white hover:bg-white/[0.06] inline-flex items-center justify-center transition cursor-pointer"
          >
            <ChevronDown
              size={13}
              className={`transition-transform duration-150 ${exportMenuOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {exportMenuOpen && (
            <div className="absolute right-0 top-full mt-2.5 w-64 glass-panel !bg-white/96 rounded-2xl p-4 space-y-3.5 text-xs z-50 shadow-[0_18px_44px_-8px_rgba(15,23,42,0.2)] animate-popover text-[#111318]">
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500 block">导出范围</span>
                <SegmentedPill<ExportScope>
                  fullWidth
                  size="sm"
                  value={store.exportSettings.scope}
                  onChange={(scope) => store.updateExportSettings({ scope })}
                  options={[
                    { value: 'current', label: '当前页' },
                    { value: 'all', label: '全部页面' },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500 block">图片格式</span>
                <SegmentedPill<ExportFormat>
                  fullWidth
                  size="sm"
                  value={store.exportSettings.format}
                  onChange={(format) => store.updateExportSettings({ format })}
                  options={[
                    { value: 'png', label: 'PNG 无损' },
                    { value: 'jpg', label: 'JPG 轻量' },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500 block">清晰度</span>
                <SegmentedPill<ExportResolution>
                  fullWidth
                  size="sm"
                  value={store.exportSettings.resolution}
                  onChange={(resolution) => store.updateExportSettings({ resolution })}
                  options={[
                    { value: 'sd', label: '标清' },
                    { value: 'hd', label: '高清 2x' },
                    { value: 'ultra', label: '超清 3x' },
                  ]}
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setExportMenuOpen(false);
                  onExport();
                }}
                className="w-full py-2.5 rounded-xl btn-obsidian text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Download size={13} className="text-[#E7F895]" />
                <span>立即导出</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

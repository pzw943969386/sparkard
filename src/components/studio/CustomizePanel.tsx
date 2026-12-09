import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import { ASPECT_RATIOS, FONT_CHOICE_MAP } from '@/config/cardTemplates';
import {
  AtelierSlider,
  GlassSelect,
  SegmentedPill,
  ToggleSwitch,
} from '@/components/ui/AtelierControls';
import type { CodeThemeId, FontChoiceId, PageMode } from '@/types/cardStudio';

const FONT_OPTIONS: Array<{ value: FontChoiceId; label: string }> = (
  ['template', 'serif', 'sans', 'kaiti', 'rounded', 'mono'] as FontChoiceId[]
).map((k) => ({ value: k, label: FONT_CHOICE_MAP[k].label }));

export const CustomizePanel: React.FC = () => {
  const { customize, updateCustomize, resetTypography } = useCardStudioStore();

  return (
    <div className="h-full flex flex-col glass-panel rounded-[20px] overflow-hidden">
      <div className="h-[52px] px-4 border-b border-slate-900/[0.06] flex items-center justify-between shrink-0 bg-white/45">
        <h2 className="text-[14px] font-bold tracking-tight text-[#111318] m-0">
          自定义排版
        </h2>
        <button
          type="button"
          onClick={resetTypography}
          className="btn-glass h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer"
        >
          <RotateCcw size={11.5} className="text-slate-500" />
          <span>重置</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {/* 卡片设置 Subcard */}
        <section className="glass-subcard rounded-2xl p-3.5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#111318]">页面模式</span>
            <SegmentedPill<PageMode>
              size="sm"
              value={customize.pageMode}
              onChange={(pageMode) => updateCustomize({ pageMode })}
              options={[
                { value: 'single', label: '整页' },
                { value: 'paginated', label: '分页' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#111318]">卡片比例</span>
              <span className="text-[10.5px] px-2 py-0.5 rounded-full lime-banner font-semibold">
                {customize.pageMode === 'paginated' ? '已自动分页' : '点击即分页'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {ASPECT_RATIOS.map((ratio) => {
                const active =
                  customize.pageMode === 'paginated' && customize.aspectRatio === ratio.id;
                return (
                  <button
                    key={ratio.id}
                    type="button"
                    onClick={() =>
                      updateCustomize({ pageMode: 'paginated', aspectRatio: ratio.id })
                    }
                    className={`py-1.5 rounded-xl text-xs font-semibold tabular-nums cursor-pointer ${
                      active ? 'btn-obsidian' : 'btn-glass'
                    }`}
                  >
                    {ratio.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 m-0">
              超出一页高度会自动切分，也支持输入{' '}
              <code className="bg-slate-900/[0.06] text-slate-700 px-1 rounded">===</code> 手动分页
            </p>
          </div>
        </section>

        {/* 字体样式 Subcard */}
        <section className="glass-subcard rounded-2xl p-3.5 space-y-4">
          <h3 className="text-[10.5px] font-semibold text-slate-400 uppercase tracking-[0.1em] m-0">
            字体尺寸与行距
          </h3>

          <AtelierSlider
            label="正文字号"
            value={customize.fontSizeScale}
            min={0.75}
            max={1.45}
            step={0.05}
            onChange={(fontSizeScale) => updateCustomize({ fontSizeScale })}
          />

          <AtelierSlider
            label="行高比例"
            value={customize.lineHeight}
            min={1.25}
            max={2.2}
            step={0.05}
            onChange={(lineHeight) => updateCustomize({ lineHeight })}
          />

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">标题字号跟随正文</span>
              <ToggleSwitch
                size="sm"
                checked={customize.headingFollowBody}
                onChange={(headingFollowBody) => updateCustomize({ headingFollowBody })}
                ariaLabel="标题字号跟随正文"
              />
            </div>
            {!customize.headingFollowBody && (
              <AtelierSlider
                label="自定义标题缩放"
                value={customize.headingScale}
                min={0.8}
                max={2.0}
                step={0.05}
                onChange={(headingScale) => updateCustomize({ headingScale })}
              />
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">表格字号跟随正文</span>
              <ToggleSwitch
                size="sm"
                checked={customize.tableFollowBody}
                onChange={(tableFollowBody) => updateCustomize({ tableFollowBody })}
                ariaLabel="表格字号跟随正文"
              />
            </div>
            {!customize.tableFollowBody && (
              <AtelierSlider
                label="自定义表格缩放"
                value={customize.tableScale}
                min={0.7}
                max={1.4}
                step={0.05}
                onChange={(tableScale) => updateCustomize({ tableScale })}
              />
            )}
          </div>
        </section>

        {/* 字体与段落 Subcard */}
        <section className="glass-subcard rounded-2xl p-3.5 space-y-3.5">
          <h3 className="text-[10.5px] font-semibold text-slate-400 uppercase tracking-[0.1em] m-0">
            字体与段落
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-slate-500 block">标题字体</span>
              <GlassSelect<FontChoiceId>
                value={customize.headingFont}
                options={FONT_OPTIONS}
                onChange={(headingFont) => updateCustomize({ headingFont })}
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-slate-500 block">正文字体</span>
              <GlassSelect<FontChoiceId>
                value={customize.bodyFont}
                options={FONT_OPTIONS}
                onChange={(bodyFont) => updateCustomize({ bodyFont })}
              />
            </div>
          </div>

          <AtelierSlider
            label="段落间距"
            value={customize.paragraphSpacing}
            min={0.5}
            max={2.4}
            step={0.1}
            formatValue={(v) => v.toFixed(1)}
            onChange={(paragraphSpacing) => updateCustomize({ paragraphSpacing })}
          />

          <div className="flex items-center justify-between pt-0.5">
            <span className="text-xs font-medium text-slate-700">段落首行缩进</span>
            <ToggleSwitch
              size="sm"
              checked={customize.firstLineIndent}
              onChange={(firstLineIndent) => updateCustomize({ firstLineIndent })}
              ariaLabel="段落首行缩进"
            />
          </div>
        </section>

        {/* 代码块主题 Subcard */}
        <section className="glass-subcard rounded-2xl p-3.5 space-y-2.5">
          <h3 className="text-[10.5px] font-semibold text-slate-400 uppercase tracking-[0.1em] m-0">
            代码块主题
          </h3>
          <SegmentedPill<CodeThemeId>
            fullWidth
            size="sm"
            value={customize.codeTheme}
            onChange={(codeTheme) => updateCustomize({ codeTheme })}
            options={[
              { value: 'dark', label: '深色主题' },
              { value: 'light', label: '浅色主题' },
              { value: 'warm', label: '暖纸主题' },
            ]}
          />
        </section>
      </div>
    </div>
  );
};

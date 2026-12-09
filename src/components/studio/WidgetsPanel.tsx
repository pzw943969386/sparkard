import React from 'react';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import {
  GlassSelect,
  SegmentedPill,
  ToggleSwitch,
} from '@/components/ui/AtelierControls';
import type {
  DateFormatId,
  FooterLayoutId,
  HeaderLayoutId,
  WidgetScope,
} from '@/types/cardStudio';

const SCOPE_OPTIONS: Array<{ value: WidgetScope; label: string }> = [
  { value: 'all', label: '每页都显示' },
  { value: 'first-only', label: '仅第 1 页' },
  { value: 'from-second', label: '从第 2 页起' },
];

const DATE_FORMAT_OPTIONS: Array<{ value: DateFormatId; label: string }> = [
  { value: 'zh', label: '2026年12月09日' },
  { value: 'iso', label: '2026-12-09' },
  { value: 'dot', label: '2026.12.09' },
  { value: 'short', label: '12/09' },
];

export const WidgetsPanel: React.FC = () => {
  const { widgets, updateWidgets } = useCardStudioStore();

  return (
    <div className="h-full flex flex-col glass-panel rounded-[20px] overflow-hidden">
      <div className="h-[52px] px-4 border-b border-slate-900/[0.06] flex items-center justify-between shrink-0 bg-white/45">
        <h2 className="text-[14px] font-bold tracking-tight text-[#111318] m-0">
          页头、页脚与水印
        </h2>
        <span className="text-[10.5px] font-medium text-slate-400">小组件</span>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {/* 页头设置 */}
        <section className="glass-subcard rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#111318] block">页头栏</span>
              <span className="text-[10.5px] text-slate-400">品牌标识与副标题</span>
            </div>
            <ToggleSwitch
              checked={widgets.headerEnabled}
              onChange={(headerEnabled) => updateWidgets({ headerEnabled })}
              ariaLabel="开关页头栏"
            />
          </div>

          {widgets.headerEnabled && (
            <div className="space-y-2.5 pt-1 border-t border-slate-900/[0.05]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 shrink-0">显示范围</span>
                <GlassSelect<WidgetScope>
                  size="sm"
                  className="w-36"
                  value={widgets.headerScope}
                  options={SCOPE_OPTIONS}
                  onChange={(headerScope) => updateWidgets({ headerScope })}
                />
              </div>

              <SegmentedPill<HeaderLayoutId>
                fullWidth
                size="sm"
                value={widgets.headerLayout}
                onChange={(headerLayout) => updateWidgets({ headerLayout })}
                options={[
                  { value: 'text-text', label: '文本+文本' },
                  { value: 'date-text', label: '日期+文本' },
                  { value: 'logo-date', label: 'LOGO+日期' },
                ]}
              />

              {widgets.headerLayout !== 'date-text' && (
                <input
                  type="text"
                  value={widgets.headerText1}
                  onChange={(e) => updateWidgets({ headerText1: e.target.value })}
                  placeholder="左侧品牌或标题"
                  className="atelier-field w-full px-3 py-2 rounded-xl text-xs"
                />
              )}

              {widgets.headerLayout !== 'logo-date' && (
                <input
                  type="text"
                  value={widgets.headerText2}
                  onChange={(e) => updateWidgets({ headerText2: e.target.value })}
                  placeholder="右侧副标题或 Slogan"
                  className="atelier-field w-full px-3 py-2 rounded-xl text-xs"
                />
              )}
            </div>
          )}
        </section>

        {/* 页脚设置 */}
        <section className="glass-subcard rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#111318] block">页脚栏</span>
              <span className="text-[10.5px] text-slate-400">作者署名、日期或页码</span>
            </div>
            <ToggleSwitch
              checked={widgets.footerEnabled}
              onChange={(footerEnabled) => updateWidgets({ footerEnabled })}
              ariaLabel="开关页脚栏"
            />
          </div>

          {widgets.footerEnabled && (
            <div className="space-y-2.5 pt-1 border-t border-slate-900/[0.05]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 shrink-0">显示范围</span>
                <GlassSelect<WidgetScope>
                  size="sm"
                  className="w-36"
                  value={widgets.footerScope}
                  options={SCOPE_OPTIONS}
                  onChange={(footerScope) => updateWidgets({ footerScope })}
                />
              </div>

              <SegmentedPill<FooterLayoutId>
                fullWidth
                size="sm"
                value={widgets.footerLayout}
                onChange={(footerLayout) => updateWidgets({ footerLayout })}
                options={[
                  { value: 'text-date', label: '文本+日期' },
                  { value: 'text-page', label: '文本+页码' },
                  { value: 'text-only', label: '纯文本' },
                ]}
              />

              <input
                type="text"
                value={widgets.footerText}
                onChange={(e) => updateWidgets({ footerText: e.target.value })}
                placeholder="页脚署名或说明"
                className="atelier-field w-full px-3 py-2 rounded-xl text-xs"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={widgets.footerDate}
                  onChange={(e) => updateWidgets({ footerDate: e.target.value })}
                  className="atelier-field px-2.5 py-1.5 rounded-xl text-xs"
                />
                <GlassSelect<DateFormatId>
                  size="sm"
                  value={widgets.footerDateFormat}
                  options={DATE_FORMAT_OPTIONS}
                  onChange={(footerDateFormat) => updateWidgets({ footerDateFormat })}
                />
              </div>
            </div>
          )}
        </section>

        {/* 水印设置 */}
        <section className="glass-subcard rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#111318] block">底部水印</span>
              <span className="text-[10.5px] text-slate-400">可自由开关或自定义文案</span>
            </div>
            <ToggleSwitch
              checked={widgets.watermarkEnabled}
              onChange={(watermarkEnabled) => updateWidgets({ watermarkEnabled })}
              ariaLabel="开关底部水印"
            />
          </div>
          {widgets.watermarkEnabled && (
            <input
              type="text"
              value={widgets.watermarkText}
              onChange={(e) => updateWidgets({ watermarkText: e.target.value })}
              placeholder="自定义底部水印文案"
              className="atelier-field w-full px-3 py-2 rounded-xl text-xs"
            />
          )}
        </section>
      </div>
    </div>
  );
};

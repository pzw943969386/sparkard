import React, { useState } from 'react';
import { Loader2, KeyRound, Wand2 } from 'lucide-react';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { requestCompletion } from '@/lib/llmGateway';
import { GlassSelect } from '@/components/ui/AtelierControls';

const AI_STYLE_PRESETS = [
  { id: 'auto', label: '极光薄荷', templateId: 'atelier-mint' },
  { id: 'blush', label: '极光柔雾', templateId: 'atelier-blush' },
  { id: 'obsidian', label: '深空曜石', templateId: 'atelier-obsidian' },
  { id: 'shouzhang', label: '手帐风', templateId: 'shouzhang' },
  { id: 'classical', label: '中国雅韵', templateId: 'classical-yayun' },
  { id: 'paper', label: '复古纸张', templateId: 'vintage-paper' },
  { id: 'morandi', label: '莫兰迪优雅', templateId: 'morandi-pink' },
  { id: 'gradient', label: '潮流渐变', templateId: 'grad-sunset' },
];

const QUICK_TOPICS = [
  '21天高效习惯养成指南',
  '小红书爆款图文排版心法',
  '职场向上汇报的 4 个公式',
  '月薪一万的极简存钱账本',
  '如何高质量读完一本书',
  '周末低成本高质量放松清单',
];

export const AiCardPanel: React.FC = () => {
  const { setMarkdown, setTemplateId, updateCustomize } = useCardStudioStore();
  const { settings, setModalOpen } = useSettingsStore();

  const [topic, setTopic] = useState('');
  const [contentMode, setContentMode] = useState<'free' | 'faithful'>('free');
  const [pageMode, setPageMode] = useState<'single' | 'paginated'>('paginated');
  const [styleId, setStyleId] = useState('auto');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (overrideTopic?: string) => {
    const promptText = (overrideTopic ?? topic).trim();
    if (!promptText) {
      setError('请先输入主题或粘贴原文内容');
      return;
    }
    if (!settings.apiKey.trim()) {
      setModalOpen(true);
      return;
    }

    setError('');
    setLoading(true);

    const chosenStyle = AI_STYLE_PRESETS.find((s) => s.id === styleId) ?? AI_STYLE_PRESETS[0];
    setTemplateId(chosenStyle.templateId);
    updateCustomize({ pageMode });

    const systemPrompt =
      contentMode === 'faithful'
        ? `你是一位顶级图文卡片排版编辑。请严格忠实于用户原文核心信息，不编造事实，将其整理为清晰美观的 Markdown 卡片格式。
要求：
- 使用 # 主标题、## 二级标题、列表、**加粗**、==高亮关键词== 和 > 金句引用。
- ${pageMode === 'paginated' ? '按 3~5 张小红书卡片的节奏拆分，每张卡片之间用单独一行的 === 分隔。第 1 张作为封面/导语，最后 1 张作为总结金句。' : '排版为一页结构紧凑的长图文卡片，不要使用 === 分页符。'}
- 直接输出 Markdown 正文，不要包裹在代码块里，不要附加解释。`
        : `你是一位小红书高赞图文策划兼编辑。请围绕用户主题创作一篇结构清晰、干货满满、适合制作图文卡片的 Markdown 内容。
要求：
- 善用 # 主标题、## 二级标题、有序/无序列表、**加粗**、==重点高亮==、> 金句引用。
- 风格倾向：${chosenStyle.label}。
- ${pageMode === 'paginated' ? '拆分为 3~5 页卡片，每页之间用单独一行的 === 分隔，单页字数精炼在 120~200 字，适合 3:4 竖版卡片阅读。' : '输出为一张信息密度适中、层次分明的完整长卡片。'}
- 直接输出 Markdown 正文，不要使用 \`\`\`markdown 包裹，不要添加开场白或结束语。`;

    try {
      const result = await requestCompletion({
        settings,
        system: systemPrompt,
        messages: [{ role: 'user', content: promptText }],
        maxTokens: 2000,
        stream: true,
        onToken: (acc) => {
          if (acc.trim()) {
            setMarkdown(acc.replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/, ''));
          }
        },
      });
      const cleaned = result.replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/, '').trim();
      if (cleaned) {
        setMarkdown(cleaned);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败，请检查模型配置');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col glass-panel rounded-[20px] overflow-hidden">
      <div className="h-[52px] px-4 border-b border-slate-900/[0.06] flex items-center justify-between shrink-0 bg-white/45">
        <h2 className="text-[14px] font-bold tracking-tight text-[#111318] m-0">
          AI 图文工坊
        </h2>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-glass h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer"
        >
          <KeyRound size={11.5} className="text-slate-500" />
          <span>{settings.apiKey ? '已配模型' : '配置 API'}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        <div className="glass-subcard rounded-2xl p-3.5 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-slate-500 block">创作模式</span>
              <GlassSelect<'free' | 'faithful'>
                value={contentMode}
                onChange={setContentMode}
                options={[
                  { value: 'free', label: '自由创作（扩写）' },
                  { value: 'faithful', label: '忠实原文（排版）' },
                ]}
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-slate-500 block">卡片形态</span>
              <GlassSelect<'single' | 'paginated'>
                value={pageMode}
                onChange={setPageMode}
                options={[
                  { value: 'paginated', label: '多图分页' },
                  { value: 'single', label: '单张长图文' },
                ]}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-slate-500 block">
              输入主题或粘贴原文
            </label>
            <textarea
              rows={4}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="例如：写一组适合小红书发布的「早睡早起 7 天自救指南」干货卡片..."
              className="atelier-field w-full rounded-xl p-3 text-xs leading-relaxed resize-none"
            />
          </div>
        </div>

        <div className="glass-subcard rounded-2xl p-3.5 space-y-2.5">
          <span className="text-[11px] font-medium text-slate-500 block">自动匹配风格</span>
          <div className="grid grid-cols-2 gap-1.5">
            {AI_STYLE_PRESETS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStyleId(s.id)}
                className={`py-2 px-3 rounded-xl text-xs text-left cursor-pointer ${
                  styleId === s.id ? 'btn-obsidian font-semibold' : 'btn-glass font-medium'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-subcard rounded-2xl p-3.5 space-y-2">
          <span className="text-[11px] font-medium text-slate-500 block">灵感示例（点击即填）</span>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TOPICS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setTopic(q)}
                className="btn-glass px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50/90 border border-rose-200/70 text-rose-600 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Bottom Primary CTA */}
      <div className="p-3 border-t border-slate-900/[0.06] bg-white/45 shrink-0">
        <button
          type="button"
          disabled={loading}
          onClick={() => handleGenerate()}
          className="w-full py-2.5 px-4 rounded-full btn-obsidian text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={14} className="animate-spin text-[#E7F895]" />
          ) : (
            <Wand2 size={14} className="text-[#E7F895]" />
          )}
          <span>{loading ? '正在生成卡片...' : '一键生成图文卡片'}</span>
        </button>
      </div>
    </div>
  );
};

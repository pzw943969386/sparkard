import React, { useState } from 'react';
import { X, Globe, Loader2 } from 'lucide-react';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { requestCompletion } from '@/lib/llmGateway';

export const WebImportModal: React.FC = () => {
  const { webImportOpen, setWebImportOpen, setMarkdown } = useCardStudioStore();
  const { settings, setModalOpen } = useSettingsStore();

  const [url, setUrl] = useState('');
  const [mode, setMode] = useState<'summary' | 'full'>('summary');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!webImportOpen) return null;

  const handleImport = async () => {
    const target = url.trim();
    if (!target) {
      setError('请输入网页链接');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const resp = await fetch('/api/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });
      const data = (await resp.json()) as { content?: string; error?: string };
      if (!resp.ok || !data.content) {
        throw new Error(data.error || '未能提取网页内容');
      }

      if (mode === 'full') {
        setMarkdown(data.content);
        setWebImportOpen(false);
        setUrl('');
        return;
      }

      // Summary mode using configured LLM (fallback to full text if no key)
      if (!settings.apiKey.trim()) {
        setMarkdown(data.content);
        setWebImportOpen(false);
        setUrl('');
        setModalOpen(true);
        return;
      }

      const distilled = await requestCompletion({
        settings,
        system:
          '请将下面提取的网页文章精炼整理为适合图文卡片展示的 Markdown 格式：保留核心标题（#）、3~5 个要点小标题（##）与简洁列表，关键词用 ==高亮==，末尾加一句 > 核心金句。直接输出 Markdown，不要包裹代码块。',
        messages: [{ role: 'user', content: data.content.slice(0, 6000) }],
        maxTokens: 1600,
        stream: false,
      });

      setMarkdown(
        distilled.replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/, '').trim()
      );
      setWebImportOpen(false);
      setUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '网页导入失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setWebImportOpen(false);
      }}
    >
      <div className="w-full max-w-md glass-panel !bg-white/92 rounded-[24px] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-900/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-xl bg-[#111318] text-[#E7F895] flex items-center justify-center">
              <Globe size={14} />
            </span>
            <h2 className="text-sm font-bold text-[#111318] m-0">网页导入</h2>
          </div>
          <button
            type="button"
            onClick={() => setWebImportOpen(false)}
            className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 block">
              粘贴文章链接（支持公众号、博客、资讯页）
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://mp.weixin.qq.com/s/..."
              className="atelier-field w-full px-3.5 py-2.5 rounded-xl text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setMode('summary')}
              className={`p-3 rounded-2xl text-left cursor-pointer ${
                mode === 'summary' ? 'btn-lime' : 'btn-glass'
              }`}
            >
              <div className="text-xs font-semibold text-[#111318]">提炼内容</div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                AI 浓缩重点，适合卡片展示
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMode('full')}
              className={`p-3 rounded-2xl text-left cursor-pointer ${
                mode === 'full' ? 'btn-lime' : 'btn-glass'
              }`}
            >
              <div className="text-xs font-semibold text-[#111318]">提取全文</div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                保留原始正文结构直接导入
              </div>
            </button>
          </div>

          {error && <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 text-xs">{error}</div>}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setWebImportOpen(false)}
              className="btn-glass px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleImport}
              className="btn-obsidian px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {loading && <Loader2 size={13} className="animate-spin text-[#E7F895]" />}
              <span>{loading ? '正在提取...' : '开始导入'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

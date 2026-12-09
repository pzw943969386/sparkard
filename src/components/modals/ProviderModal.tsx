import { useState } from 'react';
import { X, CheckCircle2, AlertTriangle, Loader2, Trash2, KeyRound } from 'lucide-react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { PROVIDER_LIST, PROVIDER_PRESETS } from '@/config/providers';
import { verifyProviderConnection } from '@/lib/llmGateway';
import { ToggleSwitch } from '@/components/ui/AtelierControls';
import type { LLMProviderId, LLMSettings } from '@/types/cardStudio';

export function ProviderModal() {
  const modalOpen = useSettingsStore((s) => s.modalOpen);
  if (!modalOpen) return null;
  return <ProviderModalDialog />;
}

function ProviderModalDialog() {
  const { settings, setModalOpen, updateSettings, resetSettings } = useSettingsStore();
  const [draft, setDraft] = useState<LLMSettings>(settings);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const selectProvider = (provider: LLMProviderId) => {
    const preset = PROVIDER_PRESETS[provider];
    setDraft((prev) => ({
      ...prev,
      provider,
      baseUrl: preset.defaultBaseUrl,
      model: preset.defaultModel,
    }));
    setFeedback(null);
  };

  const handleTestAndSave = async () => {
    if (!draft.apiKey.trim()) {
      setFeedback({ type: 'err', text: '请先输入 API Key' });
      return;
    }
    setTesting(true);
    setFeedback(null);
    const result = await verifyProviderConnection(draft);
    setTesting(false);
    if (result.ok) {
      updateSettings(draft);
      setFeedback({ type: 'ok', text: '连接测试通过，已保存配置' });
      window.setTimeout(() => setModalOpen(false), 650);
    } else {
      setFeedback({ type: 'err', text: result.message });
    }
  };

  const handleSaveDirect = () => {
    updateSettings(draft);
    setModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setModalOpen(false);
      }}
    >
      <div className="w-full max-w-md glass-panel !bg-white/94 rounded-[24px] shadow-2xl overflow-hidden animate-popover">
        <div className="px-5 py-4 border-b border-slate-900/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-xl btn-obsidian !p-0 text-[#E7F895] flex items-center justify-center">
              <KeyRound size={14} />
            </span>
            <h2 className="text-sm font-bold text-[#111318] m-0">配置 AI 模型（本地直连）</h2>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="btn-glass w-7 h-7 rounded-full flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-2">服务商</label>
            <div className="grid grid-cols-2 gap-2">
              {PROVIDER_LIST.map((item) => {
                const selected = draft.provider === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectProvider(item.id)}
                    className={`px-3 py-2 rounded-xl text-xs cursor-pointer ${
                      selected ? 'btn-obsidian font-semibold' : 'btn-glass font-medium'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="llm-base-url" className="block text-xs font-medium text-slate-600 mb-1.5">
              接口地址 (Base URL)
            </label>
            <input
              id="llm-base-url"
              type="text"
              value={draft.baseUrl}
              onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              placeholder="https://api.openai.com/v1"
              className="atelier-field w-full px-3.5 py-2 rounded-xl text-xs font-mono"
            />
          </div>

          <div>
            <label htmlFor="llm-api-key" className="block text-xs font-medium text-slate-600 mb-1.5">
              API Key（仅保存在当前浏览器）
            </label>
            <input
              id="llm-api-key"
              type="password"
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
              placeholder="sk-..."
              className="atelier-field w-full px-3.5 py-2 rounded-xl text-xs font-mono"
            />
          </div>

          <div>
            <label htmlFor="llm-model" className="block text-xs font-medium text-slate-600 mb-1.5">
              模型名称
            </label>
            <input
              id="llm-model"
              type="text"
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              placeholder="qwen-plus / gpt-4o-mini"
              className="atelier-field w-full px-3.5 py-2 rounded-xl text-xs font-mono"
            />
          </div>

          {draft.provider === 'aliyun' && (
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl glass-subcard">
              <span className="text-xs font-medium text-slate-700">开启联网搜索增强</span>
              <ToggleSwitch
                size="sm"
                checked={draft.webSearch}
                onChange={(webSearch) => setDraft({ ...draft, webSearch })}
                ariaLabel="开启联网搜索增强"
              />
            </div>
          )}

          {feedback && (
            <div
              className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                feedback.type === 'ok'
                  ? 'lime-banner font-medium'
                  : 'bg-rose-50 border border-rose-200/70 text-rose-600'
              }`}
            >
              {feedback.type === 'ok' ? (
                <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={handleSaveDirect}
              disabled={testing}
              className="btn-glass flex-1 py-2.5 rounded-full text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              直接保存
            </button>
            <button
              type="button"
              onClick={handleTestAndSave}
              disabled={testing}
              className="btn-obsidian flex-1 py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {testing && <Loader2 size={14} className="animate-spin text-[#E7F895]" />}
              <span>{testing ? '测试中...' : '测试并保存'}</span>
            </button>
          </div>

          {settings.apiKey && (
            <button
              type="button"
              onClick={() => {
                resetSettings();
                setModalOpen(false);
              }}
              className="w-full py-2 rounded-full text-xs font-medium text-rose-500 bg-rose-50/80 border border-rose-200/60 hover:bg-rose-100/80 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Trash2 size={13} />
              <span>清除本地配置</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

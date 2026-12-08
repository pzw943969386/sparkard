import { useState } from 'react';
import { X, CheckCircle2, AlertTriangle, Loader2, Trash2, KeyRound } from 'lucide-react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useStudioStore } from '@/stores/useStudioStore';
import { PROVIDER_LIST, PROVIDER_PRESETS } from '@/config/providers';
import { verifyProviderConnection } from '@/lib/llmGateway';
import { translate } from '@/lib/i18n';
import type { LLMProviderId, LLMSettings } from '@/types/studio';

export function ProviderModal() {
  const modalOpen = useSettingsStore((s) => s.modalOpen);
  if (!modalOpen) return null;
  return <ProviderModalDialog />;
}

function ProviderModalDialog() {
  const { settings, setModalOpen, updateSettings, resetSettings } =
    useSettingsStore();
  const { language } = useStudioStore();
  const t = (k: Parameters<typeof translate>[1]) => translate(language, k);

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
      setFeedback({ type: 'err', text: t('apiKeyPlaceholder') });
      return;
    }
    setTesting(true);
    setFeedback(null);
    const result = await verifyProviderConnection(draft);
    setTesting(false);
    if (result.ok) {
      updateSettings(draft);
      setFeedback({ type: 'ok', text: t('testPassed') });
      window.setTimeout(() => setModalOpen(false), 750);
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
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setModalOpen(false);
      }}
    >
      <div
        className="w-full max-w-md rounded-[28px] p-4 flex flex-col gap-3.5"
        style={{
          backgroundColor: 'var(--bento-canvas)',
          boxShadow: '0 24px 64px rgba(17, 24, 39, 0.24)',
        }}
      >
        {/* Header Bento Tile */}
        <div className="bento-tile px-5 py-4 !rounded-[22px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-[12px] flex items-center justify-center"
              style={{
                backgroundColor: 'var(--bento-accent-soft)',
                color: 'var(--bento-accent)',
              }}
            >
              <KeyRound size={16} strokeWidth={2.3} />
            </span>
            <h2
              className="text-sm font-extrabold tracking-tight m-0"
              style={{ color: 'var(--bento-ink)' }}
            >
              {t('modalTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="bento-surface-chip w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body Bento Tile */}
        <div className="bento-tile p-5 !rounded-[22px] space-y-4">
          <div>
            <label
              className="block text-xs font-bold mb-2"
              style={{ color: 'var(--bento-ink-secondary)' }}
            >
              {t('providerLabel')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PROVIDER_LIST.map((item) => {
                const selected = draft.provider === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectProvider(item.id)}
                    className="px-3.5 py-2.5 rounded-[14px] text-xs font-bold transition-all cursor-pointer"
                    style={
                      selected
                        ? {
                            backgroundColor: 'var(--bento-ink)',
                            color: 'var(--bento-card)',
                          }
                        : {
                            backgroundColor: 'var(--bento-subtle)',
                            color: 'var(--bento-ink-secondary)',
                          }
                    }
                  >
                    {language === 'zh' ? item.labelZh : item.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              className="block text-xs font-bold mb-1.5"
              style={{ color: 'var(--bento-ink-secondary)' }}
            >
              {t('baseUrl')}
            </label>
            <input
              type="text"
              value={draft.baseUrl}
              onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              placeholder={t('baseUrlPlaceholder')}
              className="bento-input w-full px-3.5 py-2.5 text-xs font-mono"
            />
          </div>

          <div>
            <label
              className="block text-xs font-bold mb-1.5"
              style={{ color: 'var(--bento-ink-secondary)' }}
            >
              {t('apiKeyLabel')}
            </label>
            <input
              type="password"
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
              placeholder={t('apiKeyPlaceholder')}
              className="bento-input w-full px-3.5 py-2.5 text-xs font-mono"
            />
          </div>

          <div>
            <label
              className="block text-xs font-bold mb-1.5"
              style={{ color: 'var(--bento-ink-secondary)' }}
            >
              {t('model')}
            </label>
            <input
              type="text"
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              placeholder={t('modelPlaceholder')}
              className="bento-input w-full px-3.5 py-2.5 text-xs font-mono"
            />
          </div>

          {draft.provider === 'aliyun' && (
            <label
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-[14px] text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--bento-subtle)',
                color: 'var(--bento-ink-secondary)',
              }}
            >
              <input
                type="checkbox"
                checked={draft.webSearch}
                onChange={(e) => setDraft({ ...draft, webSearch: e.target.checked })}
                className="accent-blue-600 w-4 h-4 rounded"
              />
              <span>{t('webSearch')}</span>
            </label>
          )}

          {feedback && (
            <div
              className="p-3 rounded-[16px] text-xs font-semibold flex items-start gap-2"
              style={
                feedback.type === 'ok'
                  ? {
                      backgroundColor: 'rgba(16, 185, 129, 0.12)',
                      color: '#059669',
                    }
                  : {
                      backgroundColor: 'rgba(244, 63, 94, 0.1)',
                      color: '#E11D48',
                    }
              }
            >
              {feedback.type === 'ok' ? (
                <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleSaveDirect}
              disabled={testing}
              className="bento-surface-chip flex-1 py-3 rounded-[16px] text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {t('saveDirect')}
            </button>
            <button
              type="button"
              onClick={handleTestAndSave}
              disabled={testing}
              className="flex-1 py-3 rounded-[16px] text-xs font-extrabold text-white flex items-center justify-center gap-1.5 cursor-pointer transition-all hover:brightness-105 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--bento-accent)',
                boxShadow: '0 6px 16px rgba(37, 99, 235, 0.25)',
              }}
            >
              {testing && <Loader2 size={14} className="animate-spin" />}
              <span>{testing ? t('testing') : t('testAndSave')}</span>
            </button>
          </div>

          {settings.apiKey && (
            <button
              type="button"
              onClick={() => {
                resetSettings();
                setModalOpen(false);
              }}
              className="w-full py-2.5 rounded-[14px] text-xs font-bold text-rose-500 flex items-center justify-center gap-1.5 cursor-pointer transition-colors hover:bg-rose-500/15"
              style={{ backgroundColor: 'rgba(244, 63, 94, 0.08)' }}
            >
              <Trash2 size={13} />
              <span>{t('clearConfig')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

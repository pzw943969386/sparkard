import React, { useRef, useState } from 'react';
import {
  X,
  Sparkles,
  ArrowUp,
  MessageSquarePlus,
  Globe,
  Loader2,
  ArrowLeftToLine,
  KeyRound,
} from 'lucide-react';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { requestCompletion, type ChatMessage } from '@/lib/llmGateway';

const QUICK_PROMPTS = [
  '帮我把当前卡片内容润色得更有网感，适合发小红书',
  '整理「深度工作」的 5 个核心要点，写成卡片 Markdown',
  '写一段治愈系深夜读书笔记，带金句引用',
];

export const AiAssistantPanel: React.FC = () => {
  const {
    setAssistantOpen,
    assistantMessages,
    addAssistantMessage,
    updateAssistantMessage,
    clearAssistantMessages,
    markdown,
    setMarkdown,
  } = useCardStudioStore();
  const { settings, updateSettings, setModalOpen } = useSettingsStore();

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;
    if (!settings.apiKey.trim()) {
      setModalOpen(true);
      return;
    }

    setInput('');
    addAssistantMessage('user', text);
    const assistantMsgId = addAssistantMessage('assistant', '');
    setSending(true);

    const history: ChatMessage[] = [
      ...assistantMessages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      })),
      {
        role: 'user',
        content: `当前编辑器内容（供参考，如用户要求润色或改写请基于此）：\n---\n${markdown.slice(0, 1500)}\n---\n\n用户请求：${text}`,
      },
    ];

    try {
      const reply = await requestCompletion({
        settings,
        system:
          '你是灵卡文卡的 AI 写作助手，擅长整理知识、提炼金句、发散灵感和排版 Markdown 图文卡片。回复请尽量简洁清晰，如果是成稿建议直接用 Markdown 格式（支持 # 标题、==高亮==、> 引用、=== 分页），方便用户一键填入编辑器。',
        messages: history,
        maxTokens: 1600,
        stream: true,
        onToken: (acc) => {
          updateAssistantMessage(assistantMsgId, acc);
          scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
        },
      });
      updateAssistantMessage(assistantMsgId, reply);
    } catch (err) {
      updateAssistantMessage(
        assistantMsgId,
        `请求失败：${err instanceof Error ? err.message : '请检查 AI 模型配置'}`
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <aside className="w-[300px] xl:w-[328px] shrink-0 h-full glass-panel rounded-[20px] overflow-hidden flex flex-col">
      {/* Unified 52px Architectural Header */}
      <div className="h-[52px] px-4 border-b border-slate-900/[0.06] flex items-center justify-between shrink-0 bg-white/45">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#111318]" />
          <h2 className="text-[14px] font-bold tracking-tight text-[#111318] m-0">
            AI 助手
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            title="配置 AI 模型"
            className="btn-glass h-7 px-2.5 rounded-full text-[10.5px] font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <KeyRound size={11} className="text-slate-500" />
            <span className="max-w-[82px] truncate">
              {settings.apiKey ? settings.model : '配置模型'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setAssistantOpen(false)}
            className="btn-glass w-7 h-7 rounded-full flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <X size={13.5} />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {assistantMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-2">
            <div className="w-11 h-11 rounded-2xl bg-[#111318] text-[#E7F895] flex items-center justify-center mb-3 shadow-[0_8px_20px_rgba(17,19,24,0.16)]">
              <Sparkles size={20} />
            </div>
            <h3 className="text-sm font-bold text-[#111318] mb-1">你好！我是 AI 助手</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-5">
              我可以帮你整理知识、润色文案、提炼金句，生成内容可一键填入卡片。
            </p>
            <div className="w-full space-y-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="w-full text-left px-3.5 py-2.5 rounded-2xl btn-glass text-xs leading-relaxed cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          assistantMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap break-words ${
                  msg.role === 'user'
                    ? 'bg-[#111318] text-white rounded-br-sm shadow-xs'
                    : 'bg-white/90 border border-slate-900/[0.06] text-slate-700 rounded-bl-sm shadow-2xs'
                }`}
              >
                {msg.content || (
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <Loader2 size={12} className="animate-spin" />
                    思考中...
                  </span>
                )}
              </div>
              {msg.role === 'assistant' && msg.content && !sending && (
                <button
                  type="button"
                  onClick={() =>
                    setMarkdown(
                      msg.content.replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/, '').trim()
                    )
                  }
                  className="mt-1.5 px-3 py-1 rounded-full btn-lime text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeftToLine size={11.5} />
                  <span>一键填入编辑器</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Bottom Pill Composer */}
      <div className="p-3 shrink-0 bg-white/35 border-t border-slate-900/[0.05]">
        <div className="bg-white/90 rounded-2xl border border-slate-900/[0.08] shadow-xs p-2.5 flex flex-col gap-2 focus-within:border-[#111318] transition">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="输入消息，按 Enter 发送，Shift+Enter 换行..."
            className="w-full resize-none border-0 outline-none text-xs text-[#111318] placeholder:text-slate-400 bg-transparent leading-relaxed"
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                type="button"
                title="新建对话"
                onClick={clearAssistantMessages}
                className="w-7 h-7 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <MessageSquarePlus size={14} />
              </button>
              {settings.provider === 'aliyun' && (
                <button
                  type="button"
                  title={settings.webSearch ? '已开启联网搜索' : '开启联网搜索'}
                  onClick={() => updateSettings({ webSearch: !settings.webSearch })}
                  className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition ${
                    settings.webSearch
                      ? 'bg-[#111318] text-[#E7F895]'
                      : 'text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <Globe size={14} />
                </button>
              )}
            </div>
            <button
              type="button"
              disabled={sending || !input.trim()}
              onClick={() => handleSend()}
              className="w-7 h-7 rounded-full btn-obsidian !p-0 text-[#E7F895] flex items-center justify-center cursor-pointer disabled:opacity-35"
            >
              {sending ? <Loader2 size={13} className="animate-spin" /> : <ArrowUp size={14} />}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

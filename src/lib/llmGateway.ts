import type { LLMSettings } from '@/types/cardStudio';
import { PROVIDER_PRESETS } from '@/config/providers';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface CompletionOptions {
  settings: LLMSettings;
  system: string;
  messages: ChatMessage[];
  maxTokens: number;
  stream?: boolean;
  onToken?: (accumulatedContent: string) => void;
  signal?: AbortSignal;
}

const PROXY_ENDPOINT = '/api/llm';

export async function requestCompletion(options: CompletionOptions): Promise<string> {
  const {
    settings,
    system,
    messages,
    maxTokens,
    stream = true,
    onToken,
    signal,
  } = options;

  const preset = PROVIDER_PRESETS[settings.provider];
  const baseUrl = settings.baseUrl.trim() || preset.defaultBaseUrl;
  const model = settings.model.trim() || preset.defaultModel;

  const response = await fetch(PROXY_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      provider: settings.provider,
      baseUrl,
      apiKey: settings.apiKey.trim(),
      model,
      system,
      messages,
      maxTokens,
      stream,
      webSearch: settings.webSearch,
    }),
  });

  if (!response.ok) {
    const raw = await response.text();
    let detail = raw;
    try {
      const parsed = JSON.parse(raw) as {
        error?: string | { message?: string };
        message?: string;
      };
      if (typeof parsed.error === 'string') detail = parsed.error;
      else if (parsed.error?.message) detail = parsed.error.message;
      else if (parsed.message) detail = parsed.message;
    } catch {
      // keep raw text
    }
    throw new Error(detail || `HTTP ${response.status}`);
  }

  if (stream && response.body) {
    return consumeEventStream(response.body, onToken);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string; reasoning_content?: string } }>;
    content?: Array<{ type?: string; text?: string }>;
  };

  if (settings.provider === 'anthropic') {
    const text = (data.content ?? []).map((block) => block.text ?? '').join('');
    if (!text.trim()) throw new Error('模型返回为空');
    return text;
  }

  const msg = data.choices?.[0]?.message;
  const text = msg?.content || msg?.reasoning_content || '';
  if (!text.trim()) throw new Error('模型返回为空');
  return text;
}

async function consumeEventStream(
  body: ReadableStream<Uint8Array>,
  onToken?: (accumulatedContent: string) => void
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let contentAcc = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === '[DONE]') continue;

      try {
        const packet = JSON.parse(dataStr) as {
          choices?: Array<{ delta?: { content?: string } }>;
          delta?: { text?: string };
        };
        const token = packet.choices?.[0]?.delta?.content ?? packet.delta?.text;
        if (token) {
          contentAcc += token;
          onToken?.(contentAcc);
        }
      } catch {
        // ignore partial SSE chunks
      }
    }
  }

  return contentAcc;
}

export async function verifyProviderConnection(
  settings: LLMSettings
): Promise<{ ok: boolean; message: string }> {
  try {
    const reply = await requestCompletion({
      settings,
      system: 'Reply with OK.',
      messages: [{ role: 'user', content: 'Hi' }],
      maxTokens: 16,
      stream: false,
    });
    if (reply.trim().length > 0) {
      return { ok: true, message: 'OK' };
    }
    return { ok: false, message: '模型返回为空' };
  } catch (err) {
    const message = err instanceof Error ? err.message : '连接失败';
    return { ok: false, message };
  }
}

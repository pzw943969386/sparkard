import type { LLMSettings } from '@/types/studio';
import { PROVIDER_PRESETS } from '@/config/providers';

export type ChatContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string | ChatContentPart[];
}

export interface CompletionOptions {
  settings: LLMSettings;
  system: string;
  messages: ChatMessage[];
  maxTokens: number;
  stream?: boolean;
  onToken?: (accumulatedContent: string, accumulatedDisplay: string) => void;
  signal?: AbortSignal;
}

const PROXY_ENDPOINT = '/api/llm';

/**
 * Normalize image messages for Anthropic vs OpenAI-compatible wire formats.
 */
function formatMessagesForProvider(
  provider: LLMSettings['provider'],
  messages: ChatMessage[]
): unknown[] {
  if (provider !== 'anthropic') return messages;

  return messages.map((msg) => {
    if (typeof msg.content === 'string') return msg;
    const blocks = msg.content.map((part) => {
      if (part.type === 'text') {
        return { type: 'text', text: part.text };
      }
      const dataUrl = part.image_url.url;
      const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        return {
          type: 'image',
          source: {
            type: 'base64',
            media_type: match[1],
            data: match[2],
          },
        };
      }
      return { type: 'text', text: '[Reference image attached]' };
    });
    return { role: msg.role, content: blocks };
  });
}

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
      messages: formatMessagesForProvider(settings.provider, messages),
      maxTokens,
      stream,
      webSearch: settings.webSearch,
    }),
  });

  if (!response.ok) {
    const raw = await response.text();
    let detail = raw;
    try {
      const parsed = JSON.parse(raw) as { error?: string | { message?: string }; message?: string };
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
    const text = (data.content ?? [])
      .map((block) => block.text ?? '')
      .join('');
    if (!text.trim()) throw new Error('Empty response from Anthropic');
    return text;
  }

  const msg = data.choices?.[0]?.message;
  const text = msg?.content || msg?.reasoning_content || '';
  if (!text.trim()) throw new Error('Empty response from LLM provider');
  return text;
}

async function consumeEventStream(
  body: ReadableStream<Uint8Array>,
  onToken?: (accumulatedContent: string, accumulatedDisplay: string) => void
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let contentAcc = '';
  let displayAcc = '';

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
          choices?: Array<{ delta?: { content?: string; reasoning_content?: string } }>;
          delta?: { text?: string };
        };

        const reasoning = packet.choices?.[0]?.delta?.reasoning_content;
        const openAiDelta = packet.choices?.[0]?.delta?.content;
        const anthropicDelta = packet.delta?.text;

        if (reasoning) {
          displayAcc += reasoning;
          onToken?.(contentAcc, displayAcc);
        }

        const token = openAiDelta ?? anthropicDelta;
        if (token) {
          contentAcc += token;
          displayAcc += token;
          onToken?.(contentAcc, displayAcc);
        }
      } catch {
        // ignore partial SSE chunks
      }
    }
  }

  return contentAcc || displayAcc;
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
    return { ok: false, message: 'Empty response returned by provider' };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Connection failed';
    return { ok: false, message };
  }
}

/**
 * Strips markdown fences and parses the first balanced JSON object.
 */
export function parseStrictJsonObject<T>(raw: string): T {
  const cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  const firstBrace = cleaned.indexOf('{');
  if (firstBrace === -1) {
    throw new Error('No JSON object found in response');
  }

  let depth = 0;
  let inString = false;
  let escaped = false;
  let endIndex = -1;

  for (let i = firstBrace; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          endIndex = i;
          break;
        }
      }
    }
  }

  const candidate =
    endIndex !== -1 ? cleaned.slice(firstBrace, endIndex + 1) : cleaned.slice(firstBrace);
  const sanitized = candidate.replace(/,\s*([}\]])/g, '$1');
  return JSON.parse(sanitized) as T;
}

/**
 * Best-effort incremental parser for live preview during streaming.
 */
export function tryParseStreamingJson<T>(partial: string): T | null {
  const start = partial.indexOf('{');
  if (start === -1) return null;

  let slice = partial.slice(start);
  const stack: string[] = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i < slice.length; i++) {
    const ch = slice[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === '{') stack.push('}');
      else if (ch === '[') stack.push(']');
      else if (ch === '}' || ch === ']') stack.pop();
    }
  }

  if (inString) slice += '"';
  slice = slice.replace(/,\s*$/, '');
  while (stack.length > 0) {
    slice += stack.pop();
  }
  slice = slice.replace(/,\s*([}\]])/g, '$1');

  try {
    return JSON.parse(slice) as T;
  } catch {
    return null;
  }
}

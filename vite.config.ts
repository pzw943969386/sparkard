import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';

interface ProxyPayload {
  provider: 'openai' | 'anthropic' | 'aliyun' | 'custom';
  baseUrl?: string;
  apiKey?: string;
  model?: string;
  system?: string;
  messages?: unknown[];
  maxTokens?: number;
  stream?: boolean;
  webSearch?: boolean;
}

function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function writeJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.end(JSON.stringify(payload));
}

function llmDevProxyPlugin(): Plugin {
  return {
    name: 'sparkard-llm-proxy',
    configureServer(server) {
      server.middlewares.use('/api/llm', async (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');
          res.end();
          return;
        }

        if (req.method !== 'POST') {
          return next();
        }

        try {
          const raw = await readRequestBody(req);
          const payload = JSON.parse(raw) as ProxyPayload;
          const {
            provider,
            baseUrl = '',
            apiKey = '',
            model,
            system,
            messages = [],
            maxTokens = 2000,
            stream = false,
            webSearch = false,
          } = payload;

          if (!apiKey.trim()) {
            writeJson(res, 400, { error: 'Missing API Key' });
            return;
          }

          const cleanBase = baseUrl.replace(/\/+$/, '');
          let endpoint = '';
          let headers: Record<string, string> = {};
          let upstreamBody: Record<string, unknown> = {};

          if (provider === 'anthropic') {
            endpoint = `${cleanBase || 'https://api.anthropic.com/v1'}/messages`;
            headers = {
              'Content-Type': 'application/json',
              'x-api-key': apiKey,
              'anthropic-version': '2023-06-01',
            };
            upstreamBody = {
              model: model || 'claude-sonnet-4-20250514',
              max_tokens: maxTokens,
              system,
              messages,
              stream,
            };
          } else {
            const fallbackBase =
              provider === 'aliyun'
                ? 'https://dashscope.aliyuncs.com/compatible-mode/v1'
                : 'https://api.openai.com/v1';
            endpoint = `${cleanBase || fallbackBase}/chat/completions`;
            headers = {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            };
            upstreamBody = {
              model: model || (provider === 'aliyun' ? 'qwen-plus' : 'gpt-4o-mini'),
              max_tokens: maxTokens,
              temperature: 0.7,
              stream,
              messages: system
                ? [{ role: 'system', content: system }, ...messages]
                : messages,
              ...(provider === 'aliyun' && webSearch ? { enable_search: true } : {}),
            };
          }

          const upstream = await fetch(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify(upstreamBody),
          });

          res.statusCode = upstream.status;
          res.setHeader('Access-Control-Allow-Origin', '*');

          if (stream && upstream.ok && upstream.body) {
            res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');

            const reader = upstream.body.getReader();
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                res.write(value);
              }
            } finally {
              res.end();
            }
            return;
          }

          res.setHeader(
            'Content-Type',
            upstream.headers.get('content-type') || 'application/json; charset=utf-8'
          );
          const text = await upstream.text();
          res.end(text);
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Proxy request failed';
          writeJson(res, 500, { error: message });
        }
      });

      server.middlewares.use('/api/fetch-url', async (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
          res.end();
          return;
        }
        if (req.method !== 'POST') return next();

        try {
          const raw = await readRequestBody(req);
          const { url } = JSON.parse(raw) as { url?: string };
          if (!url || !/^https?:\/\//i.test(url.trim())) {
            writeJson(res, 400, { error: '请输入有效的 http/https 链接' });
            return;
          }

          let parsedUrl: URL;
          try {
            parsedUrl = new URL(url.trim());
          } catch {
            writeJson(res, 400, { error: '链接格式不正确' });
            return;
          }

          const host = parsedUrl.hostname.toLowerCase();
          const isPrivateHost =
            host === 'localhost' ||
            host === '::1' ||
            host.endsWith('.local') ||
            /^127\./.test(host) ||
            /^10\./.test(host) ||
            /^192\.168\./.test(host) ||
            /^169\.254\./.test(host) ||
            /^172\.(1[6-9]|2\d|3[01])\./.test(host);

          if (isPrivateHost) {
            writeJson(res, 400, { error: '不支持抓取本地或内网地址' });
            return;
          }

          const resp = await fetch(parsedUrl.toString(), {
            signal: AbortSignal.timeout(12000),
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
              Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            },
          });

          if (!resp.ok) {
            writeJson(res, resp.status, { error: `网页抓取失败 (HTTP ${resp.status})` });
            return;
          }

          const html = (await resp.text()).slice(0, 1_500_000);
          const decodeEntities = (str: string) =>
            str
              .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
              .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
              .replace(/&nbsp;/g, ' ')
              .replace(/&amp;/g, '&')
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&quot;/g, '"')
              .replace(/&#39;/g, "'");

          const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
          const title = decodeEntities((titleMatch?.[1] ?? '').replace(/\s+/g, ' ').trim());

          // Extract main body text cleanly
          const bodyMatch =
            html.match(/<div[^>]+id=["']js_content["'][^>]*>([\s\S]*?)<\/div>\s*<script/i) ||
            html.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
            html.match(/<main[^>]*>([\s\S]*?)<\/main>/i) ||
            html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);

          const rawBody = bodyMatch?.[1] ?? html;
          const cleaned = decodeEntities(
            rawBody
              .replace(/<script[\s\S]*?<\/script>/gi, '')
              .replace(/<style[\s\S]*?<\/style>/gi, '')
              .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
              .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n')
              .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n')
              .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n')
              .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1')
              .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, '\n> $1\n')
              .replace(/<\/(p|div|section|br|tr)>/gi, '\n')
              .replace(/<br\s*\/?>/gi, '\n')
              .replace(/<[^>]+>/g, '')
          )
            .replace(/[ \t]+\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();

          writeJson(res, 200, {
            title,
            content: title && !cleaned.startsWith('#') ? `# ${title}\n\n${cleaned}` : cleaned,
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : '网页导入失败';
          writeJson(res, 500, { error: message });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), llmDevProxyPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5175,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});

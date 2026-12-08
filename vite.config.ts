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

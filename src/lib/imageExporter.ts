import { domToPng } from 'modern-screenshot';
import type { ExportQuality } from '@/types/studio';

function triggerDownload(dataUrl: string, filename: string) {
  const anchor = document.createElement('a');
  anchor.download = filename;
  anchor.href = dataUrl;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export async function exportNodeAsPng(
  node: HTMLElement,
  filename: string,
  quality: ExportQuality = 'hd'
): Promise<void> {
  const scale = quality === 'ultra' ? 4 : 2;
  const dataUrl = await domToPng(node, {
    scale,
    quality: 1,
    filter: (el) => !(el instanceof HTMLElement && el.dataset.exportIgnore === 'true'),
    fetch: {
      requestInit: { mode: 'cors' },
    },
  });
  triggerDownload(dataUrl, filename);
}

export async function exportSlidesBatch(
  nodes: Array<HTMLElement | null>,
  prefix: string,
  quality: ExportQuality = 'ultra',
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const valid = nodes.filter((el): el is HTMLElement => el !== null);
  for (let i = 0; i < valid.length; i++) {
    onProgress?.(i + 1, valid.length);
    await exportNodeAsPng(valid[i], `${prefix}_slide_${i + 1}_${quality}.png`, quality);
    await new Promise((resolve) => window.setTimeout(resolve, 450));
  }
}

export function sanitizeFilename(raw: string, fallback = 'sparkard'): string {
  const cleaned = raw.replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]/g, '').slice(0, 32);
  return cleaned || fallback;
}

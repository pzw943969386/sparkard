import { domToBlob, domToJpeg, domToPng } from 'modern-screenshot';
import type { ExportFormat, ExportResolution } from '@/types/cardStudio';

function getScale(resolution: ExportResolution): number {
  if (resolution === 'ultra') return 3;
  if (resolution === 'hd') return 2;
  return 1.25;
}

function triggerDownload(dataUrl: string, filename: string) {
  const anchor = document.createElement('a');
  anchor.download = filename;
  anchor.href = dataUrl;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export async function exportCardNode(
  node: HTMLElement,
  filenameBase: string,
  format: ExportFormat = 'png',
  resolution: ExportResolution = 'hd'
): Promise<void> {
  const scale = getScale(resolution);
  const options = {
    scale,
    quality: format === 'jpg' ? 0.94 : 1,
    filter: (el: Node) => !(el instanceof HTMLElement && el.dataset.exportIgnore === 'true'),
    fetch: {
      requestInit: { mode: 'cors' as RequestMode },
    },
  };

  const dataUrl =
    format === 'jpg' ? await domToJpeg(node, options) : await domToPng(node, options);
  triggerDownload(dataUrl, `${filenameBase}.${format}`);
}

export async function copyCardNodeToClipboard(
  node: HTMLElement,
  resolution: ExportResolution = 'hd'
): Promise<void> {
  const scale = getScale(resolution);
  const blob = await domToBlob(node, {
    scale,
    type: 'image/png',
    filter: (el: Node) => !(el instanceof HTMLElement && el.dataset.exportIgnore === 'true'),
    fetch: {
      requestInit: { mode: 'cors' as RequestMode },
    },
  });
  if (!blob) throw new Error('生成图片失败');
  if (navigator.clipboard && window.ClipboardItem) {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  } else {
    throw new Error('当前浏览器不支持图片剪贴板写入');
  }
}

export async function exportCardBatch(
  nodes: Array<HTMLElement | null>,
  prefix: string,
  format: ExportFormat = 'png',
  resolution: ExportResolution = 'hd',
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const valid = nodes.filter((el): el is HTMLElement => el !== null);
  for (let i = 0; i < valid.length; i++) {
    onProgress?.(i + 1, valid.length);
    const suffix = valid.length > 1 ? `_${String(i + 1).padStart(2, '0')}` : '';
    await exportCardNode(valid[i], `${prefix}${suffix}`, format, resolution);
    if (i < valid.length - 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 380));
    }
  }
}

export function sanitizeFilename(raw: string, fallback = 'sparkard'): string {
  const cleaned = raw.replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]/g, '').slice(0, 32);
  return cleaned || fallback;
}

export type InlineNode =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'highlight'; value: string }
  | { type: 'code'; value: string }
  | { type: 'strike'; value: string }
  | { type: 'math'; value: string };

export type MdBlock =
  | { type: 'h1'; nodes: InlineNode[] }
  | { type: 'h2'; nodes: InlineNode[] }
  | { type: 'h3'; nodes: InlineNode[] }
  | { type: 'paragraph'; nodes: InlineNode[] }
  | { type: 'ul'; items: InlineNode[][] }
  | { type: 'ol'; items: InlineNode[][]; start?: number }
  | { type: 'blockquote'; lines: InlineNode[][] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'math-block'; expr: string }
  | { type: 'hr' }
  | { type: 'table'; headers: InlineNode[][]; rows: InlineNode[][][] }
  | { type: 'images'; items: Array<{ alt: string; url: string }> };

export function splitManualSections(markdown: string, paginated: boolean): string[] {
  const normalized = markdown.replace(/\r\n/g, '\n');
  if (!paginated) return [normalized];
  const sections = normalized
    .split(/\n\s*===\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  return sections.length > 0 ? sections : [normalized];
}

/**
 * Flatten list blocks into single-item atomic pieces for fine-grained auto-pagination,
 * and merge consecutive same-list pieces back together on each page.
 */
export function expandBlocksForPagination(blocks: MdBlock[]): MdBlock[] {
  const result: MdBlock[] = [];
  for (const block of blocks) {
    if (block.type === 'ul' && block.items.length > 1) {
      for (const item of block.items) {
        result.push({ type: 'ul', items: [item] });
      }
    } else if (block.type === 'ol' && block.items.length > 1) {
      const base = block.start ?? 1;
      block.items.forEach((item, idx) => {
        result.push({ type: 'ol', items: [item], start: base + idx });
      });
    } else {
      result.push(block);
    }
  }
  return result;
}

export function mergeAdjacentLists(blocks: MdBlock[]): MdBlock[] {
  const merged: MdBlock[] = [];
  for (const block of blocks) {
    const prev = merged[merged.length - 1];
    if (block.type === 'ul' && prev?.type === 'ul') {
      prev.items = [...prev.items, ...block.items];
    } else if (
      block.type === 'ol' &&
      prev?.type === 'ol' &&
      (block.start ?? 1) === (prev.start ?? 1) + prev.items.length
    ) {
      prev.items = [...prev.items, ...block.items];
    } else if (block.type === 'ul') {
      merged.push({ type: 'ul', items: [...block.items] });
    } else if (block.type === 'ol') {
      merged.push({ type: 'ol', items: [...block.items], start: block.start ?? 1 });
    } else {
      merged.push(block);
    }
  }
  return merged;
}

export function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  const tokenRegex =
    /(\*\*[^*]+\*\*|==[^=]+==|`[^`]+`|~~[^~]+~~|\$[^$\n]+\$|\*[^*\n]+\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push({ type: 'bold', value: token.slice(2, -2) });
    } else if (token.startsWith('==') && token.endsWith('==')) {
      nodes.push({ type: 'highlight', value: token.slice(2, -2) });
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push({ type: 'code', value: token.slice(1, -1) });
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      nodes.push({ type: 'strike', value: token.slice(2, -2) });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      nodes.push({ type: 'math', value: token.slice(1, -1) });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push({ type: 'italic', value: token.slice(1, -1) });
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return nodes.length > 0 ? nodes : [{ type: 'text', value: text }];
}

const IMAGE_LINE_RE = /^!\[([^\]]*)\]\(([^)]+)\)\s*$/;

export function parseMarkdownBlocks(markdown: string): MdBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MdBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed || trimmed === '===') {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Display math block $$ ... $$
    if (trimmed.startsWith('$$')) {
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        blocks.push({ type: 'math-block', expr: trimmed.slice(2, -2).trim() });
        i++;
        continue;
      }
      const exprLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('$$')) {
        exprLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: 'math-block', expr: exprLines.join('\n').trim() });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', nodes: parseInline(trimmed.slice(4).trim()) });
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', nodes: parseInline(trimmed.slice(3).trim()) });
      i++;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h1', nodes: parseInline(trimmed.slice(2).trim()) });
      i++;
      continue;
    }

    // Consecutive images -> auto photo grid
    if (IMAGE_LINE_RE.test(trimmed)) {
      const items: Array<{ alt: string; url: string }> = [];
      while (i < lines.length) {
        const m = lines[i].trim().match(IMAGE_LINE_RE);
        if (!m) break;
        items.push({ alt: m[1], url: m[2] });
        i++;
      }
      blocks.push({ type: 'images', items });
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: InlineNode[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        const content = lines[i].trim().replace(/^>\s?/, '');
        if (content) quoteLines.push(parseInline(content));
        i++;
      }
      if (quoteLines.length > 0) {
        blocks.push({ type: 'blockquote', lines: quoteLines });
      }
      continue;
    }

    // Table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
    ) {
      const splitCells = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => parseInline(c.trim()));

      const headers = splitCells(trimmed);
      i += 2; // skip header & separator
      const rows: InlineNode[][][] = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(splitCells(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Unordered list
    if (/^[-*+•]\s+/.test(trimmed)) {
      const items: InlineNode[][] = [];
      while (i < lines.length && /^[-*+•]\s+/.test(lines[i].trim())) {
        items.push(parseInline(lines[i].trim().replace(/^[-*+•]\s+/, '')));
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+[.)、]\s+/.test(trimmed)) {
      const items: InlineNode[][] = [];
      while (i < lines.length && /^\d+[.)、]\s+/.test(lines[i].trim())) {
        items.push(parseInline(lines[i].trim().replace(/^\d+[.)、]\s+/, '')));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (merge consecutive plain lines until blank or special block)
    const paraLines: string[] = [trimmed];
    i++;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next === '===' ||
        next.startsWith('#') ||
        next.startsWith('>') ||
        next.startsWith('```') ||
        next.startsWith('$$') ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(next) ||
        /^[-*+•]\s+/.test(next) ||
        /^\d+[.)、]\s+/.test(next) ||
        IMAGE_LINE_RE.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i++;
    }
    blocks.push({ type: 'paragraph', nodes: parseInline(paraLines.join('\n')) });
  }

  return blocks;
}

export function extractMarkdownTitle(markdown: string): string {
  const match = markdown.match(/^#\s+(.+)$/m);
  if (match) return match[1].replace(/[*=`~]/g, '').trim();
  const firstLine = markdown
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 0 && l !== '===');
  return (firstLine ?? '未命名文卡').replace(/^[#>*\-\d.\s]+/, '').slice(0, 24);
}

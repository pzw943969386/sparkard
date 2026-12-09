import React, { useRef } from 'react';
import {
  Heading,
  Bold,
  Highlighter,
  List,
  ListOrdered,
  Quote,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Minus,
  ImagePlus,
  Table,
  ScissorsLineDashed,
  Globe,
  Trash2,
  FileText,
} from 'lucide-react';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import type { TextAlignMode } from '@/types/cardStudio';

type ToolbarActionId =
  | 'heading'
  | 'bold'
  | 'highlight'
  | 'ul'
  | 'ol'
  | 'quote'
  | 'align'
  | 'hr'
  | 'image'
  | 'table'
  | 'pagebreak';

async function compressImageToDataUrl(file: File, maxDim = 1200): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        if (scale >= 1 && file.size < 350 * 1024) {
          resolve(rawUrl);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export const EditorPanel: React.FC = () => {
  const {
    markdown,
    setMarkdown,
    clearMarkdown,
    resetSampleMarkdown,
    customize,
    updateCustomize,
    setWebImportOpen,
  } = useCardStudioStore();

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const insertAroundSelection = (before: string, after = '', placeholder = '') => {
    const el = textareaRef.current;
    if (!el) {
      setMarkdown(markdown + before + placeholder + after);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = markdown.slice(start, end) || placeholder;
    const next = markdown.slice(0, start) + before + selected + after + markdown.slice(end);
    setMarkdown(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  const insertLinePrefix = (prefix: string, placeholder: string) => {
    const el = textareaRef.current;
    if (!el) {
      setMarkdown(`${markdown}\n${prefix}${placeholder}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = markdown.slice(start, end) || placeholder;
    const needLeadingNewline = start > 0 && markdown[start - 1] !== '\n' ? '\n' : '';
    const snippet = `${needLeadingNewline}${prefix}${selected}`;
    const next = markdown.slice(0, start) + snippet + markdown.slice(end);
    setMarkdown(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + needLeadingNewline.length + prefix.length;
      el.setSelectionRange(pos, pos + selected.length);
    });
  };

  const insertBlock = (block: string) => {
    const el = textareaRef.current;
    if (!el) {
      setMarkdown(`${markdown.trimEnd()}\n\n${block}\n`);
      return;
    }
    const start = el.selectionStart;
    const prefix = start > 0 && markdown[start - 1] !== '\n' ? '\n\n' : '\n';
    const next = markdown.slice(0, start) + prefix + block + '\n' + markdown.slice(el.selectionEnd);
    setMarkdown(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + prefix.length + block.length + 1;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleToolbarAction = (actionId: ToolbarActionId) => {
    switch (actionId) {
      case 'heading':
        insertLinePrefix('## ', '二级标题');
        break;
      case 'bold':
        insertAroundSelection('**', '**', '加粗文字');
        break;
      case 'highlight':
        insertAroundSelection('==', '==', '高亮重点');
        break;
      case 'ul':
        insertLinePrefix('- ', '列表项');
        break;
      case 'ol':
        insertLinePrefix('1. ', '步骤一');
        break;
      case 'quote':
        insertLinePrefix('> ', '写一句金句或总结');
        break;
      case 'align': {
        const order: TextAlignMode[] = ['left', 'center', 'right'];
        const next = order[(order.indexOf(customize.textAlign) + 1) % order.length];
        updateCustomize({ textAlign: next });
        break;
      }
      case 'hr':
        insertBlock('---');
        break;
      case 'image':
        fileInputRef.current?.click();
        break;
      case 'table':
        insertBlock(
          '| 项目 | 说明 | 备注 |\n| --- | --- | --- |\n| 示例一 | 核心亮点 | 推荐 |\n| 示例二 | 补充细节 | 可选 |'
        );
        break;
      case 'pagebreak':
        if (customize.pageMode !== 'paginated') {
          updateCustomize({ pageMode: 'paginated' });
        }
        insertBlock('===');
        break;
    }
  };

  const handleImagesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const items = await Promise.all(
      files.map(async (file) => ({
        name: file.name.replace(/\.[^.]+$/, ''),
        url: await compressImageToDataUrl(file),
      }))
    );
    const mdLines = items
      .filter((d) => Boolean(d.url))
      .map((d) => `![${d.name}](${d.url})`)
      .join('\n');
    if (mdLines) {
      insertBlock(mdLines);
    }
    e.target.value = '';
  };

  const AlignIcon =
    customize.textAlign === 'center'
      ? AlignCenter
      : customize.textAlign === 'right'
        ? AlignRight
        : AlignLeft;

  const toolbarItems: Array<{ id: ToolbarActionId; label: string; icon: React.ReactNode }> = [
    { id: 'heading', label: '标题', icon: <Heading size={14.5} /> },
    { id: 'bold', label: '加粗', icon: <Bold size={14.5} /> },
    { id: 'highlight', label: '高亮', icon: <Highlighter size={14.5} /> },
    { id: 'ul', label: '无序列表', icon: <List size={14.5} /> },
    { id: 'ol', label: '有序列表', icon: <ListOrdered size={14.5} /> },
    { id: 'quote', label: '引用', icon: <Quote size={14.5} /> },
    {
      id: 'align',
      label: `对齐：${customize.textAlign === 'left' ? '左对齐' : customize.textAlign === 'center' ? '居中' : '右对齐'}`,
      icon: <AlignIcon size={14.5} />,
    },
    { id: 'hr', label: '分割线', icon: <Minus size={14.5} /> },
    { id: 'image', label: '图片（可多选，多张自动组图）', icon: <ImagePlus size={14.5} /> },
    { id: 'table', label: '表格', icon: <Table size={14.5} /> },
    { id: 'pagebreak', label: '分页符 (===)', icon: <ScissorsLineDashed size={14.5} /> },
  ];

  return (
    <div className="h-full flex flex-col glass-panel rounded-[20px] overflow-hidden">
      {/* Unified 52px Architectural Header */}
      <div className="h-[52px] px-4 border-b border-slate-900/[0.06] flex items-center justify-between gap-2 shrink-0 bg-white/45">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-[14px] font-bold tracking-tight text-[#111318] m-0 whitespace-nowrap">
            填写内容
          </h2>
          <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-slate-900/[0.05] text-slate-500 tabular-nums">
            {markdown.length} 字
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11.5px]">
          <button
            type="button"
            onClick={() => setWebImportOpen(true)}
            className="btn-glass h-7 px-2.5 rounded-full inline-flex items-center gap-1 font-medium cursor-pointer"
          >
            <Globe size={12} className="text-slate-500" />
            <span>网页导入</span>
          </button>
          <button
            type="button"
            title="清空内容"
            onClick={clearMarkdown}
            className="btn-glass w-7 h-7 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-rose-500 cursor-pointer"
          >
            <Trash2 size={12.5} />
          </button>
          <button
            type="button"
            onClick={resetSampleMarkdown}
            className="btn-lime h-7 px-2.5 rounded-full inline-flex items-center gap-1 font-semibold cursor-pointer"
          >
            <FileText size={12} />
            <span>示例</span>
          </button>
        </div>
      </div>

      {/* Grouped Tactile Formatting Toolbar */}
      <div className="px-3 py-2 border-b border-slate-900/[0.06] bg-white/40 shrink-0">
        <div className="segmented-track rounded-xl px-1 py-1 flex items-center justify-between">
          {toolbarItems.map((btn, idx) => (
            <React.Fragment key={btn.id}>
              {(idx === 3 || idx === 6 || idx === 8) && (
                <span className="w-[1px] h-3.5 bg-slate-900/[0.1] shrink-0" />
              )}
              <button
                type="button"
                title={btn.label}
                aria-label={btn.label}
                onClick={() => handleToolbarAction(btn.id)}
                className="w-[24px] h-[26px] rounded-[7px] flex items-center justify-center text-slate-600 hover:bg-white hover:text-[#111318] hover:shadow-[0_1px_3px_rgba(15,23,42,0.1)] active:scale-95 transition-all cursor-pointer shrink-0"
              >
                {btn.icon}
              </button>
            </React.Fragment>
          ))}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleImagesSelected}
        />
      </div>

      {/* Markdown Editor Area */}
      <div className="flex-1 min-h-0 flex flex-col bg-white/55">
        <textarea
          ref={textareaRef}
          id="card-markdown-editor"
          name="markdown"
          aria-label="卡片内容编辑区"
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          placeholder="在这里输入或粘贴文字，支持 Markdown 语法（# 标题、**加粗**、==高亮==、> 引用、=== 分页）..."
          className="flex-1 w-full resize-none border-0 outline-none p-4 text-[13.5px] leading-[1.82] text-[#111318] placeholder:text-slate-400/70 bg-transparent font-sans"
          spellCheck={false}
        />
      </div>
    </div>
  );
};

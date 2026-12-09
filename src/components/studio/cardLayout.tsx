import React from 'react';
import type {
  CardTemplate,
  CustomizeSettings,
  DateFormatId,
  WidgetScope,
  WidgetSettings,
} from '@/types/cardStudio';
import { ASPECT_RATIOS, FONT_CHOICE_MAP, MONO_FONT } from '@/config/cardTemplates';
import type { InlineNode, MdBlock } from '@/lib/markdownParser';

export interface CardLayoutMetrics {
  cardWidth: number;
  cardHeight: number | undefined;
  innerContentWidth: number;
  headingFont: string;
  bodyFont: string;
  baseFontPx: number;
  h1FontPx: number;
  h2FontPx: number;
  h3FontPx: number;
  tableFontPx: number;
  blockGap: number;
}

export function getCardMetrics(
  template: CardTemplate,
  customize: CustomizeSettings
): CardLayoutMetrics {
  const ratioSpec =
    ASPECT_RATIOS.find((r) => r.id === customize.aspectRatio) ?? ASPECT_RATIOS[1];
  const isPaginated = customize.pageMode === 'paginated';
  const cardWidth = isPaginated ? ratioSpec.width : 440;
  const cardHeight = isPaginated ? ratioSpec.height : undefined;

  const headingFont =
    customize.headingFont === 'template'
      ? template.headingFont
      : FONT_CHOICE_MAP[customize.headingFont].family;
  const bodyFont =
    customize.bodyFont === 'template'
      ? template.bodyFont
      : FONT_CHOICE_MAP[customize.bodyFont].family;

  const baseFontPx = 14.5 * customize.fontSizeScale;
  const h1FontPx = customize.headingFollowBody
    ? 24 * customize.fontSizeScale
    : 22 * customize.headingScale;
  const h2FontPx = customize.headingFollowBody
    ? 17.5 * customize.fontSizeScale
    : 16.5 * customize.headingScale;
  const h3FontPx = customize.headingFollowBody
    ? 15.5 * customize.fontSizeScale
    : 15 * customize.headingScale;
  const tableFontPx = customize.tableFollowBody
    ? 12.5 * customize.fontSizeScale
    : 13 * customize.tableScale;
  const blockGap = Math.round(12 * customize.paragraphSpacing);

  const innerContentWidth = Math.max(
    180,
    cardWidth - template.outerPadding * 2 - template.cardPaddingX * 2 - 4
  );

  return {
    cardWidth,
    cardHeight,
    innerContentWidth,
    headingFont,
    bodyFont,
    baseFontPx,
    h1FontPx,
    h2FontPx,
    h3FontPx,
    tableFontPx,
    blockGap,
  };
}

export function shouldShowWidget(
  enabled: boolean,
  scope: WidgetScope,
  pageIndex: number
): boolean {
  if (!enabled) return false;
  if (scope === 'first-only') return pageIndex === 0;
  if (scope === 'from-second') return pageIndex >= 1;
  return true;
}

export function estimatePageBodyBudget(
  template: CardTemplate,
  customize: CustomizeSettings,
  widgets: WidgetSettings,
  pageIndex: number
): number {
  const ratioSpec =
    ASPECT_RATIOS.find((r) => r.id === customize.aspectRatio) ?? ASPECT_RATIOS[1];
  const hasWatermark = widgets.watermarkEnabled && Boolean(widgets.watermarkText.trim());
  const watermarkH = hasWatermark ? 26 : 0;
  const headerH = shouldShowWidget(widgets.headerEnabled, widgets.headerScope, pageIndex)
    ? 44
    : 0;
  const footerH = shouldShowWidget(widgets.footerEnabled, widgets.footerScope, pageIndex)
    ? 44
    : 0;
  const decorH =
    template.decoration === 'notebook-bar'
      ? 29
      : template.decoration === 'terminal-dots'
        ? 24
        : template.decoration === 'glass-chrome'
          ? 34
          : 0;
  const outerBottom = hasWatermark
    ? Math.max(12, template.outerPadding - 6)
    : template.outerPadding;

  const chrome =
    template.outerPadding +
    outerBottom +
    watermarkH +
    template.cardPaddingY * 2 +
    headerH +
    footerH +
    decorH +
    8;

  return Math.max(120, ratioSpec.height - chrome);
}

export function formatCardDate(isoDate: string, fmt: DateFormatId): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  if (fmt === 'zh') return `${y}年${Number(m)}月${Number(d)}日`;
  if (fmt === 'dot') return `${y}.${m}.${d}`;
  if (fmt === 'short') return `${m}/${d}`;
  return `${y}-${m}-${d}`;
}

export function getCardPatternStyle(pattern: CardTemplate['cardPattern']): React.CSSProperties {
  if (pattern === 'ruled') {
    return {
      backgroundImage:
        'repeating-linear-gradient(to bottom, transparent 0px, transparent 29px, rgba(168, 152, 128, 0.2) 30px)',
      backgroundPosition: '0 14px',
    };
  }
  if (pattern === 'dots') {
    return {
      backgroundImage: 'radial-gradient(rgba(120, 140, 125, 0.22) 1px, transparent 1px)',
      backgroundSize: '18px 18px',
    };
  }
  if (pattern === 'grid') {
    return {
      backgroundImage:
        'linear-gradient(to right, rgba(140, 155, 145, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(140, 155, 145, 0.12) 1px, transparent 1px)',
      backgroundSize: '20px 20px',
    };
  }
  return {};
}

const CODE_THEMES = {
  dark: {
    bg: '#1E2430',
    headerBg: '#161B24',
    text: '#E2E8F0',
    lang: '#94A3B8',
    border: '1px solid #2D3545',
  },
  light: {
    bg: '#F8FAFC',
    headerBg: '#F1F5F9',
    text: '#1E293B',
    lang: '#64748B',
    border: '1px solid #E2E8F0',
  },
  warm: {
    bg: '#FBF5EA',
    headerBg: '#F3E9D6',
    text: '#463727',
    lang: '#8C755A',
    border: '1px solid #E6D7BE',
  },
};

function renderInlineNodes(nodes: InlineNode[], template: CardTemplate) {
  return nodes.map((node, idx) => {
    switch (node.type) {
      case 'bold':
        return (
          <strong key={idx} style={{ fontWeight: 700, color: template.titleColor }}>
            {node.value}
          </strong>
        );
      case 'italic':
        return (
          <em key={idx} style={{ fontStyle: 'italic' }}>
            {node.value}
          </em>
        );
      case 'strike':
        return (
          <del key={idx} style={{ opacity: 0.65 }}>
            {node.value}
          </del>
        );
      case 'highlight':
        return (
          <mark
            key={idx}
            style={{
              backgroundColor: template.highlightBg,
              color: template.highlightColor,
              padding: '1px 5px',
              borderRadius: 4,
              fontWeight: 500,
            }}
          >
            {node.value}
          </mark>
        );
      case 'code':
        return (
          <code
            key={idx}
            style={{
              fontFamily: MONO_FONT,
              fontSize: '0.88em',
              backgroundColor: template.dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.06)',
              color: template.accentColor,
              padding: '1px 6px',
              borderRadius: 5,
            }}
          >
            {node.value}
          </code>
        );
      case 'math':
        return (
          <span
            key={idx}
            style={{
              fontFamily: '"Cambria Math", "Times New Roman", serif',
              fontStyle: 'italic',
              padding: '0 3px',
              color: template.h2Color,
            }}
          >
            {node.value}
          </span>
        );
      default:
        return <React.Fragment key={idx}>{node.value}</React.Fragment>;
    }
  });
}

export function renderCardBlock(
  block: MdBlock,
  idx: number,
  template: CardTemplate,
  customize: CustomizeSettings,
  metrics: CardLayoutMetrics
) {
  const {
    headingFont,
    baseFontPx,
    h1FontPx,
    h2FontPx,
    h3FontPx,
    tableFontPx,
    blockGap,
  } = metrics;
  const codeTheme = CODE_THEMES[customize.codeTheme];

  switch (block.type) {
    case 'h1': {
      const content = renderInlineNodes(block.nodes, template);
      const common: React.CSSProperties = {
        fontFamily: headingFont,
        fontSize: `${h1FontPx}px`,
        lineHeight: 1.32,
        fontWeight: 700,
        color: template.titleColor,
        margin: `${idx === 0 ? 4 : blockGap + 6}px 0 ${blockGap}px`,
        letterSpacing: '-0.02em',
      };

      if (template.h1Style === 'marker') {
        return (
          <h1 key={idx} style={common}>
            <span
              style={{
                backgroundImage: `linear-gradient(transparent 56%, ${template.h1AccentBg} 56%, ${template.h1AccentBg} 96%, transparent 96%)`,
                padding: '0 6px 2px 3px',
                borderRadius: 3,
                boxDecorationBreak: 'clone',
                WebkitBoxDecorationBreak: 'clone',
              }}
            >
              {content}
            </span>
          </h1>
        );
      }

      if (template.h1Style === 'bar-left') {
        return (
          <h1
            key={idx}
            style={{
              ...common,
              borderLeft: `4px solid ${template.h1AccentBg}`,
              paddingLeft: 13,
            }}
          >
            {content}
          </h1>
        );
      }

      if (template.h1Style === 'underline') {
        return (
          <h1
            key={idx}
            style={{
              ...common,
              paddingBottom: 9,
              borderBottom: `2px solid ${template.h1AccentBg}`,
            }}
          >
            {content}
          </h1>
        );
      }

      if (template.h1Style === 'pill') {
        return (
          <h1 key={idx} style={common}>
            <span
              style={{
                display: 'inline-block',
                backgroundColor: template.h1AccentBg,
                padding: '4px 13px',
                borderRadius: 10,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)',
              }}
            >
              {content}
            </span>
          </h1>
        );
      }

      if (template.h1Style === 'center-ornament') {
        return (
          <div
            key={idx}
            style={{
              textAlign: 'center',
              margin: `${idx === 0 ? 4 : blockGap + 6}px 0 ${blockGap + 4}px`,
            }}
          >
            <h1 style={{ ...common, margin: '0 0 8px' }}>{content}</h1>
            <div
              style={{
                width: 36,
                height: 2,
                backgroundColor: template.h1AccentBg,
                margin: '0 auto',
                borderRadius: 2,
              }}
            />
          </div>
        );
      }

      return (
        <h1 key={idx} style={common}>
          {content}
        </h1>
      );
    }

    case 'h2':
      return (
        <h2
          key={idx}
          style={{
            fontFamily: headingFont,
            fontSize: `${h2FontPx}px`,
            lineHeight: 1.4,
            fontWeight: 700,
            letterSpacing: '-0.015em',
            color: template.h2Color,
            margin: `${idx === 0 ? 2 : blockGap + 10}px 0 ${Math.max(6, blockGap - 2)}px`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            justifyContent:
              customize.textAlign === 'center'
                ? 'center'
                : customize.textAlign === 'right'
                  ? 'flex-end'
                  : 'flex-start',
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor:
                template.family === 'atelier' ? template.h1AccentBg : template.accentColor,
              border:
                template.family === 'atelier' && !template.dark
                  ? '1.5px solid #111318'
                  : undefined,
              flexShrink: 0,
            }}
          />
          <span>{renderInlineNodes(block.nodes, template)}</span>
        </h2>
      );

    case 'h3':
      return (
        <h3
          key={idx}
          style={{
            fontFamily: headingFont,
            fontSize: `${h3FontPx}px`,
            lineHeight: 1.45,
            fontWeight: 600,
            color: template.h2Color,
            margin: `${idx === 0 ? 2 : blockGap + 4}px 0 ${Math.max(4, blockGap - 4)}px`,
          }}
        >
          {renderInlineNodes(block.nodes, template)}
        </h3>
      );

    case 'paragraph':
      return (
        <p
          key={idx}
          style={{
            fontSize: `${baseFontPx}px`,
            lineHeight: customize.lineHeight,
            color: template.textColor,
            margin: `0 0 ${blockGap}px`,
            textIndent: customize.firstLineIndent ? '2em' : undefined,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {renderInlineNodes(block.nodes, template)}
        </p>
      );

    case 'ul':
      return (
        <ul
          key={idx}
          style={{
            margin: `0 0 ${blockGap}px`,
            padding: 0,
            listStyle: 'none',
            color: template.textColor,
            fontSize: `${baseFontPx}px`,
            lineHeight: customize.lineHeight,
          }}
        >
          {block.items.map((item, i) => (
            <li
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 9,
                marginBottom: i < block.items.length - 1 ? Math.round(blockGap * 0.5) : 0,
              }}
            >
              <span
                style={{
                  width: 5.5,
                  height: 5.5,
                  borderRadius: '50%',
                  backgroundColor: template.accentColor,
                  opacity: 0.72,
                  marginTop: `${Math.round(baseFontPx * customize.lineHeight * 0.4)}px`,
                  flexShrink: 0,
                }}
              />
              <span style={{ flex: 1, minWidth: 0 }}>{renderInlineNodes(item, template)}</span>
            </li>
          ))}
        </ul>
      );

    case 'ol': {
      const startNum = block.start ?? 1;
      return (
        <ol
          key={idx}
          start={startNum}
          style={{
            margin: `0 0 ${blockGap}px`,
            padding: 0,
            listStyle: 'none',
            color: template.textColor,
            fontSize: `${baseFontPx}px`,
            lineHeight: customize.lineHeight,
          }}
        >
          {block.items.map((item, i) => (
            <li
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 9,
                marginBottom: i < block.items.length - 1 ? Math.round(blockGap * 0.52) : 0,
              }}
            >
              <span
                style={{
                  minWidth: 20,
                  height: 20,
                  borderRadius: 6,
                  backgroundColor: template.highlightBg,
                  color: template.highlightColor,
                  fontSize: 11,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 2,
                  flexShrink: 0,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {String(startNum + i).padStart(2, '0')}
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>{renderInlineNodes(item, template)}</span>
            </li>
          ))}
        </ol>
      );
    }

    case 'blockquote':
      return (
        <blockquote
          key={idx}
          style={{
            margin: `${idx === 0 ? 4 : blockGap + 2}px 0 ${blockGap}px`,
            padding: '12px 15px',
            backgroundColor: template.quoteBg,
            border: template.quoteBorder,
            borderLeft: template.quoteBorderLeft ?? template.quoteBorder,
            borderRadius: template.quoteRadius,
            color: template.quoteColor,
            fontSize: `${baseFontPx * 0.96}px`,
            lineHeight: customize.lineHeight,
          }}
        >
          {block.lines.map((line, i) => (
            <div key={i} style={{ marginBottom: i < block.lines.length - 1 ? 4 : 0 }}>
              {renderInlineNodes(line, template)}
            </div>
          ))}
        </blockquote>
      );

    case 'code':
      return (
        <div
          key={idx}
          style={{
            margin: `${blockGap}px 0`,
            borderRadius: 10,
            overflow: 'hidden',
            border: codeTheme.border,
            backgroundColor: codeTheme.bg,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 12px',
              backgroundColor: codeTheme.headerBg,
              fontSize: 11,
              color: codeTheme.lang,
              fontFamily: MONO_FONT,
            }}
          >
            <div style={{ display: 'flex', gap: 5 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#F87171', opacity: 0.75 }} />
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#FBBF24', opacity: 0.75 }} />
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#34D399', opacity: 0.75 }} />
            </div>
            <span>{block.lang || 'code'}</span>
          </div>
          <pre
            style={{
              margin: 0,
              padding: '12px 14px',
              fontFamily: MONO_FONT,
              fontSize: `${Math.max(11, baseFontPx * 0.84)}px`,
              lineHeight: 1.6,
              color: codeTheme.text,
              overflowX: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            <code>{block.code}</code>
          </pre>
        </div>
      );

    case 'math-block':
      return (
        <div
          key={idx}
          style={{
            margin: `${blockGap}px 0`,
            padding: '12px 16px',
            borderRadius: 10,
            backgroundColor: template.quoteBg,
            border: template.quoteBorder,
            textAlign: 'center',
            fontFamily: '"Cambria Math", "Times New Roman", serif',
            fontStyle: 'italic',
            fontSize: `${baseFontPx * 1.08}px`,
            color: template.titleColor,
          }}
        >
          {block.expr}
        </div>
      );

    case 'hr':
      return (
        <hr
          key={idx}
          style={{
            border: 'none',
            borderTop: `1px dashed ${template.dividerColor}`,
            margin: `${blockGap + 6}px 0`,
          }}
        />
      );

    case 'table':
      return (
        <div
          key={idx}
          style={{
            margin: `${blockGap}px 0`,
            overflow: 'hidden',
            borderRadius: 10,
            border: `1px solid ${template.dividerColor}`,
            backgroundColor: template.dark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.72)',
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: `${tableFontPx}px`,
              lineHeight: 1.5,
            }}
          >
            <thead>
              <tr style={{ backgroundColor: template.quoteBg }}>
                {block.headers.map((h, i) => (
                  <th
                    key={i}
                    style={{
                      textAlign: 'left',
                      padding: '8px 11px',
                      fontWeight: 600,
                      fontSize: '0.92em',
                      color: template.titleColor,
                      borderBottom: `1px solid ${template.dividerColor}`,
                    }}
                  >
                    {renderInlineNodes(h, template)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  style={{
                    borderTop: rIdx > 0 ? `1px solid ${template.dividerColor}` : undefined,
                    backgroundColor:
                      rIdx % 2 === 1
                        ? template.dark
                          ? 'rgba(255,255,255,0.025)'
                          : 'rgba(15,23,42,0.018)'
                        : undefined,
                  }}
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      style={{
                        padding: '8px 11px',
                        color: template.textColor,
                      }}
                    >
                      {renderInlineNodes(cell, template)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'images': {
      const count = block.items.length;
      const cols = count === 1 ? 1 : count === 2 || count === 4 ? 2 : 3;
      return (
        <div
          key={idx}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: 8,
            margin: `${blockGap}px 0`,
          }}
        >
          {block.items.map((img, i) => (
            <div
              key={i}
              style={{
                borderRadius: 8,
                overflow: 'hidden',
                border: `1px solid ${template.dividerColor}`,
                aspectRatio: count === 1 ? undefined : '4 / 3',
              }}
            >
              <img
                src={img.url}
                alt={img.alt}
                style={{
                  width: '100%',
                  height: count === 1 ? 'auto' : '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </div>
          ))}
        </div>
      );
    }

    default:
      return null;
  }
}

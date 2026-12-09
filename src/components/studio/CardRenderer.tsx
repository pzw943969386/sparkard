import React from 'react';
import type {
  CardTemplate,
  CustomizeSettings,
  WidgetSettings,
} from '@/types/cardStudio';
import type { MdBlock } from '@/lib/markdownParser';
import {
  formatCardDate,
  getCardMetrics,
  getCardPatternStyle,
  renderCardBlock,
  shouldShowWidget,
} from './cardLayout';

interface CardRendererProps {
  blocks: MdBlock[];
  template: CardTemplate;
  customize: CustomizeSettings;
  widgets: WidgetSettings;
  pageIndex: number;
  totalPages: number;
}

export const CardRenderer: React.FC<CardRendererProps> = ({
  blocks,
  template,
  customize,
  widgets,
  pageIndex,
  totalPages,
}) => {
  const metrics = getCardMetrics(template, customize);
  const isPaginated = customize.pageMode === 'paginated';
  const showHeader = shouldShowWidget(widgets.headerEnabled, widgets.headerScope, pageIndex);
  const showFooter = shouldShowWidget(widgets.footerEnabled, widgets.footerScope, pageIndex);
  const formattedDate = formatCardDate(widgets.footerDate, widgets.footerDateFormat);

  return (
    <div
      style={{
        width: metrics.cardWidth,
        height: metrics.cardHeight,
        background: template.outerBg,
        padding: template.outerPadding,
        paddingBottom:
          widgets.watermarkEnabled && widgets.watermarkText.trim()
            ? Math.max(12, template.outerPadding - 6)
            : template.outerPadding,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: metrics.bodyFont,
        boxSizing: 'border-box',
        position: 'relative',
        overflow: isPaginated ? 'hidden' : undefined,
      }}
    >
      {/* Inner Card Surface */}
      <div
        style={{
          flex: isPaginated ? 1 : undefined,
          minHeight: isPaginated ? 0 : undefined,
          backgroundColor: template.cardBg,
          backdropFilter: template.cardBackdropBlur
            ? `blur(${template.cardBackdropBlur}px)`
            : undefined,
          WebkitBackdropFilter: template.cardBackdropBlur
            ? `blur(${template.cardBackdropBlur}px)`
            : undefined,
          border: template.cardBorder,
          borderRadius: template.cardRadius,
          boxShadow: template.cardShadow,
          padding: `${template.cardPaddingY}px ${template.cardPaddingX}px`,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          textAlign: customize.textAlign,
          ...getCardPatternStyle(template.cardPattern),
        }}
      >
        {/* Template Decorations */}
        {template.decoration === 'glass-chrome' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 11,
              marginBottom: 12,
              borderBottom: `1px solid ${template.dividerColor}`,
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span
                style={{
                  padding: '2px 7px',
                  borderRadius: 6,
                  backgroundColor: template.dark ? '#D9F95B' : '#111318',
                  color: template.dark ? '#0B0E14' : '#FFFFFF',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {String(pageIndex + 1).padStart(2, '0')}
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: template.mutedColor,
                  letterSpacing: '0.02em',
                }}
              >
                {isPaginated
                  ? `CARD ${String(pageIndex + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`
                  : 'SPARKARD EDITION'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: template.h1AccentBg,
                  border: template.dark ? undefined : '1px solid rgba(17,19,24,0.18)',
                }}
              />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  color: template.mutedColor,
                }}
              >
                {customize.pageMode === 'paginated' ? customize.aspectRatio : 'LONG'}
              </span>
            </div>
          </div>
        )}
        {template.decoration === 'tape' && (
          <>
            <div
              style={{
                position: 'absolute',
                top: -9,
                left: 22,
                width: 58,
                height: 18,
                backgroundColor: template.h1AccentBg,
                opacity: 0.78,
                transform: 'rotate(-5deg)',
                borderRadius: 2,
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: -9,
                right: 22,
                width: 52,
                height: 18,
                backgroundColor: template.h1AccentBg,
                opacity: 0.72,
                transform: 'rotate(4deg)',
                borderRadius: 2,
                pointerEvents: 'none',
              }}
            />
          </>
        )}

        {template.decoration === 'classical-corners' && (
          <>
            <span style={{ position: 'absolute', top: 10, left: 10, width: 12, height: 12, borderTop: `2px solid ${template.accentColor}`, borderLeft: `2px solid ${template.accentColor}`, opacity: 0.55 }} />
            <span style={{ position: 'absolute', top: 10, right: 10, width: 12, height: 12, borderTop: `2px solid ${template.accentColor}`, borderRight: `2px solid ${template.accentColor}`, opacity: 0.55 }} />
            <span style={{ position: 'absolute', bottom: 10, left: 10, width: 12, height: 12, borderBottom: `2px solid ${template.accentColor}`, borderLeft: `2px solid ${template.accentColor}`, opacity: 0.55 }} />
            <span style={{ position: 'absolute', bottom: 10, right: 10, width: 12, height: 12, borderBottom: `2px solid ${template.accentColor}`, borderRight: `2px solid ${template.accentColor}`, opacity: 0.55 }} />
          </>
        )}

        {template.decoration === 'double-frame' && (
          <div
            style={{
              position: 'absolute',
              inset: 8,
              border: `1px solid ${template.dividerColor}`,
              borderRadius: Math.max(2, template.cardRadius - 2),
              pointerEvents: 'none',
            }}
          />
        )}

        {template.decoration === 'torn' && (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 240 10"
              preserveAspectRatio="none"
              style={{
                position: 'absolute',
                top: -8,
                left: 0,
                width: '100%',
                height: 9,
                pointerEvents: 'none',
              }}
            >
              <polygon
                fill={template.cardBg}
                points="0,10 8,2 16,9 24,1 32,8 40,2 48,9 56,3 64,8 72,1 80,9 88,2 96,8 104,2 112,9 120,1 128,8 136,3 144,9 152,2 160,8 168,1 176,9 184,3 192,8 200,2 208,9 216,2 224,8 232,3 240,10"
              />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 240 10"
              preserveAspectRatio="none"
              style={{
                position: 'absolute',
                bottom: -8,
                left: 0,
                width: '100%',
                height: 9,
                pointerEvents: 'none',
              }}
            >
              <polygon
                fill={template.cardBg}
                points="0,0 8,8 16,1 24,9 32,2 40,8 48,1 56,7 64,2 72,9 80,1 88,8 96,2 104,8 112,1 120,9 128,2 136,7 144,1 152,8 160,2 168,9 176,1 184,7 192,2 200,8 208,1 216,8 224,2 232,7 240,0"
              />
            </svg>
          </>
        )}

        {template.decoration === 'notebook-bar' && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingBottom: 10,
              marginBottom: 10,
              borderBottom: `1px dashed ${template.dividerColor}`,
              flexShrink: 0,
            }}
          >
            {Array.from({ length: 10 }).map((_, idx) => (
              <span
                key={idx}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: '#E5DDD0',
                  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.16)',
                }}
              />
            ))}
          </div>
        )}

        {template.decoration === 'terminal-dots' && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexShrink: 0 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF5F56' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFBD2E' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#27C93F' }} />
          </div>
        )}

        {/* Header Widget */}
        {showHeader && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              fontSize: 11.5,
              color: template.mutedColor,
              paddingBottom: 12,
              marginBottom: 14,
              borderBottom: `1px solid ${template.dividerColor}`,
              flexShrink: 0,
            }}
          >
            {widgets.headerLayout === 'text-text' && (
              <>
                <span style={{ fontWeight: 500 }}>{widgets.headerText1}</span>
                <span>{widgets.headerText2}</span>
              </>
            )}
            {widgets.headerLayout === 'date-text' && (
              <>
                <span>{formattedDate}</span>
                <span>{widgets.headerText2 || widgets.headerText1}</span>
              </>
            )}
            {widgets.headerLayout === 'logo-date' && (
              <>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 600,
                    color: template.titleColor,
                  }}
                >
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 4,
                      background: template.accentColor,
                      display: 'inline-block',
                    }}
                  />
                  {widgets.headerText1}
                </span>
                <span>{formattedDate}</span>
              </>
            )}
          </div>
        )}

        {/* Main Content Blocks */}
        <div style={{ flex: 1, minHeight: 0, overflow: isPaginated ? 'hidden' : undefined }}>
          {blocks.length > 0 ? (
            blocks.map((block, idx) => renderCardBlock(block, idx, template, customize, metrics))
          ) : (
            <p style={{ color: template.mutedColor, fontSize: 13, margin: '24px 0' }}>
              在左侧输入内容，即可实时预览卡片效果…
            </p>
          )}
        </div>

        {/* Footer Widget */}
        {showFooter && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              fontSize: 11.5,
              color: template.mutedColor,
              paddingTop: 12,
              marginTop: 14,
              borderTop: `1px solid ${template.dividerColor}`,
              flexShrink: 0,
            }}
          >
            <span>{widgets.footerText}</span>
            {widgets.footerLayout === 'text-date' && <span>{formattedDate}</span>}
            {widgets.footerLayout === 'text-page' && (
              <span>
                {String(pageIndex + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Outer Watermark */}
      {widgets.watermarkEnabled && widgets.watermarkText.trim() && (
        <div
          style={{
            textAlign: 'center',
            fontSize: 11,
            color: template.watermarkColor,
            marginTop: 10,
            letterSpacing: '0.03em',
            flexShrink: 0,
          }}
        >
          {widgets.watermarkText}
        </div>
      )}
    </div>
  );
};

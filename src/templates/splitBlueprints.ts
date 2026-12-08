import type { ColorPalette } from '@/types/studio';

export type SplitStyleKind =
  | 'bento'
  | 'memo'
  | 'sticky'
  | 'gridnote'
  | 'magazine'
  | 'chat'
  | 'macwin'
  | 'poster'
  | 'nightquote';

export interface SplitSkinBlueprint {
  id: SplitStyleKind;
  isDark?: boolean;
  fontFamily: string;
  labelTag: string;
  resolveAccent: (p: ColorPalette) => string;
}

const SANS = '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const SERIF = '"Songti SC", "Noto Serif SC", Georgia, "Times New Roman", serif';

export const SPLIT_BLUEPRINTS: Record<SplitStyleKind, SplitSkinBlueprint> = {
  bento: {
    id: 'bento',
    fontFamily: SANS,
    labelTag: 'BENTO GRID',
    resolveAccent: (p) => p.accent,
  },
  memo: {
    id: 'memo',
    fontFamily: SANS,
    labelTag: '备忘录',
    resolveAccent: (p) => p.accent,
  },
  sticky: {
    id: 'sticky',
    fontFamily: SANS,
    labelTag: 'STICKY NOTE',
    resolveAccent: (p) => p.accent,
  },
  gridnote: {
    id: 'gridnote',
    fontFamily: SANS,
    labelTag: 'STUDY NOTE',
    resolveAccent: (p) => p.accent,
  },
  magazine: {
    id: 'magazine',
    fontFamily: SERIF,
    labelTag: 'EDITORIAL VOL.01',
    resolveAccent: (p) => p.accent,
  },
  chat: {
    id: 'chat',
    fontFamily: SANS,
    labelTag: '干货研究所',
    resolveAccent: (p) => p.accent,
  },
  macwin: {
    id: 'macwin',
    fontFamily: SANS,
    labelTag: 'sparkard_deck.md',
    resolveAccent: (p) => p.accent,
  },
  poster: {
    id: 'poster',
    fontFamily: SANS,
    labelTag: 'POP! EDITION',
    resolveAccent: (p) => p.accent,
  },
  nightquote: {
    id: 'nightquote',
    isDark: true,
    fontFamily: SANS,
    labelTag: 'NIGHT QUOTE',
    resolveAccent: (p) => p.accent,
  },
};

export function getSplitBlueprint(id: string): SplitSkinBlueprint {
  return SPLIT_BLUEPRINTS[id as SplitStyleKind] ?? SPLIT_BLUEPRINTS.bento;
}

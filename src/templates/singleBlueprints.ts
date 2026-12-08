import type { ColorPalette } from '@/types/studio';

export type SingleStyleKind =
  | 'bento'
  | 'memo'
  | 'sticky'
  | 'gridnote'
  | 'magazine'
  | 'chat'
  | 'macwin'
  | 'poster'
  | 'nightquote';

export interface SingleSkinBlueprint {
  id: SingleStyleKind;
  isDark?: boolean;
  fontFamily: string;
  labelTag: string;
  resolveAccent: (p: ColorPalette) => string;
}

const SANS = '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const SERIF = '"Songti SC", "Noto Serif SC", Georgia, "Times New Roman", serif';
const MONO = '"JetBrains Mono", "Fira Code", Consolas, monospace';

export const SINGLE_BLUEPRINTS: Record<SingleStyleKind, SingleSkinBlueprint> = {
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
    labelTag: 'EDITORIAL ISSUE',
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
    labelTag: 'sparkard_note.md',
    resolveAccent: (p) => p.accent,
  },
  poster: {
    id: 'poster',
    fontFamily: SANS,
    labelTag: 'POP! ISSUE',
    resolveAccent: (p) => p.accent,
  },
  nightquote: {
    id: 'nightquote',
    isDark: true,
    fontFamily: MONO.includes('JetBrains') ? SANS : SANS,
    labelTag: 'NIGHT EDITION',
    resolveAccent: (p) => p.accent,
  },
};

export function getSingleBlueprint(id: string): SingleSkinBlueprint {
  return SINGLE_BLUEPRINTS[id as SingleStyleKind] ?? SINGLE_BLUEPRINTS.bento;
}

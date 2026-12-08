import type { ColorPalette } from '@/types/studio';

export const COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'bento',
    labelZh: '便当蓝',
    labelEn: 'Bento',
    accent: '#2563EB',
    surface: '#F4F4F5',
    ink: '#111827',
    body: '#4B5563',
  },
  {
    id: 'coral',
    labelZh: '珊瑚红',
    labelEn: 'Coral',
    accent: '#e05a4b',
    surface: '#fff8f6',
    ink: '#2a1210',
    body: '#4a3330',
  },
  {
    id: 'sage',
    labelZh: '抹茶绿',
    labelEn: 'Matcha',
    accent: '#4a7c59',
    surface: '#f4faf6',
    ink: '#172312',
    body: '#344d38',
  },
  {
    id: 'amber',
    labelZh: '琥珀金',
    labelEn: 'Amber',
    accent: '#c47c2b',
    surface: '#fffbf4',
    ink: '#1f1508',
    body: '#4a3010',
  },
  {
    id: 'plum',
    labelZh: '梅子紫',
    labelEn: 'Plum',
    accent: '#8b3a62',
    surface: '#fdf4f8',
    ink: '#2a1020',
    body: '#4a2a38',
  },
  {
    id: 'ink',
    labelZh: '水墨靛',
    labelEn: 'Indigo',
    accent: '#2d3561',
    surface: '#f4f5fb',
    ink: '#0f1220',
    body: '#333650',
  },
];

export function findPalette(id: string): ColorPalette {
  return COLOR_PALETTES.find((item) => item.id === id) ?? COLOR_PALETTES[0];
}

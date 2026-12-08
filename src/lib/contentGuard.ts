import type { UILanguage } from '@/types/studio';

interface GuardCategory {
  id: string;
  labelZh: string;
  labelEn: string;
  terms: string[];
}

const GUARD_CATEGORIES: GuardCategory[] = [
  {
    id: 'violence',
    labelZh: '暴力违禁',
    labelEn: 'Violence & Harm',
    terms: [
      '血腥', '暴力', '恐怖分子', '恐怖组织', '极端主义', '暗杀', '谋杀',
      '自杀', '自残', '虐待', '家暴', '械斗', '核武器', '生化武器',
      '吸毒', '贩毒', '制毒', '赌博', '赌场', '绑架', '勒索', '敲诈',
      '诈骗', '传销', '非法集资', '洗钱', '黑社会', 'murder', 'assassinate',
      'terrorism', 'terrorist', 'cocaine', 'heroin',
    ],
  },
  {
    id: 'adult',
    labelZh: '色情低俗',
    labelEn: 'Adult Content',
    terms: [
      '色情', '淫秽', '裸照', '约炮', '援交', '包养', '裸聊', '裸贷',
      '性交易', '情色', 'porn', 'xxx', 'nsfw', 'hentai', 'onlyfans',
    ],
  },
  {
    id: 'diversion',
    labelZh: '站外引流',
    labelEn: 'Off-Platform Diversion',
    terms: [
      '加微信', '加我微信', '微信：', '微信:', 'vx:', 'vx：', 'wx:', 'wx：',
      '加QQ', '私信我', '滴滴我', '扫码关注', '个人主页链接',
      'whatsapp', 'telegram', 'dm me', 'link in bio',
    ],
  },
  {
    id: 'adLaw',
    labelZh: '广告法极限词',
    labelEn: 'Superlative Ad Claims',
    terms: [
      '国家级', '世界第一', '天下第一', '全网第一', '销量第一', '行业第一',
      '独一无二', '史无前例', '绝无仅有', '百分百有效', '100%保证',
      '永久有效', '万能神效', '顶级极品', '100% guarantee', 'world first',
      'risk-free', 'unbeatable',
    ],
  },
  {
    id: 'medical',
    labelZh: '医疗夸大宣传',
    labelEn: 'Medical Claims',
    terms: [
      '包治百病', '药到病除', '祖传秘方', '特效神药', '杀死癌细胞',
      '彻底根治', '减肥神药',
    ],
  },
  {
    id: 'finance',
    labelZh: '金融违规承诺',
    labelEn: 'Financial Promises',
    terms: [
      '稳赚不赔', '保本高收益', '零风险高回报', '内幕消息', '免费荐股',
      '带单喊单', '炒币暴富',
    ],
  },
  {
    id: 'superstition',
    labelZh: '封建迷信',
    labelEn: 'Superstition',
    terms: ['算命改运', '看风水招财', '驱鬼辟邪', '开光转运', '巫术诅咒'],
  },
];

export interface ComplianceMatch {
  term: string;
  categoryId: string;
  categoryLabel: string;
}

export interface ComplianceReport {
  flagged: boolean;
  matches: ComplianceMatch[];
}

export function scanCompliance(text: string, lang: UILanguage): ComplianceReport {
  if (!text) return { flagged: false, matches: [] };
  const normalized = text.toLowerCase();
  const seenTerms = new Set<string>();
  const matches: ComplianceMatch[] = [];

  for (const group of GUARD_CATEGORIES) {
    for (const term of group.terms) {
      const needle = term.toLowerCase();
      if (normalized.includes(needle) && !seenTerms.has(needle)) {
        seenTerms.add(needle);
        matches.push({
          term,
          categoryId: group.id,
          categoryLabel: lang === 'en' ? group.labelEn : group.labelZh,
        });
      }
    }
  }

  return { flagged: matches.length > 0, matches };
}

export function formatComplianceAlert(report: ComplianceReport, lang: UILanguage): string {
  if (!report.flagged) return '';
  const terms = report.matches.map((m) => m.term);
  const categories = Array.from(new Set(report.matches.map((m) => m.categoryLabel)));

  if (lang === 'en') {
    return `Compliance warning — detected restricted terms: ${terms.join(', ')} (${categories.join(', ')}). Please edit or regenerate.`;
  }
  return `合规提醒：内容包含敏感/极限词（${terms.join('、')}），涉及类别：${categories.join('、')}。建议修改后导出或重新生成。`;
}

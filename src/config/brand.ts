import type { SingleCardDocument, SlideItem } from '@/types/studio';

export const BRAND_CONFIG = {
  appNameZh: 'Sparkard 灵卡',
  appNameEn: 'Sparkard',
  taglineZh: '灵感成卡 · AI 图文排版工坊',
  taglineEn: 'Turn Ideas Into Visual Cards',
  maxHistorySnapshots: 5,
  maxReferenceImageBytes: 5 * 1024 * 1024,
  acceptedImageMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
};

export const SAMPLE_SINGLE_ZH: SingleCardDocument = {
  emoji: '☕',
  category: '效率成长',
  title: '告别无效努力：高能量人士都在用的 4 个晨间习惯',
  lead: '真正拉开差距的，往往不是你熬了多少夜，而是每天醒来后最初的 45 分钟。',
  sections: [
    {
      heading: '01 · 醒后先喝温水再看手机',
      text: '把手机放在客厅充电，起床后先补充 300ml 温水与 5 分钟自然光照射，让大脑平稳切换至专注状态，避免一早被碎片信息劫持注意力。',
    },
    {
      heading: '02 · 只写三件今日必达事项',
      text: '清单越长，拖延越重。每天只锁定 3 个真正推动长期目标的核心任务，按难度从高到低排序，上午优先攻克最关键的一件。',
    },
    {
      heading: '03 · 90 分钟深度无打扰冲刺',
      text: '开启专注模式并关闭所有弹窗通知，配合番茄节律完成整块输出。把零散回复统一留到午后处理，效率至少翻倍。',
    },
    {
      heading: '04 · 睡前 3 分钟复盘明日开局',
      text: '在离开书桌前写下明早第一步动作，消除启动阻力。当你清楚醒来该做什么，自律就会变成顺理成章的惯性。',
    },
  ],
  tip: '坚持连续打卡 14 天，先从最小动作“醒后 10 分钟不碰手机”开始建立正反馈。',
  tags: ['效率提升', '自我管理', '晨间习惯', '深度工作', '成长干货'],
};

export const SAMPLE_SLIDES_ZH: SlideItem[] = [
  {
    type: 'cover',
    emoji: '✨',
    category: '内容创作',
    title: '普通人做图文自媒体，如何写出高收藏干货卡片？',
    subtitle: '拆解 4 个可复制的视觉排版与结构心法，让你的内容一眼就被记住',
  },
  {
    type: 'content',
    heading: '📌 黄金三秒：封面只留一个核心冲突',
    text: '信息过载的时代，封面不是目录而是钩子。用“痛点 + 具体结果”构建主标题，副标题补充适用人群或方法数量，字数控制在 24 字以内最具冲击力。',
    extra: '记住：先让人愿意停下来，才有机会被认真读完。',
  },
  {
    type: 'content',
    heading: '🎨 视觉降噪：一页只讲透一个观点',
    text: '把大段文字拆成 3-5 张节奏明快的卡片，每页保持 35% 以上留白。主色只选 1 个强调色，搭配清晰的序号与引用条，阅读阻力立刻减半。',
    extra: '留白不是浪费空间，而是给读者的大脑留出呼吸感。',
  },
  {
    type: 'content',
    heading: '🧩 结构闭环：痛点 → 方法 → 行动清单',
    text: '好干货必须可执行。每页结尾给出一句可直接照做的微行动或金句总结，让读者在划走前忍不住点下收藏与点赞。',
    extra: '让人“看完就能用”，是内容获得长尾传播的关键。',
  },
  {
    type: 'end',
    emoji: '🚀',
    cta: '你平时排版最头疼哪一步？评论区聊聊',
    sub: '点击左上角即可切换 10 套精选风格与 6 组配色，任意文字点击可直接编辑',
    tags: ['自媒体运营', '爆款图文', '排版技巧', '内容创作', '干货分享'],
  },
];

export const SAMPLE_SINGLE_EN: SingleCardDocument = {
  emoji: '⚡',
  category: 'PRODUCTIVITY',
  title: '4 Calm Morning Systems That Double Your Deep-Work Output',
  lead: 'Your best creative hours are won in the first 45 minutes after waking—before notifications take over.',
  sections: [
    {
      heading: '01 · Light & Water Before Screens',
      text: 'Leave your phone outside the bedroom. Hydrate and step into natural daylight for 5 minutes so your mind wakes up clear rather than reactive.',
    },
    {
      heading: '02 · Pick Exactly Three Needle-Movers',
      text: 'Long to-do lists fuel procrastination. Lock in three high-leverage outcomes and tackle the hardest one before checking messages.',
    },
    {
      heading: '03 · Protect One 90-Minute Focus Block',
      text: 'Mute every alert and work in a single uninterrupted sprint. Batch Slack, email, and admin tasks into an afternoon window.',
    },
    {
      heading: '04 · Stage Tomorrow in 3 Minutes',
      text: 'End the day by writing down the exact first step for tomorrow morning. Removing startup friction makes consistency effortless.',
    },
  ],
  tip: 'Start tiny: keep your phone untouched for just the first 15 minutes for 7 days straight.',
  tags: ['DeepWork', 'FocusHabits', 'CreatorWorkflow', 'TimeDesign', 'DailySystems'],
};

export const SAMPLE_SLIDES_EN: SlideItem[] = [
  {
    type: 'cover',
    emoji: '🎨',
    category: 'DESIGN SYSTEM',
    title: 'How to Craft Scroll-Stopping Carousel Cards in Minutes',
    subtitle: '4 repeatable visual hierarchy principles for high-save social posts',
  },
  {
    type: 'content',
    heading: '✨ Rule 1: One Hook Per Cover',
    text: 'Your cover is a billboard, not a table of contents. Pair a bold outcome-driven headline with a tight subtitle so readers immediately know why it matters.',
    extra: 'Clarity beats cleverness every single time.',
  },
  {
    type: 'content',
    heading: '📐 Rule 2: Generous Whitespace Wins',
    text: 'Keep one idea per slide and protect at least 35% breathing room. Pair one accent color with strong typographic contrast to make scanning effortless.',
    extra: 'Whitespace guides the eye and signals editorial quality.',
  },
  {
    type: 'content',
    heading: '🔁 Rule 3: Close With Action',
    text: 'Wrap up with a concise prompt or takeaway checklist so readers feel rewarded and inspired to bookmark or share with teammates.',
    extra: 'Actionable takeaways drive saves and organic reach.',
  },
  {
    type: 'end',
    emoji: '💡',
    cta: 'Which layout style fits your brand best?',
    sub: 'Click any text on the canvas to edit inline, or switch styles on the left panel.',
    tags: ['ContentDesign', 'SocialCards', 'VisualStorytelling', 'CreatorTools', 'Typography'],
  },
];

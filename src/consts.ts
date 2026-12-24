export const SITE = {
  name: '有余',
  nameEn: 'YOUYU',
  title: '有余 · 个人志',
  tagline: '在代码与生活之间，留一点余地。',
  description:
    '有余是 Ranluo 的个人博客，记录设计、技术、阅读与生活里，那些值得慢下来想一想的事。',
  author: 'Ranluo',
  authorFull: 'Chen Ranluo',
  email: '2727822993@qq.com',
  github: 'https://github.com/CandiceLuo123',
  url: 'https://candiceluo123.github.io',
  locale: 'zh-CN',
  since: 2026,
};

export const NAV = [
  { href: '/', label: '首页', en: 'Home' },
  { href: '/blog/', label: '文章', en: 'Writing' },
  { href: '/projects/', label: '作品', en: 'Works' },
  { href: '/about/', label: '关于', en: 'About' },
];

export const NOW = [
  { label: '正在做', value: '把这个博客慢慢写满' },
  { label: '正在学', value: '如何把想法做成产品' },
  { label: '正在读', value: '《设计中的设计》' },
  { label: '现居', value: '中国 · 南方' },
];

export const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/CandiceLuo123', icon: 'github' },
  { label: 'Email', href: 'mailto:2727822993@qq.com', icon: 'mail' },
  { label: 'RSS', href: '/rss.xml', icon: 'rss' },
];

export type CoverVariant =
  | 'sunrise'
  | 'arch'
  | 'grid'
  | 'waves'
  | 'orbit'
  | 'window'
  | 'moon'
  | 'stack';

export interface Project {
  index: string;
  title: string;
  en: string;
  description: string;
  year: string;
  role: string;
  tags: string[];
  status: '已上线' | '持续更新' | '实验中';
  cover: CoverVariant;
  coverText: string;
  accent: string;
  links: { label: string; href: string }[];
  featured?: boolean;
}

export const PROJECTS: Project[] = [
  {
    index: '01',
    title: '冬至 · 今夜最长',
    en: 'DONGZHI',
    description:
      '一封有灯、有饭、有歌的冬至问候。用动画、声音与一点点仪式感，把一年里最长的夜，过得暖一点。',
    year: '2026',
    role: '设计 / 开发',
    tags: ['互动叙事', 'CSS 动画', 'Web Audio'],
    status: '已上线',
    cover: 'moon',
    coverText: '冬',
    accent: '#D9572B',
    links: [
      { label: '在线体验', href: 'https://candiceluo123.github.io/dongzhi/' },
      { label: 'GitHub', href: 'https://github.com/CandiceLuo123/dongzhi' },
    ],
    featured: true,
  },
  {
    index: '02',
    title: '雪落平安夜',
    en: 'MERRY CHRISTMAS',
    description:
      '一份有雪、有音乐、有一封信的纯静态互动贺卡网站。轻轻打开，就能听见冬天落下来的声音。',
    year: '2026',
    role: '设计 / 开发',
    tags: ['互动贺卡', '视觉设计', '纯静态'],
    status: '已上线',
    cover: 'window',
    coverText: '雪',
    accent: '#24463A',
    links: [
      { label: '在线体验', href: 'https://candiceluo123.github.io/merry-christmas/' },
      { label: 'GitHub', href: 'https://github.com/CandiceLuo123/merry-christmas' },
    ],
    featured: true,
  },
  {
    index: '03',
    title: 'Jev · 聊天决策助手',
    en: 'JEV CHAT JARVIS',
    description:
      '先看懂对方，再决定怎么回。在按下发送键之前，帮你读懂语境、判断风险、起草回复的聊天辅助工具。',
    year: '2026',
    role: '产品 / 开发',
    tags: ['AI 产品', '跨平台', '效率工具'],
    status: '已上线',
    cover: 'grid',
    coverText: '问',
    accent: '#2F4A3C',
    links: [
      { label: '访问官网', href: 'https://chatjevs.com' },
      { label: 'GitHub', href: 'https://github.com/CandiceLuo123/jev-chat-jarvis' },
    ],
  },
  {
    index: '04',
    title: 'DSH 桌面宠物',
    en: 'DSH PET',
    description:
      '一行命令装好即用的透明动画小桌宠，支持多开、自由调整大小与位置，也能用 AI 视频素材造一只专属宠物。',
    year: '2026',
    role: '开发 / 开源',
    tags: ['桌面应用', '开源', 'DIY'],
    status: '持续更新',
    cover: 'orbit',
    coverText: '宠',
    accent: '#E0A84E',
    links: [
      { label: 'npm 安装', href: 'https://www.npmjs.com/package/dsh-pet' },
      { label: 'GitHub', href: 'https://github.com/CandiceLuo123/dsh-pet' },
    ],
  },
  {
    index: '05',
    title: '数学建模技能',
    en: 'MATH MODELING SKILL',
    description:
      '面向 CUMCM、MCM/ICM 的三阶段工作流：建模分析、Python / MATLAB 编程与 DOCX 论文生成，附带算法资源库与论文模板。',
    year: '2026',
    role: '整理 / 开发',
    tags: ['AI Skill', '数学建模', '知识库'],
    status: '持续更新',
    cover: 'stack',
    coverText: '模',
    accent: '#3F5B73',
    links: [
      { label: '访问网站', href: 'https://mms.weseeworld.cn' },
      { label: 'GitHub', href: 'https://github.com/CandiceLuo123/math-modeling-skill' },
    ],
  },
  {
    index: '06',
    title: '有余 · 个人博客',
    en: 'YOUYU BLOG',
    description:
      '你正在看的这个站点。用 Astro 与原生 CSS 搭建，自己排版、自己写字、自己部署，安静地属于自己。',
    year: '2026',
    role: '设计 / 开发 / 写作',
    tags: ['Astro', '独立博客', '静态站点'],
    status: '持续更新',
    cover: 'sunrise',
    coverText: '余',
    accent: '#D9572B',
    links: [
      { label: '回到首页', href: '/' },
      { label: 'GitHub', href: 'https://github.com/CandiceLuo123/CandiceLuo123.github.io' },
    ],
  },
];

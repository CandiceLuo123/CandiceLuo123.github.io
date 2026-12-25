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
  { href: '/guestbook/', label: '留言', en: 'Guestbook' },
  { href: '/favorites/', label: '收藏', en: 'Favorites' },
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

// 留言簿与文章评论都存储在公开仓库的 GitHub Issues 中，无需额外后端或 App。
export const COMMENTS = {
  owner: 'CandiceLuo123',
  repo: 'CandiceLuo123.github.io',
  guestbookPrefix: '[留言]',
  threadPrefix: '[评论]',
  guestbookMarker: '<!-- youyu:guestbook -->',
  maxGuestbookLength: 300,
  maxGuestbookName: 20,
} as const;

// 匿名留言板：不需要 GitHub 账号，访客填昵称即可留言，博主可在后台回复。
// 在 https://atabook.org 注册并创建留言簿后，把留言板地址（如 https://yourname.atabook.org/）填到 url 即可。
export const ANONYMOUS_GUESTBOOK = {
  url: 'https://candiceluo.atabook.org/',
  provider: 'Atabook',
  providerUrl: 'https://atabook.org',
} as const;

// 文章点赞：用 Abacus 免费计数 API 记录全站总赞数；同一浏览器只计一次，赞数缓存在浏览器里。
export const LIKES = {
  apiBase: 'https://abacus.jasoncameron.dev',
  namespace: 'candiceluo123.github.io',
  keyPrefix: 'like-',
} as const;

export type CoverVariant =
  | 'sunrise'
  | 'arch'
  | 'grid'
  | 'waves'
  | 'orbit'
  | 'window'
  | 'moon'
  | 'stack'
  | 'valley'
  | 'bubbles'
  | 'gallop';

export interface Project {
  index: string;
  title: string;
  en: string;
  description: string;
  year: string;
  role: string;
  tags: string[];
  status: '已上线' | '持续更新' | '已开源' | '本地可运行' | '实验中';
  cover: CoverVariant;
  coverText: string;
  accent: string;
  links: { label: string; href: string }[];
  featured?: boolean;
}

export const PROJECTS: Project[] = [
  {
    index: '01',
    title: '灵渊纪 · 东方幻想 5V5',
    en: 'LINGYUAN CHRONICLE',
    description:
      '一个原创东方幻想题材的 5V5 MOBA 手游 Web 原型：六位原创英雄、三路兵线与野区、AI 队友和对手，从登录、选角到开团、结算都能真正玩起来。',
    year: '2026',
    role: '策划 / 设计 / 开发',
    tags: ['游戏原型', 'Canvas', '5V5 MOBA'],
    status: '已上线',
    cover: 'valley',
    coverText: '渊',
    accent: '#1F4A40',
    links: [{ label: '在线试玩', href: '/works/lingyuanji/' }],
    featured: true,
  },
  {
    index: '02',
    title: '小铺智答 · 电商客服 Agent',
    en: 'SMARTSHOP AGENT',
    description:
      '智谱 GLM 驱动的多专家电商客服平台：意图路由、七位专家客服与三层记忆协同，配齐商家后台、熔断降级、缓存防护与端到端评测。',
    year: '2026',
    role: '后端 / Agent / 全栈',
    tags: ['多 Agent', 'RAG', '智谱 GLM'],
    status: '已开源',
    cover: 'bubbles',
    coverText: '答',
    accent: '#D9572B',
    links: [{ label: 'GitHub', href: 'https://github.com/CandiceLuo123/SmartShop' }],
    featured: true,
  },
  {
    index: '03',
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
    index: '04',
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
    index: '05',
    title: '人才简历综合优选系统',
    en: 'TALENT EVALUATION',
    description:
      '把一堆简历变成一份可解释的排名：AHP 主观权重、CRITIC 客观权重与 TOPSIS 结合，覆盖 10 项指标，支持分行业分析与雷达图报告。',
    year: '2026',
    role: '全栈 / 评价模型',
    tags: ['FastAPI', 'Vue 3', 'AHP + CRITIC + TOPSIS'],
    status: '本地可运行',
    cover: 'arch',
    coverText: '衡',
    accent: '#234338',
    links: [],
  },
  {
    index: '06',
    title: '草原上奔跑的斑马',
    en: 'GALLOPING ZEBRA',
    description:
      '一匹斑马在草原上奔跑，旁边的鹈鹕骑着自行车——纯 SVG 加 SMIL 手绘动画，没有一行 JavaScript，也没有一行 CSS。',
    year: '2026',
    role: '创意 / SVG 动画',
    tags: ['纯 SVG', 'SMIL 动画', '零 JS'],
    status: '已上线',
    cover: 'gallop',
    coverText: '驰',
    accent: '#C58B3B',
    links: [
      { label: '在线观看', href: '/works/zebra/' },
      { label: 'GitHub', href: 'https://github.com/CandiceLuo123/zebra-running' },
    ],
  },
  {
    index: '07',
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
    index: '08',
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
    index: '09',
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
    index: '10',
    title: '机器学习项目集',
    en: 'MACHINE LEARNING PROJECTS',
    description:
      '三套从数据清洗到模型评估的完整练习：电信客户流失、葡萄酒质量分类与二手车价格预测，覆盖不平衡分类、特征选择与 Stacking 集成。',
    year: '2026',
    role: '数据分析 / 建模',
    tags: ['Python', 'Scikit-learn', 'Stacking'],
    status: '已开源',
    cover: 'waves',
    coverText: '数',
    accent: '#1E3D4E',
    links: [{ label: 'GitHub', href: 'https://github.com/CandiceLuo123/ML_Project' }],
  },
  {
    index: '11',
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

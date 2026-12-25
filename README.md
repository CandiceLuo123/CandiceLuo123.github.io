# 有余 · YOUYU

> 在代码与生活之间，留一点余地。

「有余」是 Ranluo（Chen Ranluo）的个人博客。这里记录设计、技术、阅读与生活里，那些值得慢下来想一想的事。

**线上地址：** <https://candiceluo123.github.io/>

![有余 · YOUYU 品牌预览](./public/og.png)

## 特性

- **安静、耐看的视觉**：纸色、墨色、柿子橘与森林绿构成的设计体系；Fraunces + 中文衬线标题、Manrope 正文、JetBrains Mono 标签，字体全部本地打包，不依赖外部 CDN。
- **完整的博客体验**：首页、文章列表（标签筛选 + 站内搜索）、文章详情（桌面侧边目录、移动端折叠目录、阅读进度与标题高亮）、作品集、留言簿、关于页与 404 页。
- **留言簿与文章评论**：基于公开仓库的 GitHub Issues，不需要额外后端、数据库或第三方评论 App；留言与评论自动读取、原生渲染，数据公开可查，可随时在 GitHub 编辑或关闭隐藏。
- **11 套原创矢量封面**：文章与作品封面由 `CoverArt.astro` 按 `cover` 字段生成，无需手动准备配图；其中「灵渊纪」与「奔跑的斑马」还提供可直接在线体验的静态页面（`public/works/`）。
- **深色 / 浅色主题**：默认跟随系统，支持手动切换并记住选择，无闪烁。
- **⌘K / Ctrl K 全局搜索**：在任意页面唤起命令面板，搜索文章标题、摘要、分类与标签；按 `/` 也可快速打开。
- **文章阅读增强**：代码块一键复制、复制文章链接、推荐阅读、上一篇 / 下一篇、文章标签直达筛选页。
- **SEO 与订阅**：独立 canonical、Open Graph / Twitter Card、JSON-LD 结构化数据、RSS（`/rss.xml`）、站点地图（`/sitemap-index.xml`）、`robots.txt` 与自定义 404。
- **响应式与无障碍**：从 320px 手机到宽屏桌面逐一适配，支持键盘操作、`prefers-reduced-motion` 与语义化标签。
- **零前端框架运行时**：基于 Astro 静态输出，交互全部用少量原生 JavaScript 完成，首屏轻快。

## 技术栈

- [Astro 7](https://astro.build/)（静态站点生成 + Content Collections）
- 原生 CSS（设计变量、自定义属性、少量原生 JS）
- `@astrojs/rss`、`@astrojs/sitemap`
- `@fontsource-variable/*` 本地字体
- `sharp`（仅构建 Open Graph 预览图时使用）
- GitHub Actions + GitHub Pages 自动部署

## 本地开发

环境要求：Node.js 22 及以上（推荐 24，与部署环境一致）与 npm。

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:4321）
npm run dev

# 类型与模板检查
npm run check

# 构建生产版本到 dist/
npm run build

# 本地预览构建产物
npm run preview

# 重新生成 public/og.png 社交分享图
npm run og
```

## 目录结构

```text
.
├─ .github/workflows/deploy.yml   # GitHub Pages 自动部署工作流
├─ public/
│  ├─ favicon.svg                 # 站点图标
│  ├─ og.png                      # 1200×630 社交分享图
│  ├─ images/avatar.png           # 头像
│  └─ works/                      # 可直接在线体验的作品静态资源（lingyuanji/、zebra/）
├─ scripts/
│  ├─ generate-og.mjs             # 用 sharp 渲染 og.png
│  └─ sync-comment-threads.mjs    # 为每篇文章同步创建 GitHub Issue 讨论串
├─ src/
│  ├─ components/                 # 页头、页脚、文章卡片、封面、命令面板、PostComments 等
│  ├─ content/blog/               # 文章（Markdown）
│  ├─ layouts/BaseLayout.astro    # 全局布局
│  ├─ lib/posts.ts                # 排序、阅读时间、日期、标签、相关文章
│  ├─ pages/                      # 页面（含 guestbook.astro、works/zebra.astro）与 RSS / 搜索索引 / robots 路由
│  ├─ scripts/comments.ts         # 留言与评论的 GitHub API、缓存与 DOM 渲染工具
│  ├─ styles/                     # global.css、prose.css 与 comments.css
│  ├─ consts.ts                   # 站点信息、社交链接、近况、评论配置与作品数据
│  └─ content.config.ts           # 文章 frontmatter 校验规则
├─ astro.config.mjs               # Astro 配置（site、sitemap、代码高亮）
└─ package.json
```

## 写一篇文章

在 `src/content/blog/` 下新建一个 Markdown 文件，文件名就是文章地址（例如 `my-new-post.md` 对应 `/blog/my-new-post/`）：

```md
---
title: 文章标题
description: 一两句话的摘要，会用于列表卡片、搜索与 SEO。
pubDate: 2026-12-24
updatedDate: 2026-12-25   # 可选
category: 随笔            # 分类，例如 设计 / 技术 / 阅读 / 生活 / 方法 / 随笔
tags: [随笔, 写作]         # 标签，会出现在筛选、搜索与相关文章里
cover: sunrise            # 封面样式，见下方可选值
coverText: 余              # 可选，封面上的大字，默认「余」
featured: false           # true 会进入首页精选候选
draft: false              # true 时为草稿：不生成页面，也不出现在列表、搜索、RSS 与站点地图中
---

正文从这里开始。支持标准 Markdown、代码块（Shiki 高亮）、引用、表格、脚注与图片。
```

`cover` 可选值：`sunrise`、`arch`、`grid`、`waves`、`orbit`、`window`、`moon`、`stack`、`valley`、`bubbles`、`gallop`。
`featured` 为 `true` 的文章会优先出现在首页精选区；建议保持 2–3 篇精选，并让最新发布的文章自然出现在「最近写下」区域。

## 修改个人信息与内容

| 想改什么 | 改哪里 |
| --- | --- |
| 站点名称、简介、邮箱、GitHub、首页标语 | `src/consts.ts` → `SITE` |
| 导航菜单 | `src/consts.ts` → `NAV` |
| 首页「此刻」便签 | `src/consts.ts` → `NOW` |
| 页脚与关于页的社交链接 | `src/consts.ts` → `SOCIALS` |
| 作品集项目、封面、标签、链接 | `src/consts.ts` → `PROJECTS` |
| 留言与评论所属仓库、标题前缀、字数限制 | `src/consts.ts` → `COMMENTS` |
| 关于页正文、时间线、原则 | `src/pages/about.astro` |
| 头像 | 替换 `public/images/avatar.png` |
| 站点图标 | 替换 `public/favicon.svg` |
| 社交分享图 | 修改 `scripts/generate-og.mjs` 后运行 `npm run og` |
| 主题色、字体、间距等设计变量 | `src/styles/global.css` 顶部的 `:root` 与 `[data-theme='dark']` |
| 首页 Hero 文案与版式 | `src/pages/index.astro` |
| 站点域名（如绑定自定义域名） | `astro.config.mjs` 的 `site` 与 `src/consts.ts` 的 `SITE.url` |

## 留言簿与文章评论

留言与评论全部托管在公开仓库 `CandiceLuo123/CandiceLuo123.github.io` 的 GitHub Issues 中，页面通过 GitHub 公开 REST API 读取并渲染为纯文本，不需要任何密钥，也不需要安装第三方 App。

- **留言簿 `/guestbook/`**：访客填写昵称与留言（最多 300 字）后，会在新标签页打开预填好标题 `[留言] 昵称` 与正文的 GitHub 新建 Issue 页面；用 GitHub 账号确认发布后回到留言簿，页面会自动刷新并贴出新留言。留言簿只展示 **open** 状态且标题以 `[留言]` 开头的 Issue；博主自己的留言会置顶。
- **文章评论**：每篇文章对应一个标题为 `[评论] <slug>` 的 Issue，文章底部的评论区会读取该 Issue 下的全部评论，点击「写评论」或「在 GitHub 回复」即可跳转到对应 Issue 参与讨论。
- **管理方式**：在 GitHub Issues 中直接编辑、关闭或删除对应 Issue 即可管理内容——关闭留言 Issue 会将其从留言墙隐藏；关闭文章讨论串会将其从评论区隐藏（同步脚本不会重新创建已存在的 Issue）。请友善表达，及时关闭广告或不当内容。
- **开源说明**：评论内容保存在公开的 Issues 中，所有访客可见，并受 GitHub 社区准则约束；页面不会执行评论里的 HTML，全部以文本节点渲染。
- **同步讨论串**：新增或修改文章后，可手动运行 `GITHUB_TOKEN=... node scripts/sync-comment-threads.mjs`（GitHub Actions 部署时会自动执行，并已配置 `issues: write` 权限）；脚本会扫描 `src/content/blog/*.md`，为还没有讨论串的文章创建一个 `[评论] <slug>` Issue，已存在（含已关闭）的会跳过。本地无 token 时脚本会安全跳过，不影响构建。
- **限流**：未登录的 GitHub API 每个 IP 每小时 60 次请求，页面会在内存与 `sessionStorage` 中缓存结果（1–2 分钟），并在没有评论时跳过第二次请求；如遇限流，页面会给出重试与「去 GitHub 查看」的降级入口。

## 部署到 GitHub Pages

项目已配置好 GitHub Actions 工作流 `.github/workflows/deploy.yml`：每次推送到 `main` 分支，都会自动执行 `npm ci` → 同步评论讨论串（`node scripts/sync-comment-threads.mjs`，失败不阻塞部署）→ `npm run build`，并把 `dist/` 发布到 GitHub Pages；也可以在仓库的 **Actions** 页面手动触发 `Deploy to GitHub Pages`。

当前仓库 `CandiceLuo123/CandiceLuo123.github.io` 是用户站点仓库，因此直接发布在根路径 `https://candiceluo123.github.io/`。

首次部署或迁移到自己的账号时：

1. 在 GitHub 新建公开仓库 `<你的用户名>.github.io`（或任意仓库名，但需要同步修改 `astro.config.mjs` 的 `site`、`base` 以及 `SITE.url`）。
2. 将本仓库推送到 `main` 分支。
3. 打开仓库 **Settings → Pages**，把 **Source** 设为 **GitHub Actions**（工作流使用 `actions/configure-pages` 与 `actions/deploy-pages`）。
4. 等待 **Actions** 中 `Deploy to GitHub Pages` 工作流完成，即可通过对应地址访问。

> 如果之后绑定自定义域名，请同时更新 `astro.config.mjs` 的 `site`、`src/consts.ts` 的 `SITE.url`，并在 `public/` 下添加 `CNAME` 文件。

## 许可

文字与原创设计归 Ranluo 所有，转载请注明出处；代码可自由参考与学习。

---
title: 用 Astro 搭一座安静的房子
description: 这个博客的来历：为什么选 Astro、内容如何组织，以及怎样把 JavaScript 花在刀刃上。
pubDate: 2026-12-05
category: 技术
tags: [技术, Astro, 前端]
cover: grid
coverText: 静
featured: true
---

你正在看的这个网站，是用 [Astro](https://astro.build) 搭建的。

在决定用它之前，我列过一张很小的需求清单：写文章要像写 Markdown 一样简单；打开要快，最好在很慢的网络下也能读；不要为了一个博客引入一整套后端；最重要的是——几年之后，我还愿意打开它、继续写。

Astro 几乎是为这些需求量身定做的。

## 为什么是 Astro

Astro 的核心想法很朴素：**默认不发送 JavaScript**。

对于博客这种以内容为主的站点，浏览器真正需要的只是 HTML 和 CSS。所有页面在构建时就已经生成好，访问时直接从 CDN 返回，不需要等待框架水合，也不需要为了一篇文章加载几百 KB 的脚本。

当然，博客也需要一点点交互：切换深浅色、打开搜索框、显示阅读进度。Astro 并不反对 JavaScript，它只是建议你把脚本花在真正需要的地方。这种克制，和「有余」想表达的东西很像。

## 内容就是文件夹

在 Astro 里写一篇新文章，只需要在 `src/content/blog/` 下新建一个 `.md` 文件。开头用 frontmatter 描述标题、日期、分类和封面：

```yaml
---
title: 用 Astro 搭一座安静的房子
description: 这个博客的来历。
pubDate: 2026-12-05
category: 技术
tags: [技术, Astro, 前端]
cover: grid
featured: true
---

正文从这里开始。
```

然后通过内容集合（Content Collections）读取并校验它：

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    category: z.string().default('随笔'),
    tags: z.array(z.string()).default([]),
    cover: z.enum(['sunrise', 'grid', 'arch']).default('sunrise'),
    featured: z.boolean().default(false),
  }),
});

export const collections = { blog };
```

有了 schema 之后，如果哪篇文章的日期写错、标签漏写，构建时就会直接报错，而不是等到页面上线才发现。对独立博客来说，这种安心感很重要。

## 把 JavaScript 花在刀刃上

这个站点里所有的“动态效果”，加起来只有几段很小的原生脚本：

- 主题切换：记住你上次选的是日光还是夜读模式；
- 文章搜索：在浏览器里过滤标题、摘要与标签；
- 阅读进度：文章页顶部那条细细的橘色线；
- 目录高亮：滚动时标记当前读到的小节。

没有前端框架运行时，没有沉重的依赖。正因为脚本很少，它们才可以被认真打磨：支持键盘操作、尊重“减少动态效果”的系统偏好，并且在关闭 JavaScript 时，内容依然完整可读。

## 自己部署，才算真正拥有

静态站点最好的地方，是它几乎可以在任何地方安家：GitHub Pages、Cloudflare Pages、Vercel、Netlify，甚至一台小小的服务器。

这个博客选择用 GitHub Actions 自动构建并发布到 GitHub Pages。每次我在本地写完文章，执行一次推送，剩下的编译、生成 RSS 和站点地图、上线，都交给流水线完成。

```yaml
- name: Build
  run: npm run build

- name: Deploy to GitHub Pages
  uses: actions/deploy-pages@v4
```

没有服务器要维护，没有数据库要备份，也没有续费提醒。写作之外的事情，越少越好。

## 房子是拿来住的

选技术栈的时候容易陷入一种错觉：仿佛用了更时髦的框架，博客就会自动变得更好看、更有内容。但工具终究只是工具。

真正让一个博客活起来的，是下一篇还没写的文章，是某天夜里突然想通的一个问题，是几年后回头翻看时，能认出当时的自己。

房子已经搭好了，接下来，慢慢往里面搬东西。

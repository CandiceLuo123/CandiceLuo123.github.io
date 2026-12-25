#!/usr/bin/env node
/**
 * 为每篇文章创建对应的 GitHub Issue 讨论串（标题：[评论] <slug>）。
 *
 * 用法：
 *   GITHUB_TOKEN=... node scripts/sync-comment-threads.mjs [--dry-run]
 *
 * - 部署时由 .github/workflows/deploy.yml 自动执行（使用仓库自带的 GITHUB_TOKEN）。
 * - 已存在（包括被手动关闭）的讨论串会被跳过，因此关闭某个 Issue 就能让那篇文章的评论区安静下来。
 * - 文章文件名即 slug，需与 src/content/blog/*.md 的命名一致。
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BLOG_DIR = path.join(ROOT, 'src/content/blog');

const OWNER = process.env.COMMENT_REPO_OWNER || 'CandiceLuo123';
const REPO = process.env.COMMENT_REPO_NAME || 'CandiceLuo123.github.io';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const PREFIX = '[评论]';
const SITE = (process.env.SITE_URL || 'https://candiceluo123.github.io').replace(/\/$/, '');

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const FORCE = args.has('--force');

/** 读取文章列表：slug 来自文件名，标题与 draft 来自 frontmatter。 */
async function readPosts() {
  const files = (await fs.readdir(BLOG_DIR)).filter((name) => /\.mdx?$/.test(name)).sort();
  const posts = [];
  for (const file of files) {
    const source = await fs.readFile(path.join(BLOG_DIR, file), 'utf8');
    const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const block = frontmatter ? frontmatter[1] : '';
    if (/^\s*draft:\s*true\s*$/m.test(block)) continue;
    const rawTitle = block.match(/^\s*title:\s*(.+?)\s*$/m);
    const title = rawTitle ? rawTitle[1].replace(/^['"]|['"]$/g, '').trim() : file.replace(/\.mdx?$/, '');
    posts.push({ slug: file.replace(/\.mdx?$/, ''), title });
  }
  return posts;
}

function threadBody(post) {
  return [
    `这是《${post.title}》的评论区。`,
    '',
    `文章链接：${SITE}/blog/${post.slug}/`,
    '',
    '欢迎在下方留言，说说你的想法。评论会同步显示在博客文章底部，请友善表达。',
  ].join('\n');
}

async function github(method, route, body) {
  const response = await fetch(`https://api.github.com${route}`, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'youyu-blog-comment-sync',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`${method} ${route} -> HTTP ${response.status} ${text.slice(0, 300)}`);
  }
  return response.status === 204 ? null : response.json();
}

/** 拉取仓库里所有 Issue（含已关闭），按创建时间升序。 */
async function listAllIssues() {
  const issues = [];
  for (let page = 1; page <= 20; page += 1) {
    const batch = await github(
      'GET',
      `/repos/${OWNER}/${REPO}/issues?state=all&per_page=100&page=${page}&sort=created&direction=asc`,
    );
    const real = batch.filter((item) => !item.pull_request);
    issues.push(...real);
    if (batch.length < 100) break;
  }
  return issues;
}

async function main() {
  const posts = await readPosts();
  console.log(`[comment-sync] ${posts.length} 篇已发布文章，目标仓库 ${OWNER}/${REPO}`);

  if (!TOKEN) {
    console.warn('[comment-sync] 未提供 GITHUB_TOKEN / GH_TOKEN，跳过同步。');
    return;
  }

  const issues = await listAllIssues();
  const existing = new Map();
  for (const issue of issues) {
    const title = (issue.title || '').trim();
    if (title.startsWith(PREFIX)) {
      existing.set(title, issue);
    }
  }

  let created = 0;
  let skipped = 0;

  for (const post of posts) {
    const title = `${PREFIX} ${post.slug}`;
    const found = existing.get(title);

    if (found && !FORCE) {
      skipped += 1;
      console.log(`  = ${title}（#${found.number}，${found.state}）已存在，跳过`);
      continue;
    }
    if (found && FORCE) {
      // 仅当显式 --force 且原 Issue 被关闭时才重新打开，保证评论区恢复。
      if (found.state === 'closed') {
        await github('PATCH', `/repos/${OWNER}/${REPO}/issues/${found.number}`, { state: 'open' });
        console.log(`  ~ ${title}（#${found.number}）已重新打开`);
        created += 1;
      } else {
        skipped += 1;
      }
      continue;
    }

    if (DRY_RUN) {
      console.log(`  + ${title}（dry-run，不创建）`);
      created += 1;
      continue;
    }

    try {
      const issue = await github('POST', `/repos/${OWNER}/${REPO}/issues`, {
        title,
        body: threadBody(post),
      });
      console.log(`  + ${title} -> #${issue.number} ${issue.html_url}`);
      created += 1;
      // 避免触发 secondary rate limit。
      await new Promise((resolve) => setTimeout(resolve, 400));
    } catch (error) {
      console.error(`  ! 创建失败 ${title}: ${error.message}`);
    }
  }

  console.log(`[comment-sync] 完成：新建/恢复 ${created} 个，跳过 ${skipped} 个。`);
}

main().catch((error) => {
  console.error('[comment-sync] 执行失败：', error.message);
  process.exitCode = 1;
});

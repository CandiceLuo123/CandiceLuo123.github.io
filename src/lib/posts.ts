import type { CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** 按发布日期从新到旧排序 */
export function sortPosts(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** 粗略估算阅读时间：中文按 400 字/分钟，英文按词计 */
export function getReadingTime(body?: string) {
  const text = (body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ');
  const cjk = (text.match(/[\u3400-\u9fff]/g) ?? []).length;
  const latinWords = (text.replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;
  const words = cjk + latinWords;
  const minutes = Math.max(1, Math.round((cjk + latinWords * 1.5) / 400));
  return { minutes, words };
}

const DATE_FMT = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const SHORT_FMT = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'UTC',
});

/** 2026年12月20日 */
export function formatDate(date: Date): string {
  return DATE_FMT.format(date);
}

/** 2026.12.20 */
export function formatShortDate(date: Date): string {
  return SHORT_FMT.format(date).replace(/\//g, '.');
}

/** 2026-12-20 */
export function formatISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** 统计所有标签及出现次数，按次数从高到低排序 */
export function getAllTags(posts: Post[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

/** 根据分类与标签的重合度挑选相关文章 */
export function getRelatedPosts(current: Post, all: Post[], limit = 3): Post[] {
  return all
    .filter((p) => p.id !== current.id)
    .map((p) => {
      const sharedTags = p.data.tags.filter((t) => current.data.tags.includes(t)).length;
      const sameCategory = p.data.category === current.data.category ? 2 : 0;
      return { post: p, score: sharedTags * 2 + sameCategory };
    })
    .sort((a, b) => b.score - a.score || b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf())
    .slice(0, limit)
    .map((item) => item.post);
}

/** 把标签转成可用作 CSS/URL 的简单字符串 */
export function tagKey(tag: string): string {
  return encodeURIComponent(tag);
}

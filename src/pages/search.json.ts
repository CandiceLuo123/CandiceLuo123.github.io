import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { sortPosts, formatShortDate, getReadingTime } from '../lib/posts';

export const GET: APIRoute = async () => {
  const posts = sortPosts(await getCollection('blog', ({ data }) => !data.draft));

  const index = posts.map((post) => ({
    id: post.id,
    title: post.data.title,
    description: post.data.description,
    category: post.data.category,
    tags: post.data.tags,
    dateLabel: formatShortDate(post.data.pubDate),
    readingTime: getReadingTime(post.body).minutes,
  }));

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};

import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export function getPostSlug(post: Post): string {
  return post.id.replace(/\.md$/i, '').replace(/\s+/g, '-');
}

export function getPostUrl(post: Post): string {
  return `/${getPostSlug(post)}/`;
}

export function getTagSlug(tag: string): string {
  return tag.trim().replace(/\s+/g, '-');
}

export function getTagUrl(tag: string): string {
  return `/tags/${encodeURIComponent(getTagSlug(tag))}/`;
}

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-CA', { timeZone: 'UTC' }); // YYYY-MM-DD
}

export function formatDateShort(date: Date): string {
  return formatDate(date);
}

export function getUpdated(post: Post): Date | null {
  const updated = post.data.updated;
  if (!updated || updated.getTime() === post.data.date.getTime()) return null;
  return updated;
}

export function readingTime(text: string | undefined): number {
  if (!text) return 1;
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = text
    .replace(/[\u4e00-\u9fff]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.ceil(cjk / 300 + words / 200);
  return Math.max(1, minutes);
}

export function excerptFromBody(body: string | undefined, len = 220): string {
  if (!body) return '';
  let text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*([-*_=])\1{2,}\s*$/gm, ' ')
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > len ? text.slice(0, len).trimEnd() + '...' : text;
}

export function getAllTags(posts: Post[]): Map<string, Post[]> {
  const map = new Map<string, Post[]>();
  for (const post of posts) {
    for (const tag of post.data.tags || []) {
      if (!map.has(tag)) map.set(tag, []);
      map.get(tag)!.push(post);
    }
  }
  return map;
}

import rss from '@astrojs/rss';
import { SITE } from '../consts';
import { getPublishedPosts, getPostUrl } from '../lib/posts';

export async function GET(context: { site: URL }) {
  const posts = await getPublishedPosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description || '',
      link: getPostUrl(post),
    })),
  });
}

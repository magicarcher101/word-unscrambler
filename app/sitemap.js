import { blogPosts } from '@/lib/blog-posts';
import { indexableLetterPaths } from '@/lib/letter-list';
import { PRIVACY_POLICY_UPDATED, absoluteUrl } from '@/lib/site';
import { getSitemapUnscrambleWords } from '@/lib/unscramble';

function entry(path, extra = {}) {
  return { url: absoluteUrl(path), ...extra };
}

export default function sitemap() {
  const staticPages = [
    entry('/', { changeFrequency: 'daily', priority: 1 }),
    entry('/about', { changeFrequency: 'monthly', priority: 0.5 }),
    entry('/privacy-policy', {
      lastModified: new Date(`${PRIVACY_POLICY_UPDATED}T00:00:00Z`),
      changeFrequency: 'yearly',
      priority: 0.3,
    }),
    entry('/blog', { changeFrequency: 'weekly', priority: 0.7 }),
  ];

  const blogPages = blogPosts.map((post) => entry(`/blog/${post.slug}`, {
    lastModified: new Date(`${post.date}T00:00:00Z`),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const letterPages = indexableLetterPaths().map((path) => {
    const priority = path.startsWith('/words-') ? 0.8 : 0.9;
    return entry(path, { changeFrequency: 'monthly', priority });
  });

  const unscramblePages = getSitemapUnscrambleWords().map((word) => entry(`/unscramble/${word}`, {
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [
    ...staticPages,
    ...blogPages,
    ...letterPages,
    ...unscramblePages,
  ];
}

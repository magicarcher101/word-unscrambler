// Canonical host is www. The apex domain 307-redirects to www at the Vercel
// edge (project domain settings, not this repo). Override with NEXT_PUBLIC_SITE_URL.
function resolveSiteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const value = fromEnv || 'https://www.wordunscrambler.gg';
  return value.replace(/\/$/, '');
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = 'WordUnscrambler';

// Visible on the privacy policy. Sitemap lastmod for that URL uses the same day.
export const PRIVACY_POLICY_UPDATED = '2026-04-27';

const numberFormat = new Intl.NumberFormat('en-US');

export function formatNumber(value) {
  return numberFormat.format(value);
}

export function absoluteUrl(path = '/') {
  if (!path || path === '/') return SITE_URL;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function privacyUpdatedLabel() {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${PRIVACY_POLICY_UPDATED}T00:00:00Z`));
}

// openGraph and twitter are replaced wholesale by child pages, so this helper
// sets every field those tags need.
export function pageMetadata({ title, description, path, noindex = false, openGraph = {} }) {
  const meta = {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      ...openGraph,
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
  if (noindex) {
    meta.robots = {
      index: false,
      follow: true,
      googleBot: { index: false, follow: true },
    };
  }
  return meta;
}

export function articleMetadata(post) {
  return pageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    openGraph: {
      type: 'article',
      publishedTime: post.date,
    },
  });
}

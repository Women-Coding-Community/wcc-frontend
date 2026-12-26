export const SITE_URL = 'https://www.womencodingcommunity.com';

/**
 * Public pages that are migrated. Placeholder, error and API routes are left
 * out; seo.test.ts fails when this list and src/pages do not match.
 */
export const SITEMAP_PATHS = [
  '/',
  '/about-us/celebrate-her',
  '/about-us/team',
  '/mentorship',
  '/mentorship/ad-hoc-timeline',
  '/mentorship/code-of-conduct',
  '/mentorship/faqs',
  '/mentorship/long-term-timeline',
  '/mentorship/mentee-registration',
  '/mentorship/mentor-registration',
  '/mentorship/mentors',
  '/mentorship/resources',
  '/mentorship/study-groups',
];

export function buildSitemap(): string {
  const urls = SITEMAP_PATHS.map(
    (path) => `  <url><loc>${SITE_URL}${path}</loc></url>`,
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * Only the live domain may be indexed. Every other host is a preview, test or
 * local copy of the site, so crawlers are blocked there.
 */
export function buildRobots(host: string | undefined): string {
  if (host?.toLowerCase() !== new URL(SITE_URL).host) {
    return 'User-agent: *\nDisallow: /\n';
  }
  return `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

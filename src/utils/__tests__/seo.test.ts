import { readdirSync, readFileSync } from 'fs';
import { join, relative } from 'path';

import { buildRobots, buildSitemap, SITE_URL, SITEMAP_PATHS } from '../seo';

const PAGES_DIR = join(__dirname, '../../pages');
const NOT_CONTENT = /^\/(_app|_document|404|500|robots\.txt|sitemap\.xml)$/;
const PLACEHOLDER = /<Typography variant="h4">\s*Welcome to the /;

/** Routes under src/pages that show real content. */
function contentRoutes(dir = PAGES_DIR): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'api' ? [] : contentRoutes(file);
    }
    const route =
      '/' +
      relative(PAGES_DIR, file)
        .replace(/\\/g, '/')
        .replace(/\.tsx$/, '')
        .replace(/(^|\/)index$/, '');
    const hidden =
      NOT_CONTENT.test(route) || PLACEHOLDER.test(readFileSync(file, 'utf8'));
    return hidden ? [] : [route];
  });
}

describe('buildSitemap', () => {
  const xml = new DOMParser().parseFromString(
    buildSitemap(),
    'application/xml',
  );
  const locations = Array.from(xml.getElementsByTagName('loc')).map(
    (loc) => loc.textContent,
  );

  it('is valid sitemap XML', () => {
    expect(xml.getElementsByTagName('parsererror')).toHaveLength(0);
    expect(xml.documentElement.tagName).toBe('urlset');
    expect(xml.documentElement.namespaceURI).toBe(
      'http://www.sitemaps.org/schemas/sitemap/0.9',
    );
  });

  it('lists the main pages with their full address', () => {
    expect(locations).toEqual(
      expect.arrayContaining([
        'https://www.womencodingcommunity.com/',
        'https://www.womencodingcommunity.com/mentorship',
        'https://www.womencodingcommunity.com/mentorship/mentors',
        'https://www.womencodingcommunity.com/about-us/team',
      ]),
    );
    expect(locations).toHaveLength(SITEMAP_PATHS.length);
  });

  it('has every page with content, and no placeholder, error or API route', () => {
    expect([...SITEMAP_PATHS].sort()).toEqual(contentRoutes().sort());
  });
});

describe('buildRobots', () => {
  it('points to the sitemap on the live site', () => {
    const robots = buildRobots('www.womencodingcommunity.com');
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    expect(robots).not.toMatch(/^Disallow: \/$/m);
  });

  it.each([
    'wcc-frontend-git-my-branch.vercel.app',
    'www.womencodingcommunity.com.example.org',
    'localhost:3000',
    undefined,
  ])('blocks all crawlers on %s', (host) => {
    expect(buildRobots(host)).toBe('User-agent: *\nDisallow: /\n');
  });
});

import { expect, test } from '@playwright/test';

const ABSOLUTE = /^https?:\/\/[^/]+/;

for (const { path, lang, ogLocale } of [
  { path: '/', lang: 'es', ogLocale: 'es_LA' },
  { path: '/en', lang: 'en', ogLocale: 'en_US' },
]) {
  test.describe(`SEO of ${path}`, () => {
    test('declares its canonical and the whole hreflang set, with absolute URLs', async ({
      page,
    }) => {
      await page.goto(path);
      const href = (selector: string) => page.locator(selector).getAttribute('href');

      expect(await href('link[rel="canonical"]')).toMatch(
        new RegExp(`${ABSOLUTE.source}${path === '/' ? '/?' : path}$`)
      );
      for (const hreflang of ['es', 'en', 'x-default']) {
        expect(await href(`link[rel="alternate"][hreflang="${hreflang}"]`), hreflang).toMatch(
          ABSOLUTE
        );
      }
      expect(await href('link[rel="alternate"][hreflang="en"]')).toMatch(/\/en$/);
      expect(await href('link[rel="alternate"][hreflang="x-default"]')).not.toMatch(/\/en$/);
    });

    test('has a social preview in its language', async ({ page, request }) => {
      await page.goto(path);
      const meta = (selector: string) => page.locator(selector).getAttribute('content');

      expect(await meta('meta[property="og:locale"]')).toBe(ogLocale);
      expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
      const image = await meta('meta[property="og:image"]');
      expect(image).toMatch(ABSOLUTE);

      const response = await request.get(new URL(image ?? '').pathname);
      expect(response.headers()['content-type']).toBe('image/png');
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
    });

    test('has favicons, the small cut for the tab and an apple icon', async ({ page, request }) => {
      await page.goto(path);
      const icons = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');

      await expect(page.locator('link[rel="icon"][sizes="32x32"][type="image/png"]')).toHaveCount(
        1
      );
      for (const href of await icons.evaluateAll((links) =>
        links.map((link) => link.getAttribute('href') ?? '')
      )) {
        expect((await request.get(href)).headers()['content-type'], href).toMatch(
          /^image\/(png|x-icon)$/
        );
      }
    });

    test('links a manifest whose icons load', async ({ page, request }) => {
      await page.goto(path);
      const href = await page.locator('link[rel="manifest"]').getAttribute('href');
      const { icons } = (await (await request.get(href ?? '')).json()) as {
        icons: { src: string }[];
      };

      expect(icons.length).toBeGreaterThan(0);
      for (const { src } of icons) {
        expect((await request.get(src)).headers()['content-type'], src).toBe('image/png');
      }
    });
  });
}

test.describe('Structured data', () => {
  test('the root publishes WebSite and Organization for the brand', async ({ page }) => {
    await page.goto('/');
    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const graph: { '@type': string; name: string; alternateName: string }[] = JSON.parse(
      raw ?? '{}'
    )['@graph'];

    expect(graph.map((node) => node['@type'])).toEqual(['WebSite', 'Organization']);
    expect(
      graph.every(({ name, alternateName }) => name === 'Chócala' && alternateName === 'Chocala')
    ).toBe(true);
  });

  test('only the root does: WebSite is read at the domain root', async ({ page }) => {
    await page.goto('/en');

    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
  });
});

test.describe('Crawling', () => {
  test('the sitemap lists every page in both languages', async ({ request }) => {
    const body = await (await request.get('/sitemap.xml')).text();

    for (const path of ['/', '/en', '/privacy', '/en/privacy']) {
      expect(body, path).toContain(`${path}</loc>`);
    }
  });

  test('robots.txt and the robots meta follow the indexing flag', async ({ request, page }) => {
    const indexable = process.env.NEXT_PUBLIC_SEO_INDEXABLE === 'true';
    const robots = await (await request.get('/robots.txt')).text();
    await page.goto('/');

    expect(robots).toMatch(indexable ? /Allow: \/\n\s*Sitemap: https?:\/\// : /Disallow: \//);
    expect(await page.locator('meta[name="robots"]').getAttribute('content')).toBe(
      indexable ? 'index, follow' : 'noindex, nofollow'
    );
  });
});

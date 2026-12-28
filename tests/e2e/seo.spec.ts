import { test, expect } from '@playwright/test';

const LANGS = ['he', 'ar', 'en'] as const;
const DIR: Record<string, string> = { he: 'rtl', ar: 'rtl', en: 'ltr' };
const ROUTES: { path: string; indexable: boolean; hasFaq?: boolean }[] = [
  { path: '', indexable: true, hasFaq: true },
  { path: 'clinical-studies/', indexable: true, hasFaq: true },
  { path: 'areas/', indexable: false },
  { path: 'areas/mevaseret-zion/', indexable: true, hasFaq: true },
  { path: 'areas/kiryat-anavim-abu-ghosh/', indexable: true, hasFaq: true },
  { path: 'areas/motza-beit-zayit/', indexable: true, hasFaq: true },
  { path: 'areas/jerusalem-ramot-har-nof/', indexable: true, hasFaq: true },
  { path: 'privacy/', indexable: true },
  { path: 'terms/', indexable: true },
  { path: 'accessibility/', indexable: true },
];

for (const lang of LANGS) {
  for (const r of ROUTES) {
    test(`metadata, schema and CSP hygiene on /${lang}/${r.path}`, async ({ page }) => {
      const cspViolations: string[] = [];
      await page.addInitScript(() => {
        (window as unknown as { __csp: string[] }).__csp = [];
        window.addEventListener('securitypolicyviolation', (e) => {
          (window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective}:${e.blockedURI}`);
        });
      });
      await page.goto(`/${lang}/${r.path}`);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('html')).toHaveAttribute('dir', DIR[lang]);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);
      expect(title.length).toBeLessThanOrEqual(65);
      const desc = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
      expect(desc.length).toBeGreaterThanOrEqual(50);
      expect(desc.length).toBeLessThanOrEqual(160);
      expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(`https://laskin.co.il/${lang}/${r.path}`);
      const alts = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((els) => els.map((e) => [e.getAttribute('hreflang'), e.getAttribute('href')]));
      expect(alts).toEqual([
        ['he', `https://laskin.co.il/he/${r.path}`],
        ['ar', `https://laskin.co.il/ar/${r.path}`],
        ['en', `https://laskin.co.il/en/${r.path}`],
        ['x-default', `https://laskin.co.il/he/${r.path}`],
      ]);
      expect(await page.locator('meta[name="robots"]').getAttribute('content')).toBe(r.indexable ? 'index,follow' : 'noindex,follow');
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await page.locator('meta[property="og:title"]').count()).toBe(1);

      const ld = await page.locator('script[type="application/ld+json"]').textContent();
      const parsed = JSON.parse(ld ?? 'null');
      const items = Array.isArray(parsed) ? parsed : [parsed];
      const business = items[0];
      expect(business['@type']).toBe('HealthAndBeautyBusiness');
      expect(business.name).toBe('La Skin — Aesthetic & Laser Clinic');
      expect(business.url).toBe(`https://laskin.co.il/${lang}/`);
      expect(business.telephone).toBe('+972-58-570-0051');
      expect(business.address.addressLocality).toBe('Har Adar');
      expect(Array.isArray(business.areaServed) && business.areaServed.length).toBeGreaterThan(3);
      if (r.hasFaq) {
        const faq = items.find((x: Record<string, unknown>) => x['@type'] === 'FAQPage');
        expect(faq).toBeTruthy();
        expect(Array.isArray(faq.mainEntity) && faq.mainEntity.length).toBeGreaterThanOrEqual(3);
      }

      // No inline executable scripts, no inline style attributes, and zero CSP violations.
      expect(await page.locator('script:not([src]):not([type="application/ld+json"])').count()).toBe(0);
      expect(await page.locator('[style]').count()).toBe(0);
      cspViolations.push(...(await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp)));
      expect(cspViolations).toEqual([]);

      // No placeholder links or unpublished-content markers may reach production.
      expect(await page.locator('a[href="#"]').count()).toBe(0);
      const html = await page.content();
      expect(html).not.toMatch(/CONTENT_REQUIRED|REVIEW_PENDING|AUTHORITY_REQUIRED|TODO/);
      // Every image has an alt attribute (decorative ones use alt="").
      expect(await page.locator('img:not([alt])').count()).toBe(0);
    });
  }
}

test('WhatsApp links use the clinic number and the language-specific message', async ({ page }) => {
  await page.goto('/he/');
  const hrefs = await page.locator('a[data-wa]').evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href));
  expect(hrefs.length).toBeGreaterThan(3);
  for (const h of hrefs) {
    expect(h).toContain('972585700051');
    expect(decodeURIComponent(h)).toContain('הגעתי מאתר La Skin');
  }
  await page.goto('/he/areas/mevaseret-zion/');
  const loc = await page.locator('.loc-hero a[data-wa]').first().evaluate((e) => (e as HTMLAnchorElement).href);
  expect(decodeURIComponent(loc)).toContain('אני ממבשרת ציון');
  await page.goto('/he/areas/kiryat-anavim-abu-ghosh/');
  const loc2 = await page.locator('.loc-hero a[data-wa]').first().evaluate((e) => (e as HTMLAnchorElement).href);
  expect(decodeURIComponent(loc2)).toContain('קריית ענבים');
  await page.goto('/en/areas/motza-beit-zayit/');
  const loc3 = await page.locator('.loc-hero a[data-wa]').first().evaluate((e) => (e as HTMLAnchorElement).href);
  expect(decodeURIComponent(loc3)).toContain('Motza');
  await page.goto('/ar/areas/jerusalem-ramot-har-nof/');
  const loc4 = await page.locator('.loc-hero a[data-wa]').first().evaluate((e) => (e as HTMLAnchorElement).href);
  expect(decodeURIComponent(loc4)).toContain('راموت');
});

test('clinical studies page links all 4 verified PubMed and DOI sources', async ({ page }) => {
  await page.goto('/he/clinical-studies/');
  for (const pmid of ['24752608', '36756716', '34418288', '32484620']) {
    await expect(page.locator(`a[href="https://pubmed.ncbi.nlm.nih.gov/${pmid}/"]`)).toHaveCount(1);
  }
  expect(await page.locator('a[href^="https://doi.org/10."]').count()).toBe(4);
});

test('sitemap lists indexable canonical URLs, robots.txt allows AI/search crawlers, and llms.txt is served', async ({ request }) => {
  const sm = await (await request.get('/sitemap.xml')).text();
  expect(sm).toContain('<loc>https://laskin.co.il/he/</loc>');
  expect(sm).toContain('<loc>https://laskin.co.il/en/clinical-studies/</loc>');
  expect(sm).toContain('<loc>https://laskin.co.il/ar/areas/mevaseret-zion/</loc>');
  expect(sm).toContain('<loc>https://laskin.co.il/he/areas/kiryat-anavim-abu-ghosh/</loc>');
  expect(sm).toContain('<loc>https://laskin.co.il/en/areas/motza-beit-zayit/</loc>');
  expect(sm).toContain('<loc>https://laskin.co.il/ar/areas/jerusalem-ramot-har-nof/</loc>');
  expect(sm).toContain('<loc>https://laskin.co.il/he/terms/</loc>');
  expect(sm).not.toContain('/areas/</loc>');
  expect(sm).toContain('hreflang="x-default"');

  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).not.toContain('Disallow: /');
  for (const bot of ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot']) {
    expect(robots).toContain(`User-agent: ${bot}`);
  }
  expect(robots).toContain('Allow: /');
  expect(robots).toContain('Sitemap: https://laskin.co.il/sitemap.xml');

  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain('La Skin');
  expect(llms).toContain('Soprano Titanium');
  expect(llms).toContain('https://laskin.co.il/he/areas/kiryat-anavim-abu-ghosh/');
  expect(llms).toContain('https://laskin.co.il/he/areas/motza-beit-zayit/');
  expect(llms).toContain('https://laskin.co.il/he/areas/jerusalem-ramot-har-nof/');
  expect(llms).toContain('https://pubmed.ncbi.nlm.nih.gov/24752608/');
  expect(llms).toContain('https://pubmed.ncbi.nlm.nih.gov/36756716/');
  expect(llms).toContain('https://pubmed.ncbi.nlm.nih.gov/34418288/');
  expect(llms).toContain('https://pubmed.ncbi.nlm.nih.gov/32484620/');
});

test('root redirects to /he/ and unknown paths get the 404 page without inline scripts', async ({ page }) => {
  await page.goto('/');
  await page.waitForURL(/\/he\/$/);
  const res = await page.goto('/he/does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText(/העמוד לא נמצא/);
  expect(await page.locator('script:not([src])').count()).toBe(0);
});

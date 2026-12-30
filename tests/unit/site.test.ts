import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { SITE, WA_MESSAGE, FORM_MESSAGE, whatsappUrl, googleMapsUrl } from '../../src/data/site';
import { dictionaries, LANGS } from '../../src/i18n';
import { LOCALITIES } from '../../src/data/localities';
import { STUDY_SOURCES, doiUrl, pubmedUrl } from '../../src/data/studies';
import { WA_SHOTS } from '../../src/data/waShots';

describe('business facts and WhatsApp links', () => {
  it('uses the confirmed clinic number and non-medical legal name', () => {
    expect(SITE.whatsappNumber).toBe('972585700051');
    expect(SITE.phoneE164).toBe('+972585700051');
    expect(SITE.email).toBe('laskin.amc@gmail.com');
    expect(SITE.legalName).not.toMatch(/Medical/i);
  });
  it('encodes the language-specific message and never embeds visitor data', () => {
    for (const lang of LANGS) {
      const url = whatsappUrl(WA_MESSAGE[lang]);
      expect(url.startsWith('https://wa.me/972585700051?text=')).toBe(true);
      expect(decodeURIComponent(url)).toContain('La Skin');
      expect(FORM_MESSAGE[lang]).toContain('{name}');
      expect(FORM_MESSAGE[lang]).toContain('{phone}');
    }
  });
  it('map links are built from the address only', () => {
    expect(googleMapsUrl).toContain(encodeURIComponent('מבוא החורש 10, הר אדר'));
  });
});

describe('content completeness', () => {
  it('every language has the same dictionary shape and no placeholder markers', () => {
    const keys = (o: unknown, prefix = ''): string[] =>
      o && typeof o === 'object' && !Array.isArray(o)
        ? Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
        : [prefix];
    const he = keys(dictionaries.he).sort();
    expect(keys(dictionaries.en).sort()).toEqual(he);
    expect(keys(dictionaries.ar).sort()).toEqual(he);
    for (const lang of LANGS) {
      const json = JSON.stringify(dictionaries[lang]);
      expect(json).not.toMatch(/CONTENT_REQUIRED|REVIEW_PENDING|AUTHORITY_REQUIRED|TODO|Lorem/);
      expect(dictionaries[lang].nav).toHaveLength(5);
      expect(dictionaries[lang].faq.items).toHaveLength(5);
      expect(dictionaries[lang].studies.qa).toHaveLength(3);
      // Meta length bounds across indexable routes (SEO / Why Won't AI rules)
      for (const [key, meta] of Object.entries(dictionaries[lang].meta)) {
        expect(meta.title.length, `${lang}.meta.${key}.title`).toBeGreaterThanOrEqual(10);
        expect(meta.title.length, `${lang}.meta.${key}.title`).toBeLessThanOrEqual(65);
        if (key !== 'notFound') {
          expect(meta.desc.length, `${lang}.meta.${key}.desc`).toBeGreaterThanOrEqual(50);
          expect(meta.desc.length, `${lang}.meta.${key}.desc`).toBeLessThanOrEqual(160);
        }
      }
      // Guard against absolute/unverified marketing claims
      expect(json).not.toMatch(/היחיד בשוק|only one on the market|الوحيد في السوق|מגיל 8|100%|לצמיתות|קליניקה אסתטית רפואית|Aesthetic Medical Clinic/i);
    }
  });
  it('clinical studies cite 4 verified PubMed publications with DOI and PMID', () => {
    expect(STUDY_SOURCES).toHaveLength(4);
    for (const s of STUDY_SOURCES) {
      expect(s.pmid).toMatch(/^\d+$/);
      expect(s.doi).toMatch(/^10\./);
      expect(pubmedUrl(s.pmid)).toContain(s.pmid);
      expect(doiUrl(s.doi)).toContain(s.doi);
    }
  });
  it('the owner-supplied locality list is complete, translated, and maps cleanly to the 4 dedicated area guides', () => {
    expect(LOCALITIES).toHaveLength(78);
    for (const l of LOCALITIES) { expect(l.he).toBeTruthy(); expect(l.en).toBeTruthy(); expect(l.ar).toBeTruthy(); }
    const slugs = [...new Set(LOCALITIES.filter((l) => l.page).map((l) => l.page))].sort();
    expect(slugs).toEqual([
      'jerusalem-ramot-har-nof',
      'kiryat-anavim-abu-ghosh',
      'mevaseret-zion',
      'motza-beit-zayit',
    ]);
    // Ensure the 4 locality guides have unique titles, intros, and FAQs (no duplicated doorway copy)
    for (const lang of LANGS) {
      const guides = Object.values(dictionaries[lang].localities);
      expect(guides).toHaveLength(4);
      expect(new Set(guides.map((g) => g.h)).size).toBe(4);
      expect(new Set(guides.map((g) => g.intro)).size).toBe(4);
      const allFaqQs = guides.flatMap((g) => g.faq.map((f) => f.q));
      expect(allFaqQs).toHaveLength(12);
      expect(new Set(allFaqQs).size).toBe(12);
    }
  });
  it('every WhatsApp screenshot carries a transcript in all three languages', () => {
    expect(WA_SHOTS).toHaveLength(12);
    for (const s of WA_SHOTS) for (const lang of LANGS) expect(s.alt[lang].length).toBeGreaterThan(40);
  });
});

describe('legacy 301 redirects', () => {
  it('maps all historical WordPress URLs with 301 and zero redirect loops', () => {
    const raw = readFileSync(resolve(process.cwd(), 'public/_redirects'), 'utf8');
    const rules = raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const [from, to, status] = line.split(/\s+/);
        return { from, to, status };
      });

    const bySource = new Map(rules.map((r) => [r.from, r]));
    const required: Array<[string, string]> = [
      ['/feed', '/he/'],
      ['/feed/', '/he/'],
      ['/comments/feed/', '/he/'],
      ['/kranot/', '/he/'],
      ['/kranot-2/', '/he/'],
      ['/map/', '/he/#contact'],
      ['/secrets/', '/he/'],
      ['/author/*', '/he/'],
      ['/he/feed/', '/he/'],
      ['/he/kranot-2/', '/he/'],
      ['/he/map/', '/he/#contact'],
      ['/en/feed/', '/en/'],
      ['/en/comments/feed/', '/en/'],
      ['/en/kranot-2/', '/en/'],
      ['/en/map/', '/en/#contact'],
      ['/en/secrets/', '/en/'],
      ['/ar/feed', '/ar/'],
      ['/ar/feed/', '/ar/'],
      ['/ar/comments/feed/', '/ar/'],
      ['/ar/kranot/', '/ar/'],
      ['/ar/kranot-2', '/ar/'],
      ['/ar/kranot-2/', '/ar/'],
      ['/ar/map', '/ar/#contact'],
      ['/ar/map/', '/ar/#contact'],
      ['/ar/secrets/', '/ar/'],
      ['/ar/wp-json/*', '/ar/'],
    ];

    for (const [from, to] of required) {
      const rule = bySource.get(from);
      expect(rule, `missing redirect rule for ${from}`).toBeDefined();
      expect(rule?.to).toBe(to);
      expect(rule?.status).toBe('301');
    }

    // No redirect loops and within Cloudflare Pages dynamic redirect limit (100)
    const dynamicCount = rules.filter((r) => r.from.includes('*')).length;
    expect(dynamicCount).toBeLessThanOrEqual(100);
    for (const r of rules) {
      const targetPath = r.to.split('#')[0];
      expect(r.from, `self-redirect on ${r.from}`).not.toBe(targetPath);
      expect(bySource.has(targetPath), `redirect chain/loop target ${targetPath}`).toBe(false);
    }
  });
});

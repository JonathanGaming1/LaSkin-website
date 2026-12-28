# Route inventory

Production origin: `https://laskin.co.il`. Every page has a self-referencing canonical and reciprocal
`hreflang` links for `he`, `ar`, `en` and `x-default` (→ Hebrew). Generated from `src/lib/routes.ts`.

| Route (per language: `/he/`, `/ar/`, `/en/`) | Page type | Indexable | In sitemap |
| --- | --- | --- | --- |
| `/{lang}/` | Home | yes | yes |
| `/{lang}/clinical-studies/` | Clinical studies | yes | yes |
| `/{lang}/areas/` | Service-area list (no unique local content) | **no** (`noindex,follow`) | no |
| `/{lang}/areas/mevaseret-zion/` | Locality page (Mevaseret Zion) with verified route & local FAQ | yes | yes |
| `/{lang}/areas/kiryat-anavim-abu-ghosh/` | Locality page (Kiryat Anavim, Ma'ale HaHamisha & Abu Ghosh) | yes | yes |
| `/{lang}/areas/motza-beit-zayit/` | Locality page (Motza, Beit Zayit & Ein Kerem) | yes | yes |
| `/{lang}/areas/jerusalem-ramot-har-nof/` | Locality page (NW Jerusalem — Ramot & Har Nof) | yes | yes |
| `/{lang}/privacy/` | Privacy policy | yes | yes |
| `/{lang}/terms/` | Terms of use & cancellation policy | yes | yes |
| `/{lang}/accessibility/` | Accessibility statement | yes | yes |
| `/` | Redirect to `/he/` (meta refresh; 301 on hosts with `_redirects`/`.htaccess`) | no | no |
| `/404.html` | Not found (all three languages) | no | no |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt` | generated at build | — | — |

Total: 30 language pages + root redirect + 404 = 32 HTML documents.

## Locality pages policy

The owner supplied 78 localities. Four area clusters have dedicated indexable guides with unique local
directions, road numbers, realistic driving estimates, and distinct local FAQs: **Mevaseret Zion**,
**Kiryat Anavim / Ma'ale HaHamisha / Abu Ghosh**, **Motza / Beit Zayit / Ein Kerem**, and **NW Jerusalem
(Ramot & Har Nof)**. The remaining localities are listed as plain text on `/areas/` and are **not**
generated as thin doorway pages. To add a new locality page: verify its facts, add a `LocalityPageContent`
block in `src/i18n/*.ts`, add a route in `src/lib/routes.ts` and `src/pages/[lang]/areas/<slug>/`, and link
matching localities in `src/data/localities.ts`.

## Preview builds

`DEPLOY_TARGET=preview` builds for `https://maieran228.github.io/LaSkin-website/`: base path
`/LaSkin-website/`, every page `noindex`, `robots.txt` disallows all, sitemap empty.

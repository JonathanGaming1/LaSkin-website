# La Skin Website — Project Rules (laskin.co.il)

## 1. Design Preservation (Zero Redesign)
- Preserve the existing editorial, quiet-luxury layout, spacing, components, and CSS custom properties in `src/styles/global.css`:
  - Palette: `--bg: #FBF8F3`, `--bg-2: #F3ECE1`, `--sand: #EDE5D9`, `--champagne: #E3D2AF`, `--gold: #DFC99A`, `--gold-deep: #A9821F`, `--eyebrow: #7A5E1E`, `--ink: #4D473B`, `--ink-2: #3F3A2F`, `--text: #635B4D`, `--wa: #14803C`.
  - Self-hosted fonts only (`src/assets/fonts/`): `Heebo` (display 200–500), `Assistant` (body 300–600), and `Noto Sans Arabic` (300–700 for `ar`). Never load external font CDNs.
- Every text/background pair must keep WCAG 2.2 AA contrast (>= 4.5:1 normal text, >= 3:1 large text / UI). Verify via `tests/unit/contrast.test.ts`.
- Strictly forbidden AI visual/copy clichés:
  - No generic purple/blue/neon gradients, glassmorphism cards, floating blobs, or icon-badge spam.
  - No duplicated card grids or unnecessary visual redesigns.
  - No robotic, translated-sounding Hebrew, English, or Arabic; write natural, human, respectful clinical prose.

## 2. Factual, Medical & Legal Integrity (Israel)
- Never invent numbers, prices, reviews, practitioner names, coordinates, clinical findings, or cancellation notice hours. Any unverified business or medical claim must be flagged `[VERIFY_SOURCE]` and confirmed with the owner before publishing.
- Never use absolute medical or marketing guarantees ("100%", "לצמיתות / permanent", "היחיד בשוק", "המכשיר המתקדם בעולם", "ללא כאב" without qualification). Use accurate phrasing (e.g., "טיפול נוח וכמעט ללא כאב", "הפחתת שיער לטווח ארוך", "FDA-cleared").
- Avoid the words "רפואית" / "Medical" unless the owner explicitly confirms physician (MD) medical direction.
- Cite only verified, real peer-reviewed studies (with real DOI and PubMed PMID) and always accompany clinical data with a clear non-medical-advice disclaimer.
- Keep Privacy Policy aligned with Amendment 13 to the Israeli Protection of Privacy Law and reflect actual client-side code (`localStorage`, `sessionStorage`, zero cookies/pixels, Cloudflare Pages hosting, WhatsApp/Meta handoff).

## 3. Trilingual Parity & URL Stability
- The site is trilingual (`he`, `ar`, `en`). Every string key in `src/i18n/types.ts` must exist across `he.ts`, `en.ts`, and `ar.ts` with natural translations.
- Never break existing canonical URLs (`/{lang}/`, `/{lang}/clinical-studies/`, `/{lang}/areas/mevaseret-zion/`, `/{lang}/areas/kiryat-anavim-abu-ghosh/`, `/{lang}/areas/motza-beit-zayit/`, `/{lang}/areas/jerusalem-ramot-har-nof/`, `/{lang}/privacy/`, `/{lang}/accessibility/`, `/{lang}/terms/`). Keep `/{lang}/areas/` as `noindex,follow`.

## 4. Security, CSP & Git Discipline
- Keep the site 100% static with zero API keys, webhooks, or secrets in client code; keep `.env*` ignored in `.gitignore`.
- Maintain strict CSP (`script-src 'self'; style-src 'self'`) with zero inline `<script>` (except `application/ld+json`) and zero inline `style=""` attributes.
- Never edit directly on `main` and never run `git push` without explicit owner approval.
- Run `npm run test:all` (check, build, Vitest, Playwright + axe-core) before committing any changes.

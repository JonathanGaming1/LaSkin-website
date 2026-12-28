import type { APIRoute } from 'astro';
import { SITE } from '../data/site';
import { STUDY_SOURCES, doiUrl, pubmedUrl } from '../data/studies';
import { LOCALITIES, FEATURED } from '../data/localities';
import { IS_PREVIEW, absoluteUrl } from '../lib/routes';

export const GET: APIRoute = () => {
  if (IS_PREVIEW) {
    return new Response('# La Skin (Preview Build)\n\nPreview deployment — not for indexing.\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const featuredAreas = LOCALITIES
    .filter((l) => FEATURED.includes(l.en))
    .sort((a, b) => FEATURED.indexOf(a.en) - FEATURED.indexOf(b.en))
    .map((l) => `${l.he} (${l.en})`)
    .join(', ');

  const studies = STUDY_SOURCES.map(
    (s) => `- ${s.authors} (${s.year}). ${s.title} *${s.journal}*. PubMed: ${pubmedUrl(s.pmid)} | DOI: ${doiUrl(s.doi)}`,
  ).join('\n');

  const body = `# La Skin — Aesthetic & Laser Clinic (laskin.co.il)

> Private laser hair removal clinic in Har Adar, Israel (near Mevaseret Zion and Jerusalem), using Soprano Titanium SHR triple-wavelength technology (755nm, 810nm, 1064nm) with continuous contact cooling. Single clinic location with private parking, private entrance, and no overlapping appointments.

## Verified Clinic Facts
- **Name:** ${SITE.legalName}
- **Address:** ${SITE.address.street}, ${SITE.address.city} (${SITE.address.streetEn}, ${SITE.address.cityEn}, Israel)
- **Primary Service Area:** ${featuredAreas} (Mevaseret Zion is ~9 km / 11–15 min drive via Route 1)
- **Technology:** Soprano Titanium SHR (755nm, 810nm, 1064nm), FDA-cleared and Israeli Ministry of Health approved
- **Opening Hours:** Sun–Thu ${SITE.hours.weekdays.opens}–${SITE.hours.weekdays.closes}; Fri ${SITE.hours.friday.opens}–${SITE.hours.friday.closes}
- **Booking & Quotes:** WhatsApp / phone ${SITE.phoneDisplay} (${SITE.phoneE164}), Email ${SITE.email}
- **Privacy Note:** Static site with zero cookies and zero third-party tracking pixels.

## Main Pages (Hebrew / English / Arabic)
- [Hebrew Home (Default)](${absoluteUrl('he', 'home')}): Clinic overview, Soprano Titanium SHR technology, reviews, preparation & aftercare, FAQ, WhatsApp booking.
- [English Home](${absoluteUrl('en', 'home')}): Full clinic overview and FAQ in English.
- [Arabic Home](${absoluteUrl('ar', 'home')}): Full clinic overview and FAQ in Arabic.
- [Clinical Studies (HE)](${absoluteUrl('he', 'studies')}): Peer-reviewed PubMed research on SHR pain comfort, Fitzpatrick I–VI skin safety, and triple-wavelength efficacy.
- [Clinical Studies (EN)](${absoluteUrl('en', 'studies')}): Peer-reviewed PubMed research in English.
- [Mevaseret Zion Guide (HE)](${absoluteUrl('he', 'locality')}) | [(EN)](${absoluteUrl('en', 'locality')}): Driving directions (~9 km via Route 1), parking, and local FAQ for Mevaseret Zion residents.
- [Kiryat Anavim, Ma'ale HaHamisha & Abu Ghosh Guide (HE)](${absoluteUrl('he', 'localityKiryat')}) | [(EN)](${absoluteUrl('en', 'localityKiryat')}): Direct ~5–9 min local climb via Road 425 without Route 1, private parking, and local FAQ.
- [Motza, Beit Zayit & Ein Kerem Guide (HE)](${absoluteUrl('he', 'localityMotza')}) | [(EN)](${absoluteUrl('en', 'localityMotza')}): ~12–20 min westbound drive away from city traffic via Route 1 & Road 425, private entrance, and local FAQ.
- [NW Jerusalem — Ramot & Har Nof Guide (HE)](${absoluteUrl('he', 'localityJerusalem')}) | [(EN)](${absoluteUrl('en', 'localityJerusalem')}): ~16–25 min via Arazim Tunnel (Yitzhak Shamir Rd) & Route 1, or direct Jerusalem public transit (Bus 187), private quiet clinic without a shared lobby, and local FAQ.
- [Privacy Policy (HE)](${absoluteUrl('he', 'privacy')}) | [Accessibility Statement (HE)](${absoluteUrl('he', 'accessibility')}) | [Terms & Cancellation Policy (HE)](${absoluteUrl('he', 'terms')})

## Peer-Reviewed Clinical References Cited
${studies}

## Disclaimer
Information on laskin.co.il is general informational content and does not constitute medical advice. Individual suitability, session count, and outcomes vary from person to person.
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

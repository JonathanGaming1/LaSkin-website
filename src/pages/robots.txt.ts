import type { APIRoute } from 'astro';
import { IS_PREVIEW, ORIGIN, withBase } from '../lib/routes';

const EXPLICIT_BOTS = [
  'Googlebot',
  'Bingbot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
];

export const GET: APIRoute = () => {
  if (IS_PREVIEW) {
    return new Response('# Preview deployment — not for indexing\nUser-agent: *\nDisallow: /\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  const botBlocks = EXPLICIT_BOTS.map((bot) => `User-agent: ${bot}\nAllow: /`).join('\n\n');
  const body = `# La Skin — laskin.co.il\n${botBlocks}\n\nUser-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}${withBase('/sitemap.xml')}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

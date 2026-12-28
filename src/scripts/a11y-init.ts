/**
 * Applies saved accessibility display adjustments from localStorage on pages
 * that do not mount the full main.ts bundle (e.g. 404.html). External bundle
 * only — keeps strict CSP (`script-src 'self'`) with zero inline scripts.
 */
const KEY = 'laskin-a11y';
const SIZES = [100, 110, 120, 135];
const TOGGLES = ['contrast', 'links', 'font', 'motion'] as const;

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}') as { size?: number } & Partial<Record<(typeof TOGGLES)[number], boolean>>;
  const root = document.documentElement;
  const size = typeof saved.size === 'number' && saved.size >= 0 && saved.size < SIZES.length ? saved.size : 0;
  if (size > 0) root.classList.add(`a11y-fs-${size}`);
  for (const k of TOGGLES) {
    if (saved[k]) root.classList.add(`a11y-${k}`);
  }
} catch {
  /* storage unavailable */
}

export {};

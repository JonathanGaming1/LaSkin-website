import { test, expect } from '@playwright/test';

test.describe('lead form', () => {
  test.beforeEach(async ({ page }) => {
    // Capture window.open instead of opening WhatsApp, and track any CSP violations.
    await page.addInitScript(() => {
      (window as unknown as { __opened: string[]; __csp: string[] }).__opened = [];
      (window as unknown as { __opened: string[]; __csp: string[] }).__csp = [];
      window.addEventListener('securitypolicyviolation', (e) => {
        (window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective}:${e.blockedURI}`);
      });
      window.open = ((url: string) => { (window as unknown as { __opened: string[] }).__opened.push(String(url)); return null; }) as typeof window.open;
    });
  });

  test('empty submit shows accessible errors and focuses the first invalid field', async ({ page }) => {
    await page.goto('/he/');
    await page.locator('#lead-form button[type="submit"]').click();
    await expect(page.locator('#lead-name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#lead-phone')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#lead-consent')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#lead-name-err')).not.toBeEmpty();
    await expect(page.locator('#lead-phone-err')).not.toBeEmpty();
    await expect(page.locator('#lead-consent-err')).not.toBeEmpty();
    await expect(page.locator('#lead-name')).toBeFocused();
    await expect(page.locator('#lead-name')).toHaveAttribute('aria-describedby', 'lead-name-err');
    await expect(page.locator('#lead-consent')).toHaveAttribute('aria-describedby', 'lead-consent-err');
  });

  test('invalid phone or missing consent is rejected; valid details with consent open WhatsApp without CSP errors', async ({ page }) => {
    await page.goto('/en/');
    await page.fill('#lead-name', 'Test Person');
    await page.fill('#lead-phone', '12345');
    await page.locator('#lead-form button[type="submit"]').click();
    await expect(page.locator('#lead-phone')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#lead-phone')).toBeFocused();

    await page.fill('#lead-phone', '050-1234567');
    await page.locator('#lead-form button[type="submit"]').click();
    await expect(page.locator('#lead-phone')).toHaveAttribute('aria-invalid', 'false');
    await expect(page.locator('#lead-consent')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#lead-consent')).toBeFocused();

    await page.check('#lead-consent');
    await expect(page.locator('#lead-consent')).toHaveAttribute('aria-invalid', 'false');
    await page.locator('#lead-form button[type="submit"]').click();

    const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
    const csp = await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
    expect(csp).toEqual([]);
    expect(opened).toHaveLength(1);
    expect(opened[0]).toContain('972585700051');
    expect(decodeURIComponent(opened[0])).toContain('Test Person');
    expect(decodeURIComponent(opened[0])).toContain('050-1234567');
    expect(page.url()).not.toContain('?');
    const status = page.locator('#lead-status');
    await expect(status).toBeVisible();
    await expect(status).toHaveAttribute('role', 'status');
    await expect(page.locator('#lead-form button[type="submit"]')).toBeDisabled();
  });

  test('labels are programmatically associated', async ({ page }) => {
    await page.goto('/ar/');
    await expect(page.getByLabel(/الاسم الكامل/)).toHaveAttribute('id', 'lead-name');
    await expect(page.getByLabel(/الهاتف/)).toHaveAttribute('id', 'lead-phone');
    await expect(page.locator('#lead-consent')).toBeVisible();
  });

  test('with JavaScript disabled, form never leaks PII into URL query parameters', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
    const page = await context.newPage();
    try {
      await page.goto('/he/');
      const form = page.locator('#lead-form');
      await expect(form).not.toHaveAttribute('action', /.+/);
      await expect(page.locator('#lead-name')).not.toHaveAttribute('name', /.+/);
      await expect(page.locator('#lead-phone')).not.toHaveAttribute('name', /.+/);
      await expect(page.locator('#lead-consent')).not.toHaveAttribute('name', /.+/);
      await expect(page.locator('#lead-form button[type="submit"]')).toBeDisabled();
      await expect(page.locator('.lead__noscript a[href^="https://wa.me/972585700051"]')).toBeVisible();

      await page.fill('#lead-name', 'Test Person');
      await page.fill('#lead-phone', '050-1234567');
      await page.locator('#lead-consent').focus();
      await page.keyboard.press('Space');
      await expect(page.locator('#lead-consent')).toBeChecked();
      await page.locator('#lead-phone').focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);

      const url = page.url();
      expect(url).not.toContain('?');
      expect(url).not.toContain('Test');
      expect(url).not.toContain('050');
    } finally {
      await context.close();
    }
  });
});

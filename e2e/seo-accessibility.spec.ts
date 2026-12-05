import { test, expect } from '@playwright/test';

test.describe('Phase 5 — SEO, Accessibility & Privacy Verification', () => {
  test('1. robots.txt and sitemap.xml are valid and exclude private/auth-only routes', async ({ request }) => {
    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain('Allow: /');
    expect(robotsText).toContain('Disallow: /dashboard');
    expect(robotsText).toContain('Disallow: /onboarding');
    expect(robotsText).toContain('Disallow: /preview');
    expect(robotsText).toContain('Sitemap: https://pratibhascan-web.vercel.app/sitemap.xml');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('https://pratibhascan-web.vercel.app/');
    expect(sitemapText).toContain('https://pratibhascan-web.vercel.app/register');
    expect(sitemapText).not.toContain('/dashboard');
    expect(sitemapText).not.toContain('/onboarding');
  });

  test('2. Route SEO metadata, canonical URLs, noindex on private/preview routes, and skip link work', async ({
    page,
  }) => {
    // Public home page
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://pratibhascan-web.vercel.app/'
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');

    // Skip link is focusable via keyboard
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink).toBeFocused();

    // Register page has unique title & canonical
    await page.goto('/register', { waitUntil: 'networkidle' });
    await expect(page).toHaveTitle('Create Account | PratibhaScan');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://pratibhascan-web.vercel.app/register'
    );

    // Preview route has noindex, nofollow
    await page.goto('/preview/athlete', { waitUntil: 'networkidle' });
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  });
});

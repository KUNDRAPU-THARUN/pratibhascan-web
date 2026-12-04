import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

test.describe('PratibhaScan Official Landing Page Redesign', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  test('1. Loads landing page with official logo, zero console errors, no broken images, and no horizontal overflow', async ({
    page,
  }, testInfo) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });

    // Title and Hero heading
    await expect(page).toHaveTitle('PratibhaScan | AI-Powered Sports Talent Assessment');
    await expect(
      page.getByRole('heading', { name: 'Discover Your Sporting Potential.' })
    ).toBeVisible();

    // Official Logo & Tagline
    await expect(page.getByLabel('PratibhaScan Home').first()).toBeVisible();
    await expect(page.getByText('AI-Powered Talent Assessment').first()).toBeVisible();

    // No visible KAARYAN LABS marketing or fabricated statistics
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('KAARYAN LABS');
    expect(bodyText).not.toContain('40+ sports');
    expect(bodyText).not.toContain('92%+');
    expect(bodyText).not.toContain('TalentRadar');

    // No horizontal overflow
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    // No broken images
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).filter((img) => !img.complete || img.naturalWidth === 0).length
    );
    expect(brokenImages).toBe(0);

    // Capture viewport-specific screenshots
    if (testInfo.project.name.includes('Desktop')) {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-landing-full.png'), fullPage: true });
      await page.locator('#home').screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-hero.png') });
      await page.locator('#platform').screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-platform-overview.png') });
      await page.locator('#ai-technology').screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-ai-technology.png') });
      await page.locator('#showcase').screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-product-showcase.png') });
      await page.locator('footer').screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-footer.png') });
    } else if (testInfo.project.name.includes('Mobile')) {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-landing-full.png'), fullPage: true });
    }

    expect(consoleErrors).toEqual([]);
  });

  test('2. Interactive Product Showcase tabs switch cleanly', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const arenaTab = page.getByRole('tab', { name: 'Sports Arena: Badminton' });
    await arenaTab.click();
    await expect(page.getByText('Sport-Specific Arenas & Skill Modules')).toBeVisible();

    const vaultTab = page.getByRole('tab', { name: 'The Vault' });
    await vaultTab.click();
    await expect(page.getByText('Organized Athlete Documents & Reports')).toBeVisible();
  });

  test('3. Navigation CTAs route to /register and /login', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Primary Hero CTA -> /register
    await page.getByRole('link', { name: /Get Started Free/i }).first().click();
    await expect(page).toHaveURL(/\/register$/);

    // Back to home and test Login
    await page.goto('/', { waitUntil: 'networkidle' });
    const menuToggle = page.getByLabel('Toggle navigation menu');
    if (await menuToggle.isVisible()) {
      await menuToggle.click();
      await page.getByRole('link', { name: 'Login' }).last().click();
    } else {
      await page.getByRole('link', { name: 'Login' }).first().click();
    }
    await expect(page).toHaveURL(/\/login$/);
  });
});

import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/screenshots/phase4-auth');

test.describe('Phase 4 — Registration, Login & Role Onboarding Flows', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  test('1. /register renders Welcome to PratibhaScan, 3 role cards, ?role= pre-selection, and validation without overflow', async ({
    page,
  }, testInfo) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/register?role=academy', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'Welcome to PratibhaScan' })).toBeVisible();
    await expect(page.getByText('Choose how you want to experience PratibhaScan.')).toBeVisible();

    const athleteCard = page.getByRole('button', { name: /ATHLETE Discover your sporting/i });
    const academyCard = page.getByRole('button', { name: /ACADEMY Explore the PratibhaScan/i });
    const institutionCard = page.getByRole('button', { name: /INSTITUTION Explore sports assessment/i });

    await expect(athleteCard).toBeVisible();
    await expect(academyCard).toHaveAttribute('aria-pressed', 'true');
    await expect(institutionCard).toBeVisible();

    // Switch role to Institution
    await institutionCard.click();
    await expect(institutionCard).toHaveAttribute('aria-pressed', 'true');

    // Empty submit triggers validation messages
    await page.getByRole('button', { name: /Complete Registration/i }).click();
    await expect(page.getByText('Full name must be at least 2 characters')).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    if (testInfo.project.name.includes('Desktop')) {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-register.png'), fullPage: true });
    } else if (testInfo.project.name.includes('Mobile')) {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-register.png'), fullPage: true });
    }

    expect(consoleErrors).toEqual([]);
  });

  test('2. /login renders cleanly, toggles password visibility, validates empty submit, and routes to /forgot-password', async ({
    page,
  }, testInfo) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/login', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'Sign In to PratibhaScan' })).toBeVisible();

    // Toggle password visibility
    const passwordInput = page.locator('#login-password');
    await expect(passwordInput).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'text');

    // Empty submit validation
    await page.getByRole('button', { name: /^Sign In$/i }).click();
    await expect(page.getByText('Please enter a valid email address')).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    if (testInfo.project.name.includes('Desktop')) {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-login.png'), fullPage: true });
    }

    // Navigate to Forgot Password
    await page.getByRole('link', { name: 'Forgot password?' }).click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await expect(page.getByRole('heading', { name: 'Reset Password' })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('3. Three-role demo portals redirect accurately and enforce role isolation', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });

    // Athlete demo login -> /dashboard/athlete
    await page.getByRole('button', { name: /Athlete Arjun Verma/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/athlete/);

    // Role isolation: Athlete cannot access /dashboard/academy
    await page.goto('/dashboard/academy', { waitUntil: 'networkidle' });
    await expect(page.getByText('Access Restricted')).toBeVisible();

    // Sign out -> /login
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.goto('/login', { waitUntil: 'networkidle' });

    // Academy demo login -> /dashboard/academy
    await page.getByRole('button', { name: /Academy Coach Vikram/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/academy/);

    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.goto('/login', { waitUntil: 'networkidle' });

    // Institution demo login -> /dashboard/institution
    await page.getByRole('button', { name: /Institution Officer Rahul/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/institution/);
  });
});

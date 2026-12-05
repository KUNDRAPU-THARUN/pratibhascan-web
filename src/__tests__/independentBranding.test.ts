import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { BRAND, ROLES_CONFIG } from '@/lib/constants';

describe('PratibhaScan Official Branding & Landing Page Verification Suite', () => {
  describe('1. Global Brand Constants (src/lib/constants.ts)', () => {
    it('sets primary brand name to PratibhaScan', () => {
      expect(BRAND.name).toBe('PratibhaScan');
    });

    it('sets official product tagline to "AI-Powered Talent Assessment"', () => {
      expect(BRAND.tagline).toBe('AI-Powered Talent Assessment');
    });

    it('defines sports technology product category', () => {
      expect(BRAND.category).toBe('AI-Assisted Sports Talent Assessment & Athlete Performance Platform');
    });

    it('asserts copyright belongs to PratibhaScan without company marketing prefix', () => {
      expect(BRAND.copyright).toContain('PratibhaScan');
      expect(BRAND.copyright).not.toContain('KAARYAN');
    });

    it('preserves exactly three primary roles: athlete, academy, institution', () => {
      expect(Object.keys(ROLES_CONFIG)).toEqual(['athlete', 'academy', 'institution']);
    });
  });

  describe('2. Official Vector Logo & Brand Components', () => {
    const brandMarkContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/brand/BrandMark.tsx'),
      'utf-8'
    );
    const wordmarkContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/brand/BrandWordmark.tsx'),
      'utf-8'
    );
    const logoSvgContent = fs.readFileSync(
      path.resolve(process.cwd(), 'public/icons/logo.svg'),
      'utf-8'
    );

    it('preserves the exact Android scanner-bracket and star vector geometry in BrandMark and logo.svg', () => {
      expect(brandMarkContent).toContain('M4,9V5C4,4.45 4.45,4 5,4H9');
      expect(brandMarkContent).toContain('#3B82F6');
      expect(brandMarkContent).toContain('#FBBF24');
      expect(logoSvgContent).toContain('M4,9V5C4,4.45 4.45,4 5,4H9');
      expect(logoSvgContent).toContain('#3B82F6');
      expect(logoSvgContent).toContain('#FBBF24');
    });

    it('renders Pratibha in white and Scan in green #10B981 with official tagline', () => {
      expect(wordmarkContent).toContain('Pratibha<span className="text-[#10B981]">Scan</span>');
      expect(wordmarkContent).toContain('AI-Powered Talent Assessment');
    });
  });

  describe('3. HTML Shell & Browser Metadata (index.html)', () => {
    const indexContent = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

    it('sets browser title to "PratibhaScan | AI-Powered Sports Talent Assessment"', () => {
      expect(indexContent).toContain('<title>PratibhaScan | AI-Powered Sports Talent Assessment</title>');
    });

    it('sets modern Open Graph metadata for PratibhaScan', () => {
      expect(indexContent).toContain('content="PratibhaScan | AI-Powered Sports Talent Assessment"');
      expect(indexContent).toContain('content="/images/hero-banner.svg"');
    });

    it('ensures no visible KAARYAN marketing in index.html', () => {
      expect(indexContent).not.toContain('KAARYAN');
    });
  });

  describe('4. Public Layouts, Header & Footer', () => {
    const footerContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/PublicFooter.tsx'),
      'utf-8'
    );
    const headerContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/PublicHeader.tsx'),
      'utf-8'
    );

    it('ensures PublicFooter contains official copyright and no KAARYAN LABS marketing', () => {
      expect(footerContent).not.toContain('KAARYAN LABS');
      expect(footerContent).not.toContain('kaaryanlabs.com');
      expect(footerContent).toContain('© 2026 PratibhaScan. All rights reserved.');
      expect(footerContent).toContain('AI-Powered Talent Assessment');
    });

    it('ensures PublicHeader uses PratibhaScanLogo and has valid navigation links', () => {
      expect(headerContent).toContain('PratibhaScanLogo');
      expect(headerContent).toContain('Get Started Free');
      expect(headerContent).not.toContain('KAARYAN');
    });
  });

  describe('5. Dashboard Chrome & Top Navigation', () => {
    const sidebarContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/DashboardSidebar.tsx'),
      'utf-8'
    );
    const topNavContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/DashboardTopNav.tsx'),
      'utf-8'
    );

    it('ensures DashboardSidebar displays independent PratibhaScan platform stamp', () => {
      expect(sidebarContent).toContain('PratibhaScan · Sports Performance Hub');
      expect(sidebarContent).not.toContain('KAARYAN LABS');
    });

    it('ensures DashboardTopNav displays PratibhaScan Sports Hub and no company branding', () => {
      expect(topNavContent).toContain('Authenticated Portal · PratibhaScan Sports Hub');
      expect(topNavContent).not.toContain('KAARYAN LABS');
    });
  });

  describe('6. Dark Sports AI Landing Page (src/pages/LandingPage.tsx)', () => {
    const landingContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/pages/LandingPage.tsx'),
      'utf-8'
    );

    it('includes all required dark sports AI sections and honest capability statements', () => {
      expect(landingContent).toContain('Discover Your Sporting Potential.');
      expect(landingContent).toContain('Everything You Need for Your Sporting Journey.');
      expect(landingContent).toContain('AI That Helps You Understand Movement');
      expect(landingContent).toContain('Your Journey to Better Performance.');
      expect(landingContent).toContain('Train. Assess. Improve.');
      expect(landingContent).toContain('Explore the PratibhaScan Experience');
      expect(landingContent).toContain('See Your Progress Over Time');
      expect(landingContent).toContain('Your Athletic Records in One Place');
      expect(landingContent).toContain('Your Sporting Potential Starts Here.');
    });

    it('verifies no KAARYAN LABS marketing or unverified claims appear on the landing page', () => {
      expect(landingContent).not.toContain('KAARYAN LABS');
      expect(landingContent).not.toContain('inquiries@kaaryanlabs.com');
      expect(landingContent).not.toContain('40+ sports');
      expect(landingContent).not.toContain('92%+');
      expect(landingContent).not.toContain('TalentRadar');
    });
  });

  describe('7. Auth Pages & Export Modals', () => {
    const loginContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/features/auth/LoginPage.tsx'),
      'utf-8'
    );
    const registerContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/features/auth/RegisterPage.tsx'),
      'utf-8'
    );
    const passportContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/features/athlete/AthletePassportExportModal.tsx'),
      'utf-8'
    );

    it('ensures LoginPage, RegisterPage, and PassportExportModal use PratibhaScan branding only', () => {
      expect(loginContent).not.toContain('KAARYAN LABS');
      expect(registerContent).not.toContain('KAARYAN LABS');
      expect(passportContent).not.toContain('KAARYAN LABS');
    });
  });
});

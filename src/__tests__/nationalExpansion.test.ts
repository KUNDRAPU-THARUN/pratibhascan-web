import { describe, it, expect } from 'vitest';
import {
  DEFAULT_COUNTRY,
  INDIA_STATES_AND_UTS,
  isValidIndianStateOrUT,
} from '@/lib/indiaRegions';
import { INDIA_SPORTS_REGISTRY } from '@/lib/sportsRegistry';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, translate } from '@/lib/i18n';

describe('Phase 13 — National Expansion Readiness (Regions, Sports, i18n)', () => {
  it('supports India as default country and all 28 States + 8 Union Territories (36 total)', () => {
    expect(DEFAULT_COUNTRY).toBe('India');
    expect(INDIA_STATES_AND_UTS).toHaveLength(36);
    const states = INDIA_STATES_AND_UTS.filter((r) => r.type === 'state');
    const uts = INDIA_STATES_AND_UTS.filter((r) => r.type === 'union_territory');
    expect(states).toHaveLength(28);
    expect(uts).toHaveLength(8);
    expect(isValidIndianStateOrUT('Karnataka')).toBe(true);
    expect(isValidIndianStateOrUT('Ladakh')).toBe(true);
    expect(isValidIndianStateOrUT('InvalidState')).toBe(false);
  });

  it('distinguishes profile sports from unimplemented AI sport pose modules', () => {
    const names = INDIA_SPORTS_REGISTRY.map((s) => s.name);
    expect(names).toContain('Cricket');
    expect(names).toContain('Kabaddi');
    expect(names).toContain('Kho-Kho');
    expect(names).toContain('Badminton');
    // No sport claims an implemented sport-specific AI pose module yet
    expect(INDIA_SPORTS_REGISTRY.every((s) => s.aiPoseModuleImplemented === false)).toBe(true);
  });

  it('keeps English as default locale and marks regional locales as requiring human review', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(SUPPORTED_LOCALES).toHaveLength(8);
    expect(translate('brand.tagline', 'en')).toBe('AI-Powered Talent Assessment');
    expect(translate('brand.tagline', 'hi')).toBe('AI-Powered Talent Assessment');
    const nonEnglish = SUPPORTED_LOCALES.filter((l) => l.code !== 'en');
    expect(nonEnglish.every((l) => l.reviewStatus === 'requires_human_review')).toBe(true);
  });
});

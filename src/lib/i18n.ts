export type SupportedLocale = 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'ml' | 'mr' | 'bn';

export interface LocaleDescriptor {
  code: SupportedLocale;
  label: string;
  nativeLabel: string;
  reviewStatus: 'verified_default' | 'requires_human_review';
}

export const SUPPORTED_LOCALES: readonly LocaleDescriptor[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', reviewStatus: 'verified_default' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', reviewStatus: 'requires_human_review' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', reviewStatus: 'requires_human_review' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', reviewStatus: 'requires_human_review' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', reviewStatus: 'requires_human_review' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', reviewStatus: 'requires_human_review' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', reviewStatus: 'requires_human_review' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', reviewStatus: 'requires_human_review' },
] as const;

export const DEFAULT_LOCALE: SupportedLocale = 'en';

export type TranslationKey =
  | 'brand.tagline'
  | 'nav.home'
  | 'nav.platform'
  | 'nav.roles'
  | 'nav.discover'
  | 'nav.verify'
  | 'nav.login'
  | 'nav.getStarted'
  | 'auth.welcome'
  | 'auth.chooseExperience'
  | 'onboarding.stepProfile';

const EN_MESSAGES: Record<TranslationKey, string> = {
  'brand.tagline': 'AI-Powered Talent Assessment',
  'nav.home': 'Home',
  'nav.platform': 'Platform',
  'nav.roles': 'Roles',
  'nav.discover': 'Discover',
  'nav.verify': 'Verify',
  'nav.login': 'Login',
  'nav.getStarted': 'Get Started Free',
  'auth.welcome': 'Welcome to PratibhaScan',
  'auth.chooseExperience': 'Choose how you want to experience PratibhaScan.',
  'onboarding.stepProfile': 'Complete Profile',
};

const HI_MESSAGES: Partial<Record<TranslationKey, string>> = {
  'nav.home': 'होम',
  'nav.discover': 'खोजें',
  'nav.verify': 'सत्यापित करें',
  'nav.login': 'लॉगिन',
};

const DICTIONARIES: Partial<Record<SupportedLocale, Partial<Record<TranslationKey, string>>>> = {
  en: EN_MESSAGES,
  hi: HI_MESSAGES,
};

/**
 * Translates a UI key with safe fallback to English (default locale).
 * Regional dictionaries are intentionally omitted until professionally reviewed by native speakers.
 */
export function translate(key: TranslationKey, locale: SupportedLocale = DEFAULT_LOCALE): string {
  return DICTIONARIES[locale]?.[key] ?? EN_MESSAGES[key];
}

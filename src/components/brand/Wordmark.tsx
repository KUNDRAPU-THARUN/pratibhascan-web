import { PratibhaScanLogo } from './PratibhaScanLogo';
import { BrandMark } from './BrandMark';

interface WordmarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showCompany?: boolean;
  showTagline?: boolean;
  linkToHome?: boolean;
  tone?: 'dark' | 'light';
}

export function PratibhaScanIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return <BrandMark className={className} />;
}

/**
 * Compatibility wrapper around the official PratibhaScanLogo.
 * Defaults to light-surface text for legacy light auth/dashboard shells unless tone="dark" is passed.
 */
export function Wordmark({
  className,
  size = 'md',
  showCompany = true,
  showTagline,
  linkToHome = true,
  tone = 'light',
}: WordmarkProps) {
  const displayTagline = showTagline !== undefined ? showTagline : showCompany;
  return (
    <PratibhaScanLogo
      className={className}
      size={size}
      showTagline={displayTagline}
      linkToHome={linkToHome}
      tone={tone}
    />
  );
}

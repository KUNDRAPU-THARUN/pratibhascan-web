import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { BrandMark } from './BrandMark';
import { BrandWordmark } from './BrandWordmark';

export interface PratibhaScanLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  linkToHome?: boolean;
  tone?: 'dark' | 'light';
}

export function PratibhaScanLogo({
  className,
  size = 'md',
  showTagline = true,
  linkToHome = true,
  tone = 'dark',
}: PratibhaScanLogoProps) {
  const content = (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <BrandMark size={size} />
      <BrandWordmark size={size} showTagline={showTagline} tone={tone} />
    </div>
  );

  if (linkToHome) {
    return (
      <Link
        to="/"
        aria-label="PratibhaScan Home"
        className="group inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
      >
        {content}
      </Link>
    );
  }

  return content;
}

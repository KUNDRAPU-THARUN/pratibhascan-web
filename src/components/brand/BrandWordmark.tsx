import { cn } from '@/lib/utils';

export interface BrandWordmarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  tone?: 'dark' | 'light';
}

const TEXT_SIZES = {
  sm: {
    title: 'text-base',
    tagline: 'text-[9px]',
  },
  md: {
    title: 'text-xl',
    tagline: 'text-[10px]',
  },
  lg: {
    title: 'text-2xl sm:text-3xl',
    tagline: 'text-xs',
  },
} as const;

/**
 * Official PratibhaScan Wordmark
 * - "Pratibha" in white (#FFFFFF) on dark backgrounds (or deep navy on light backgrounds)
 * - "Scan" in brand green (#10B981)
 * - Official tagline: "AI-Powered Talent Assessment"
 */
export function BrandWordmark({
  className,
  size = 'md',
  showTagline = true,
  tone = 'dark',
}: BrandWordmarkProps) {
  return (
    <div className={cn('flex flex-col items-start leading-none select-none', className)}>
      <span
        className={cn(
          'font-extrabold tracking-tight font-sans',
          TEXT_SIZES[size].title,
          tone === 'dark' ? 'text-white' : 'text-navy-950'
        )}
      >
        Pratibha<span className="text-[#10B981]">Scan</span>
      </span>
      {showTagline && (
        <span
          className={cn(
            'mt-1 font-medium tracking-wide',
            TEXT_SIZES[size].tagline,
            tone === 'dark' ? 'text-[#94A3B8]' : 'text-navy-500'
          )}
        >
          AI-Powered Talent Assessment
        </span>
      )}
    </div>
  );
}

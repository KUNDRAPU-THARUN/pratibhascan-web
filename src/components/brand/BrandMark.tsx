import { cn } from '@/lib/utils';

export interface BrandMarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<NonNullable<BrandMarkProps['size']>, string> = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
  xl: 'h-14 w-14',
};

/**
 * Official PratibhaScan BrandMark
 * Preserves the exact Android vector XML path geometry:
 * - Four #3B82F6 scanner-corner brackets
 * - Center #FBBF24 five-point star
 */
export function BrandMark({ className, size = 'md' }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', SIZE_CLASSES[size], className)}
    >
      <path
        d="M4,9V5C4,4.45 4.45,4 5,4H9"
        stroke="#3B82F6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15,4H19C19.55,4 20,4.45 20,5V9"
        stroke="#3B82F6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4,15V19C4,19.55 4.45,20 5,20H9"
        stroke="#3B82F6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15,20H19C19.55,20 20,19.55 20,19V15"
        stroke="#3B82F6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12,15.27L16.18,18L14.54,12.97L19,9.24L13.81,8.63L12,4L10.19,8.63L5,9.24L9.46,12.97L7.82,18L12,15.27Z"
        fill="#FBBF24"
      />
    </svg>
  );
}

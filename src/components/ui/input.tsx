import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  tone?: 'light' | 'dark';
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      label,
      error,
      helperText,
      leftIcon,
      rightElement,
      tone = 'light',
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const internalId = React.useId();
    const inputId = id || internalId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const describedBy =
      [error ? errorId : null, helperText && !error ? helperId : null].filter(Boolean).join(' ') ||
      undefined;

    const isDark = tone === 'dark';

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-xs font-semibold tracking-wide',
              isDark ? 'text-[#CBD5E1]' : 'text-navy-700'
            )}
          >
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span
              className={cn(
                'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center',
                isDark ? 'text-[#64748B]' : 'text-navy-400'
              )}
            >
              {leftIcon}
            </span>
          )}
          <input
            id={inputId}
            type={type}
            ref={ref}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={cn(
              'flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-colors',
              isDark
                ? 'border-[#334155] bg-[#0F172A] text-white placeholder:text-[#64748B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:border-[#3B82F6] disabled:cursor-not-allowed disabled:bg-[#1E293B] disabled:text-[#64748B]'
                : 'border-navy-200 bg-white text-navy-900 placeholder:text-navy-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:border-primary-500 disabled:cursor-not-allowed disabled:bg-navy-50 disabled:text-navy-400',
              leftIcon && 'pl-9',
              rightElement && 'pr-10',
              error && 'border-rose-500 focus-visible:ring-rose-500 focus-visible:border-rose-500',
              className
            )}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center">
              {rightElement}
            </div>
          )}
        </div>
        {error && (
          <p
            id={errorId}
            className={cn('text-xs font-medium', isDark ? 'text-rose-400' : 'text-rose-600')}
            role="alert"
          >
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className={cn('text-xs', isDark ? 'text-[#94A3B8]' : 'text-navy-500')}>
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

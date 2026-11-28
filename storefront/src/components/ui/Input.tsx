import React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wider text-brand-text-secondary">
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            'flex h-10 w-full rounded border border-brand-border bg-white px-3.5 py-2 text-sm text-brand-text-primary shadow-xs placeholder:text-brand-text-muted transition-colors focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary disabled:cursor-not-allowed disabled:bg-brand-surface-muted disabled:opacity-60',
            error && 'border-state-error focus:border-state-error focus:ring-state-error',
            className
          )}
          {...props}
        />
        {helperText && !error && (
          <p className="text-xs text-brand-text-muted">{helperText}</p>
        )}
        {error && <p className="text-xs font-medium text-state-error">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

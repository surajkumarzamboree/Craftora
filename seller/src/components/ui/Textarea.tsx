import React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, id, rows = 3, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wider text-brand-text-secondary">
            {label}
          </label>
        )}
        <textarea
          id={inputId}
          ref={ref}
          rows={rows}
          className={cn(
            'flex w-full rounded border border-brand-border bg-white p-3 text-sm text-brand-text-primary shadow-sm placeholder:text-brand-text-muted transition-colors focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary disabled:cursor-not-allowed disabled:bg-brand-warm-ivory disabled:opacity-60',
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

Textarea.displayName = 'Textarea';

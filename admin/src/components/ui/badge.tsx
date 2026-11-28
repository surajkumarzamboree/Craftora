import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors select-none',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-brand-primary text-white',
        secondary: 'border-transparent bg-brand-primary-soft text-brand-primary',
        outline: 'border-brand-neutral-border text-brand-text-primary',
        success: 'border-state-success/20 bg-state-success-soft text-state-success',
        warning: 'border-state-warning/20 bg-state-warning-soft text-state-warning',
        error: 'border-state-error/20 bg-state-error-soft text-state-error',
        info: 'border-state-info/20 bg-state-info-soft text-state-info',
        neutral: 'border-brand-neutral-border bg-brand-surface-muted text-brand-text-secondary',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

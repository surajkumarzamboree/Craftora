import React from 'react';
import { LucideIcon, PackageOpen } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-12 px-4 text-center', className)}>
      <div className="p-3 bg-brand-surface-muted rounded-full text-brand-text-secondary mb-3">
        <Icon className="h-8 w-8 text-brand-accent" />
      </div>
      <h3 className="text-base font-semibold text-brand-text-primary">{title}</h3>
      <p className="mt-1 text-xs text-brand-text-secondary max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary" size="sm" className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

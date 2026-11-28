import React from 'react';
import { Button } from '@/components/ui/button';
import { PackageOpen } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  title = 'No records found',
  description = 'There are no items matching your criteria at this time.',
  actionLabel,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center rounded-lg border border-dashed border-brand-neutral-border bg-white my-4">
      <div className="p-3 rounded-full bg-brand-surface-muted text-brand-text-secondary mb-3">
        {icon || <PackageOpen className="h-6 w-6" />}
      </div>
      <h3 className="text-base font-medium text-brand-text-primary">{title}</h3>
      <p className="text-sm text-brand-text-secondary max-w-sm mt-1">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

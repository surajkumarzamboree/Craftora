import React from 'react';
import { cn } from '@/lib/utils';

export interface StatusBadgeProps {
  status: string | null | undefined;
  className?: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, className, size = 'sm' }: StatusBadgeProps) {
  if (!status) return null;

  const normalized = status.toUpperCase();

  const statusStyles: Record<string, string> = {
    // Verification & Moderation Statuses
    APPROVED: 'bg-state-success-soft text-state-success border-state-success/20',
    ACTIVE: 'bg-state-success-soft text-state-success border-state-success/20',
    DELIVERED: 'bg-state-success-soft text-state-success border-state-success/20',
    PAID: 'bg-state-success-soft text-state-success border-state-success/20',
    
    PENDING: 'bg-state-warning-soft text-state-warning border-state-warning/20',
    'UNDER REVIEW': 'bg-state-warning-soft text-state-warning border-state-warning/20',
    
    PROCESSING: 'bg-state-info-soft text-state-info border-state-info/20',
    SHIPPED: 'bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]',
    
    DRAFT: 'bg-brand-surface-muted text-brand-text-secondary border-brand-border',
    INACTIVE: 'bg-brand-surface-muted text-brand-text-secondary border-brand-border',
    
    REJECTED: 'bg-state-error-soft text-state-error border-state-error/20',
    CANCELLED: 'bg-state-error-soft text-state-error border-state-error/20',
    SUSPENDED: 'bg-state-error-soft text-state-error border-state-error/20',
    FAILED: 'bg-state-error-soft text-state-error border-state-error/20',
  };

  const style = statusStyles[normalized] || 'bg-brand-surface-muted text-brand-text-secondary border-brand-border';
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded border uppercase tracking-wider',
        sizeClass,
        style,
        className
      )}
    >
      {normalized.replace(/_/g, ' ')}
    </span>
  );
}

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  variant?: 'default' | 'accent' | 'warning' | 'info';
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
  className,
}: MetricCardProps) {
  const iconColor =
    variant === 'accent'
      ? 'text-brand-accent bg-brand-accent/10'
      : variant === 'warning'
      ? 'text-state-warning bg-state-warning-soft'
      : variant === 'info'
      ? 'text-state-info bg-state-info-soft'
      : 'text-brand-primary bg-brand-primary-soft';

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-brand-text-secondary uppercase tracking-wider">
            {title}
          </p>
          {Icon && (
            <div className={cn('p-2 rounded-md', iconColor)}>
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <h2 className="text-2xl font-semibold text-brand-text-primary tabular-nums">
            {value}
          </h2>
        </div>
        {subtitle && (
          <p className="mt-1 text-xs text-brand-text-secondary">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}

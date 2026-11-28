import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from './Card';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number | string;
    isPositive: boolean;
  };
  accentColor?: 'forest' | 'terracotta' | 'amber' | 'blue';
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor = 'forest',
  className,
}: MetricCardProps) {
  const accentBorders = {
    forest: 'border-l-4 border-l-brand-primary',
    terracotta: 'border-l-4 border-l-brand-accent',
    amber: 'border-l-4 border-l-state-warning',
    blue: 'border-l-4 border-l-state-info',
  };

  const iconColors = {
    forest: 'text-brand-primary bg-brand-primary-soft',
    terracotta: 'text-brand-accent bg-brand-accent-soft',
    amber: 'text-state-warning bg-state-warning-soft',
    blue: 'text-state-info bg-state-info-soft',
  };

  return (
    <Card className={cn('p-5 transition-shadow hover:shadow-md', accentBorders[accentColor], className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-text-secondary">{title}</p>
          <h4 className="mt-2 text-2xl font-bold tracking-tight text-brand-text-primary">{value}</h4>
          {subtitle && <p className="mt-1 text-xs text-brand-text-muted">{subtitle}</p>}
          {trend && (
            <div className="mt-2 flex items-center text-xs font-medium">
              <span className={trend.isPositive ? 'text-state-success' : 'text-state-error'}>
                {trend.isPositive ? '↑' : '↓'} {trend.value}
              </span>
              <span className="ml-1 text-brand-text-muted">vs last period</span>
            </div>
          )}
        </div>
        <div className={cn('p-2.5 rounded-lg', iconColors[accentColor])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

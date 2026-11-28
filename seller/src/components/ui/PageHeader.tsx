import React from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  className?: string;
}

export function PageHeader({ title, description, action, breadcrumbs, className }: PageHeaderProps) {
  return (
    <div className={cn('mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between', className)}>
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="mb-1 flex items-center text-xs text-brand-text-muted">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.label}>
                {idx > 0 && <span className="mx-1.5">/</span>}
                {crumb.href ? (
                  <a href={crumb.href} className="hover:text-brand-text-primary transition-colors">
                    {crumb.label}
                  </a>
                ) : (
                  <span className="text-brand-text-secondary font-medium">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary font-serif">
          {title}
        </h1>
        {description && <p className="text-sm text-brand-text-secondary mt-0.5">{description}</p>}
      </div>
      {action && <div className="flex items-center gap-3 pt-2 md:pt-0">{action}</div>}
    </div>
  );
}

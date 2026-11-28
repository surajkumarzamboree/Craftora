import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { MetricCard } from '@/components/ui/metric-card';
import { PageHeader } from '@/components/ui/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';

describe('Reusable Design System Components', () => {
  it('renders Button component with label and disabled state when loading', () => {
    render(<Button isLoading>Submit Action</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveTextContent('Submit Action');
  });

  it('renders StatusBadge with appropriate text', () => {
    render(<StatusBadge type="seller" status="PENDING" />);
    expect(screen.getByText('Pending Review')).toBeInTheDocument();
  });

  it('renders MetricCard with title, numerical value and subtitle', () => {
    render(
      <MetricCard
        title="Active Sellers"
        value={18}
        subtitle="Artisans onboarded"
      />
    );
    expect(screen.getByText('Active Sellers')).toBeInTheDocument();
    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('Artisans onboarded')).toBeInTheDocument();
  });

  it('renders PageHeader with title and description', () => {
    render(
      <PageHeader
        title="Marketplace Overview"
        description="Live operational telemetry"
      />
    );
    expect(screen.getByText('Marketplace Overview')).toBeInTheDocument();
    expect(screen.getByText('Live operational telemetry')).toBeInTheDocument();
  });

  it('renders EmptyState with custom title and call to action', () => {
    render(
      <EmptyState
        title="No categories found"
        description="Create your first artisan category"
        actionLabel="Add Category"
        onAction={() => {}}
      />
    );
    expect(screen.getByText('No categories found')).toBeInTheDocument();
    expect(screen.getByText('Add Category')).toBeInTheDocument();
  });

  it('renders ErrorState with alert message and retry button', () => {
    render(
      <ErrorState
        title="Network Error"
        message="Backend API unreachable"
        onRetry={() => {}}
      />
    );
    expect(screen.getByText('Network Error')).toBeInTheDocument();
    expect(screen.getByText('Backend API unreachable')).toBeInTheDocument();
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });
});

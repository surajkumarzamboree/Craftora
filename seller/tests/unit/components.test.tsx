import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MetricCard } from '@/components/ui/MetricCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SearchInput } from '@/components/ui/SearchInput';
import { Input } from '@/components/ui/Input';
import { Package, Store } from 'lucide-react';

describe('Seller Studio UI Design System Components', () => {
  it('renders Button with variants and loading spinner', () => {
    render(<Button isLoading variant="primary">Saving...</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveTextContent('Saving...');
  });

  it('handles Button click events', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Publish Craft</Button>);
    fireEvent.click(screen.getByText('Publish Craft'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders StatusBadge for verification states', () => {
    const { rerender } = render(<StatusBadge status="APPROVED" />);
    expect(screen.getByText('APPROVED')).toBeInTheDocument();

    rerender(<StatusBadge status="PENDING" />);
    expect(screen.getByText('PENDING')).toBeInTheDocument();

    rerender(<StatusBadge status="REJECTED" />);
    expect(screen.getByText('REJECTED')).toBeInTheDocument();
  });

  it('renders MetricCard with title, value, and accent border', () => {
    render(
      <MetricCard
        title="Gross Sales"
        value="₹14,500.00"
        subtitle="30-day earnings"
        icon={Store}
        accentColor="forest"
      />
    );
    expect(screen.getByText('Gross Sales')).toBeInTheDocument();
    expect(screen.getByText('₹14,500.00')).toBeInTheDocument();
    expect(screen.getByText('30-day earnings')).toBeInTheDocument();
  });

  it('renders PageHeader with title and breadcrumbs', () => {
    render(
      <PageHeader
        title="Handmade Catalog"
        description="Catalog management"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Catalog' }]}
      />
    );
    expect(screen.getByText('Handmade Catalog')).toBeInTheDocument();
    expect(screen.getByText('Catalog management')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
  });

  it('renders EmptyState with call to action', () => {
    const handleAction = vi.fn();
    render(
      <EmptyState
        title="No Orders Found"
        description="Your products are awaiting buyers."
        actionLabel="Create Listing"
        onAction={handleAction}
      />
    );
    expect(screen.getByText('No Orders Found')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Create Listing'));
    expect(handleAction).toHaveBeenCalledTimes(1);
  });

  it('renders ConfirmDialog and responds to confirm/cancel', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    const { rerender } = render(
      <ConfirmDialog
        isOpen={true}
        title="Delete Craft?"
        description="Are you sure you want to delete this listing?"
        confirmLabel="Confirm Delete"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    expect(screen.getByText('Delete Craft?')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Confirm Delete'));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Cancel'));
    expect(onCancel).toHaveBeenCalledTimes(1);

    rerender(
      <ConfirmDialog
        isOpen={false}
        title="Delete Craft?"
        description="Are you sure?"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
    expect(screen.queryByText('Delete Craft?')).not.toBeInTheDocument();
  });

  it('renders Input with label and error message', () => {
    render(
      <Input
        label="Product Title"
        error="Title is required"
        placeholder="e.g. Clay Pot"
      />
    );
    expect(screen.getByText('Product Title')).toBeInTheDocument();
    expect(screen.getByText('Title is required')).toBeInTheDocument();
  });

  it('renders SearchInput and triggers change', () => {
    const handleChange = vi.fn();
    render(<SearchInput value="ceramic" onChange={handleChange} />);
    const input = screen.getByPlaceholderText('Search...');
    expect(input).toHaveValue('ceramic');
    fireEvent.change(input, { target: { value: 'pottery' } });
    expect(handleChange).toHaveBeenCalledWith('pottery');
  });
});

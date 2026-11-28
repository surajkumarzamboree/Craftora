'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sellersApi } from '@/features/sellers/sellersApi';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Pagination } from '@/components/ui/pagination';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { formatDate } from '@/lib/utils';
import { SellerProfile } from '@/types';
import Link from 'next/link';
import { toast } from 'sonner';
import { CheckCircle2, XCircle, Eye, AlertCircle } from 'lucide-react';

const STATUS_TABS = [
  { label: 'All Artisans', value: '' },
  { label: 'Pending Review', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Suspended', value: 'SUSPENDED' },
];

export default function SellersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  // Approve dialog state
  const [approveSeller, setApproveSeller] = useState<SellerProfile | null>(null);

  // Reject dialog state
  const [rejectSeller, setRejectSeller] = useState<SellerProfile | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-sellers', search, status, page],
    queryFn: () => sellersApi.list({ search, status: status || undefined, page, limit: 15 }),
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => sellersApi.approve(id),
    onSuccess: (updated) => {
      toast.success(`Artisan shop "${updated.store_name}" has been approved.`);
      queryClient.invalidateQueries({ queryKey: ['admin-sellers'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setApproveSeller(null);
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to approve seller.');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      sellersApi.reject(id, reason),
    onSuccess: (updated) => {
      toast.success(`Artisan shop "${updated.store_name}" rejected.`);
      queryClient.invalidateQueries({ queryKey: ['admin-sellers'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setRejectSeller(null);
      setRejectReason('');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to reject seller.');
    },
  });

  const sellers = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 15 };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Seller & Artisan Management"
        description="Review artisan credentials, moderate onboarding submissions, and oversee independent merchant operations."
      />

      {/* Filter Tabs & Search Bar */}
      <div className="space-y-3 bg-white p-4 rounded-lg border border-brand-neutral-border">
        {/* Verification Status Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-brand-neutral-border pb-3">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                status === tab.value
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-brand-text-secondary hover:text-brand-text-primary hover:bg-brand-surface-muted'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <SearchInput
            placeholder="Search by store name, artisan name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            onClear={() => {
              setSearch('');
              setPage(1);
            }}
            className="w-full sm:w-80"
          />

          <div className="text-xs text-brand-text-secondary text-right w-full sm:w-auto">
            Total registered artisans:{' '}
            <span className="font-semibold text-brand-text-primary tabular-nums">{meta.total}</span>
          </div>
        </div>
      </div>

      {/* Seller Data Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Store & Artisan</TableHead>
            <TableHead>Verification</TableHead>
            <TableHead>Account</TableHead>
            <TableHead>Products</TableHead>
            <TableHead>Applied On</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={6} className="h-32 text-center text-xs text-brand-text-secondary">
                Loading sellers...
              </TableCell>
            </TableRow>
          ) : sellers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-32 text-center text-xs text-brand-text-secondary">
                No artisan sellers found matching this filter.
              </TableCell>
            </TableRow>
          ) : (
            sellers.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <Link
                      href={`/sellers/${s.id}`}
                      className="font-semibold text-brand-primary hover:underline"
                    >
                      {s.store_name}
                    </Link>
                    <span className="text-xs text-brand-text-secondary">
                      {s.name || s.user?.name || 'Artisan'} &bull; {s.email || s.user?.email}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge type="seller" status={s.verification_status} />
                </TableCell>
                <TableCell>
                  <StatusBadge type="user" status={s.user_status || s.user?.status || 'ACTIVE'} />
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary tabular-nums">
                  {s.products_count ?? '—'}
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary tabular-nums">
                  {formatDate(s.created_at)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {s.verification_status === 'PENDING' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setApproveSeller(s)}
                          title="Approve Artisan"
                          className="h-8 px-2 text-state-success hover:bg-state-success-soft hover:text-state-success gap-1 text-xs"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Approve</span>
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setRejectSeller(s);
                            setRejectReason('Verification documents did not meet requirements.');
                          }}
                          title="Reject Application"
                          className="h-8 px-2 text-state-error hover:bg-state-error-soft hover:text-state-error gap-1 text-xs"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject</span>
                        </Button>
                      </>
                    )}

                    <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                      <Link href={`/sellers/${s.id}`}>Details</Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Pagination
        page={meta.page}
        total={meta.total}
        limit={meta.limit}
        onPageChange={(p) => setPage(p)}
      />

      {/* Approval Confirmation Dialog */}
      {approveSeller && (
        <ConfirmDialog
          isOpen={!!approveSeller}
          onClose={() => setApproveSeller(null)}
          onConfirm={() => approveMutation.mutate(approveSeller.id)}
          title="Approve Artisan Seller"
          description={`Are you sure you want to approve "${approveSeller.store_name}"? Once approved, the seller can publish handmade products to the Craftora marketplace catalog.`}
          confirmLabel="Approve Artisan"
          isLoading={approveMutation.isPending}
        />
      )}

      {/* Rejection Dialog with Required Reason */}
      {rejectSeller && (
        <Dialog open={!!rejectSeller} onOpenChange={() => setRejectSeller(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-state-error">
                <AlertCircle className="h-5 w-5" />
                Reject Seller Application
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-xs">
              <p className="text-brand-text-secondary">
                Please provide an explanatory reason for rejecting{' '}
                <span className="font-semibold text-brand-text-primary">
                  {rejectSeller.store_name}
                </span>
                . The seller will see this feedback in their onboarding panel.
              </p>
              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Rejection Feedback Reason *
                </label>
                <textarea
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full rounded-md border border-brand-neutral-border p-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary"
                  placeholder="e.g. Incomplete GST/PAN details or non-handmade catalog..."
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRejectSeller(null)}
                disabled={rejectMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={!rejectReason.trim() || rejectMutation.isPending}
                isLoading={rejectMutation.isPending}
                onClick={() =>
                  rejectMutation.mutate({
                    id: rejectSeller.id,
                    reason: rejectReason.trim(),
                  })
                }
              >
                Confirm Rejection
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

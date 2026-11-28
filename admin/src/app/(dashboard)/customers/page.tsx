'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customersApi } from '@/features/customers/customersApi';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Pagination } from '@/components/ui/pagination';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { formatDate } from '@/lib/utils';
import { User } from '@/types';
import { toast } from 'sonner';
import { UserCheck, UserX, Eye, ShieldAlert } from 'lucide-react';

export default function CustomersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  // Selected customer for status toggle confirmation
  const [statusDialogCustomer, setStatusDialogCustomer] = useState<{
    user: User;
    nextStatus: 'ACTIVE' | 'SUSPENDED';
  } | null>(null);

  // Selected customer for detail inspection dialog
  const [viewCustomer, setViewCustomer] = useState<User | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search, status, page],
    queryFn: () => customersApi.list({ search, status: status || undefined, page, limit: 15 }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, nextStatus }: { id: number; nextStatus: 'ACTIVE' | 'SUSPENDED' }) =>
      customersApi.updateStatus(id, nextStatus),
    onSuccess: (_, variables) => {
      toast.success(
        `Customer account successfully ${variables.nextStatus === 'ACTIVE' ? 'activated' : 'suspended'}.`
      );
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setStatusDialogCustomer(null);
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to update customer status.');
    },
  });

  const handleConfirmStatus = () => {
    if (!statusDialogCustomer) return;
    updateStatusMutation.mutate({
      id: statusDialogCustomer.user.id,
      nextStatus: statusDialogCustomer.nextStatus,
    });
  };

  const customers = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 15 };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Management"
        description="Oversee registered shoppers, monitor account states, and manage platform permissions."
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white rounded-lg border border-brand-neutral-border">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <SearchInput
            placeholder="Search by customer name, email or phone..."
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

          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-44 text-xs h-9"
          >
            <option value="">All Account Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="INACTIVE">Inactive</option>
          </Select>
        </div>

        <div className="text-xs text-brand-text-secondary w-full sm:w-auto text-right">
          Total customers:{' '}
          <span className="font-semibold text-brand-text-primary tabular-nums">{meta.total}</span>
        </div>
      </div>

      {/* Customer Data Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Account Status</TableHead>
            <TableHead>Joined Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center text-xs text-brand-text-secondary">
                Loading customer accounts...
              </TableCell>
            </TableRow>
          ) : customers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center text-xs text-brand-text-secondary">
                No customer accounts found matching your filters.
              </TableCell>
            </TableRow>
          ) : (
            customers.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-semibold text-brand-text-primary">{c.name}</span>
                    <span className="text-xs text-brand-text-secondary">{c.email}</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary">
                  {c.phone || '—'}
                </TableCell>
                <TableCell>
                  <StatusBadge type="user" status={c.status} />
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary tabular-nums">
                  {formatDate(c.created_at)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewCustomer(c)}
                      title="Inspect Profile"
                      className="h-8 w-8 p-0"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>

                    {c.status === 'ACTIVE' ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setStatusDialogCustomer({ user: c, nextStatus: 'SUSPENDED' })
                        }
                        title="Suspend Account"
                        className="h-8 w-8 p-0 text-state-error hover:bg-state-error-soft hover:text-state-error"
                      >
                        <UserX className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setStatusDialogCustomer({ user: c, nextStatus: 'ACTIVE' })
                        }
                        title="Reactivate Account"
                        className="h-8 w-8 p-0 text-state-success hover:bg-state-success-soft hover:text-state-success"
                      >
                        <UserCheck className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Pagination */}
      <Pagination
        page={meta.page}
        total={meta.total}
        limit={meta.limit}
        onPageChange={(p) => setPage(p)}
      />

      {/* Status Confirmation Dialog */}
      {statusDialogCustomer && (
        <ConfirmDialog
          isOpen={!!statusDialogCustomer}
          onClose={() => setStatusDialogCustomer(null)}
          onConfirm={handleConfirmStatus}
          title={
            statusDialogCustomer.nextStatus === 'SUSPENDED'
              ? 'Suspend Customer Account'
              : 'Reactivate Customer Account'
          }
          description={
            statusDialogCustomer.nextStatus === 'SUSPENDED'
              ? `Are you sure you want to suspend ${statusDialogCustomer.user.name}'s account? They will be immediately blocked from signing in or placing new orders.`
              : `Are you sure you want to restore active access for ${statusDialogCustomer.user.name}?`
          }
          confirmLabel={
            statusDialogCustomer.nextStatus === 'SUSPENDED' ? 'Suspend Account' : 'Reactivate'
          }
          isDestructive={statusDialogCustomer.nextStatus === 'SUSPENDED'}
          isLoading={updateStatusMutation.isPending}
        />
      )}

      {/* View Detail Modal */}
      {viewCustomer && (
        <Dialog open={!!viewCustomer} onOpenChange={() => setViewCustomer(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Customer Profile Overview</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-xs">
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Customer ID</span>
                <span className="font-semibold text-brand-text-primary tabular-nums">#{viewCustomer.id}</span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Full Name</span>
                <span className="font-medium text-brand-text-primary">{viewCustomer.name}</span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Email</span>
                <span className="font-medium text-brand-text-primary">{viewCustomer.email}</span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Phone</span>
                <span className="font-medium text-brand-text-primary">{viewCustomer.phone || 'None provided'}</span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Account Status</span>
                <StatusBadge type="user" status={viewCustomer.status} />
              </div>
              <div className="flex justify-between pb-1">
                <span className="text-brand-text-secondary">Registration Date</span>
                <span className="font-medium text-brand-text-primary tabular-nums">{formatDate(viewCustomer.created_at, true)}</span>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setViewCustomer(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

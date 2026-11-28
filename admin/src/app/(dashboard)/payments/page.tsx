'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentsApi } from '@/features/payments/paymentsApi';
import { PageHeader } from '@/components/ui/page-header';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatCurrency, formatDate } from '@/lib/utils';
import { PaymentRecord } from '@/types';
import Link from 'next/link';
import { toast } from 'sonner';
import { CheckCircle2, RotateCcw, Eye, CreditCard } from 'lucide-react';

export default function PaymentsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('');
  const [method, setMethod] = useState('');
  const [page, setPage] = useState(1);

  // Detail view state
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);

  // Confirm COD state
  const [codPayment, setCodPayment] = useState<PaymentRecord | null>(null);

  // Status update dialog
  const [statusUpdatePayment, setStatusUpdatePayment] = useState<PaymentRecord | null>(null);
  const [newStatus, setNewStatus] = useState<'PAID' | 'REFUNDED' | 'FAILED'>('PAID');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-payments', status, method, page],
    queryFn: () => paymentsApi.list({ status: status || undefined, payment_method: method || undefined, page, limit: 15 }),
  });

  const confirmCodMutation = useMutation({
    mutationFn: (id: number) => paymentsApi.confirmCod(id),
    onSuccess: (updated) => {
      toast.success(`Cash on Delivery payment of ${formatCurrency(updated.amount)} confirmed as collected.`);
      queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setCodPayment(null);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to confirm COD collection.'),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'PAID' | 'REFUNDED' | 'FAILED' }) =>
      paymentsApi.updateStatus(id, status),
    onSuccess: (updated) => {
      toast.success(`Payment status updated to ${updated.status}.`);
      queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setStatusUpdatePayment(null);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update payment status.'),
  });

  const payments = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 15 };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment & Financial Management"
        description="Monitor simulated gateway transactions, Cash on Delivery collections, and customer refund adjustments."
      />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white rounded-lg border border-brand-neutral-border">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-44 text-xs h-9"
          >
            <option value="">All Payment States</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="REFUNDED">Refunded</option>
            <option value="FAILED">Failed</option>
          </Select>

          <Select
            value={method}
            onChange={(e) => {
              setMethod(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-48 text-xs h-9"
          >
            <option value="">All Payment Methods</option>
            <option value="SIMULATED_GATEWAY">Simulated Gateway</option>
            <option value="COD">Cash on Delivery</option>
          </Select>
        </div>

        <div className="text-xs text-brand-text-secondary text-right w-full sm:w-auto">
          Recorded transactions: <span className="font-semibold text-brand-text-primary tabular-nums">{meta.total}</span>
        </div>
      </div>

      {/* Payments Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Payment Ref / ID</TableHead>
            <TableHead>Order #</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-xs text-brand-text-secondary">
                Loading payments...
              </TableCell>
            </TableRow>
          ) : payments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-xs text-brand-text-secondary">
                No payment transaction records found.
              </TableCell>
            </TableRow>
          ) : (
            payments.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-semibold text-brand-text-primary font-mono text-xs">
                      {p.transaction_ref || `TXN-${p.id}`}
                    </span>
                    <span className="text-[11px] text-brand-text-secondary">
                      Payment ID #{p.id}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Link
                    href={`/orders/${p.order_id}`}
                    className="font-medium text-brand-primary hover:underline tabular-nums text-xs"
                  >
                    {p.order_number || `Order #${p.order_id}`}
                  </Link>
                </TableCell>
                <TableCell>
                  <span className="text-xs uppercase font-medium text-brand-text-primary">
                    {p.payment_method === 'COD' ? 'Cash on Delivery' : 'Simulated Gateway'}
                  </span>
                </TableCell>
                <TableCell className="text-xs font-semibold tabular-nums text-brand-text-primary">
                  {formatCurrency(p.amount)}
                </TableCell>
                <TableCell>
                  <StatusBadge type="payment" status={p.status} />
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary tabular-nums">
                  {formatDate(p.created_at, true)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {p.payment_method === 'COD' && p.status === 'PENDING' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCodPayment(p)}
                        className="h-8 text-xs text-state-success hover:bg-state-success-soft hover:text-state-success gap-1"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm COD
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedPayment(p)}
                      title="Inspect Details"
                      className="h-8 w-8 p-0"
                    >
                      <Eye className="h-4 w-4 text-brand-text-secondary" />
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

      {/* Confirm COD Dialog */}
      {codPayment && (
        <ConfirmDialog
          isOpen={!!codPayment}
          onClose={() => setCodPayment(null)}
          onConfirm={() => confirmCodMutation.mutate(codPayment.id)}
          title="Confirm Cash on Delivery Collection"
          description={`Confirm receipt of ${formatCurrency(codPayment.amount)} for Order #${codPayment.order_id}. This will transition the payment status to PAID.`}
          confirmLabel="Confirm Collection"
          isLoading={confirmCodMutation.isPending}
        />
      )}

      {/* Detail Inspection Modal */}
      {selectedPayment && (
        <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-brand-primary" />
                Payment Record Details
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-xs">
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Transaction Reference</span>
                <span className="font-semibold text-brand-text-primary font-mono">
                  {selectedPayment.transaction_ref || 'None'}
                </span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Related Order</span>
                <Link
                  href={`/orders/${selectedPayment.order_id}`}
                  className="font-medium text-brand-primary hover:underline"
                >
                  Order #{selectedPayment.order_id}
                </Link>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Method</span>
                <span className="font-medium text-brand-text-primary uppercase">
                  {selectedPayment.payment_method}
                </span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Original Amount</span>
                <span className="font-semibold text-brand-text-primary tabular-nums">
                  {formatCurrency(selectedPayment.amount)}
                </span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Status</span>
                <StatusBadge type="payment" status={selectedPayment.status} />
              </div>
              <div className="flex justify-between pb-1">
                <span className="text-brand-text-secondary">Recorded Date</span>
                <span className="font-medium text-brand-text-primary tabular-nums">
                  {formatDate(selectedPayment.created_at, true)}
                </span>
              </div>

              {selectedPayment.adjustments && selectedPayment.adjustments.length > 0 && (
                <div className="mt-3 p-3 rounded-lg bg-brand-surface-muted">
                  <span className="font-semibold text-brand-text-primary block mb-1">
                    Refund Adjustments History:
                  </span>
                  <div className="space-y-1">
                    {selectedPayment.adjustments.map((adj, i) => (
                      <div key={i} className="flex justify-between text-[11px]">
                        <span>{adj.adjustment_type} ({adj.reason || 'Order item refund'})</span>
                        <span className="font-semibold text-state-error tabular-nums">
                          -{formatCurrency(adj.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setSelectedPayment(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '@/features/orders/ordersApi';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select } from '@/components/ui/select';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatDate, formatCurrency } from '@/lib/utils';
import { OrderItem } from '@/types';
import {
  ArrowLeft,
  Truck,
  CreditCard,
  User,
  MapPin,
  Clock,
  AlertTriangle,
  RotateCcw,
  CheckCircle,
} from 'lucide-react';
import { toast } from 'sonner';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const orderId = Number(params.id);

  // Item status update state
  const [updatingItem, setUpdatingItem] = useState<OrderItem | null>(null);
  const [newItemStatus, setNewItemStatus] = useState<string>('PROCESSING');
  const [itemRemarks, setItemRemarks] = useState('');

  // Order cancellation state
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Administrative cancellation upon customer request.');

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['admin-order-detail', orderId],
    queryFn: () => ordersApi.getById(orderId),
    enabled: !isNaN(orderId),
  });

  const { data: history } = useQuery({
    queryKey: ['admin-order-history', orderId],
    queryFn: () => ordersApi.getHistory(orderId),
    enabled: !isNaN(orderId),
  });

  const updateItemStatusMutation = useMutation({
    mutationFn: ({ itemId, status, remarks }: { itemId: number; status: string; remarks?: string }) =>
      ordersApi.updateItemStatus(orderId, itemId, status, remarks),
    onSuccess: (updated) => {
      toast.success('Order item fulfillment status updated.');
      queryClient.invalidateQueries({ queryKey: ['admin-order-detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['admin-order-history', orderId] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setUpdatingItem(null);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update item fulfillment status.'),
  });

  const cancelOrderMutation = useMutation({
    mutationFn: (reason: string) => ordersApi.cancelOrder(orderId, reason),
    onSuccess: () => {
      toast.success('Order cancelled. Inventory has been restored and payment adjustment simulated.');
      queryClient.invalidateQueries({ queryKey: ['admin-order-detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['admin-order-history', orderId] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setCancelDialogOpen(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to cancel order.'),
  });

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-brand-text-secondary">
        Loading order details...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="p-8 text-center text-xs text-state-error">
        Order not found.
      </div>
    );
  }

  const isCancelled = order.status === 'CANCELLED';
  const isDelivered = order.status === 'DELIVERED';
  const canCancel = !isCancelled && !isDelivered;

  // Group items by Seller/Artisan
  const items = order.items || [];
  const groupedBySeller: Record<string, OrderItem[]> = {};
  items.forEach((item) => {
    const sellerKey = item.seller_store_name || item.seller_name || `Seller #${item.seller_id}`;
    if (!groupedBySeller[sellerKey]) {
      groupedBySeller[sellerKey] = [];
    }
    groupedBySeller[sellerKey].push(item);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-brand-neutral-border">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/orders')}
            className="h-8 px-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-brand-text-primary tabular-nums">
                Order {order.order_number}
              </h1>
              <StatusBadge type="order" status={order.status} />
              <StatusBadge type="payment" status={order.payment_status} />
            </div>
            <p className="text-xs text-brand-text-secondary mt-0.5">
              Placed on {formatDate(order.created_at, true)} &bull; Total Items: {items.length}
            </p>
          </div>
        </div>

        {canCancel && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setCancelDialogOpen(true)}
            className="h-8 text-xs gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Cancel Entire Order
          </Button>
        )}
      </div>

      {/* Top Metadata Cards: Customer, Address, Payment */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Customer Information */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center gap-2">
            <User className="h-4 w-4 text-brand-primary" />
            <CardTitle>Customer Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-brand-neutral-border pb-1.5">
              <span className="text-brand-text-secondary">Name</span>
              <span className="font-semibold text-brand-text-primary">{order.customer_name || 'Customer'}</span>
            </div>
            <div className="flex justify-between border-b border-brand-neutral-border pb-1.5">
              <span className="text-brand-text-secondary">Email</span>
              <span className="font-medium text-brand-text-primary">{order.customer_email || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-text-secondary">Phone</span>
              <span className="font-medium text-brand-text-primary">{order.customer_phone || '—'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Shipping Address */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-primary" />
            <CardTitle>Delivery Address</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-brand-text-primary space-y-1">
            {order.shipping_address ? (
              <>
                <p className="font-semibold">{order.shipping_address.full_name}</p>
                <p className="text-brand-text-secondary">{order.shipping_address.address_line1}</p>
                {order.shipping_address.address_line2 && (
                  <p className="text-brand-text-secondary">{order.shipping_address.address_line2}</p>
                )}
                <p className="text-brand-text-secondary">
                  {order.shipping_address.city}, {order.shipping_address.state} —{' '}
                  <span className="font-mono">{order.shipping_address.postal_code}</span>
                </p>
                <p className="text-[11px] text-brand-text-secondary mt-1">
                  Recipient Contact: {order.shipping_address.phone}
                </p>
              </>
            ) : (
              <p className="text-brand-text-secondary">Standard customer delivery address recorded.</p>
            )}
          </CardContent>
        </Card>

        {/* Payment Summary */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center gap-2">
            <CreditCard className="h-4 w-4 text-brand-primary" />
            <CardTitle>Payment & Financials</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-brand-neutral-border pb-1.5">
              <span className="text-brand-text-secondary">Method</span>
              <span className="font-semibold text-brand-text-primary uppercase">
                {order.payment_method === 'COD' ? 'Cash on Delivery (COD)' : 'Simulated Gateway'}
              </span>
            </div>
            <div className="flex justify-between border-b border-brand-neutral-border pb-1.5">
              <span className="text-brand-text-secondary">Payment State</span>
              <StatusBadge type="payment" status={order.payment_status} />
            </div>
            <div className="flex justify-between border-b border-brand-neutral-border pb-1.5">
              <span className="text-brand-text-secondary">Shipping Fee</span>
              <span className="font-medium text-brand-text-primary tabular-nums">
                {formatCurrency(order.shipping_fee || '0')}
              </span>
            </div>
            <div className="flex justify-between pt-0.5">
              <span className="text-brand-text-primary font-semibold">Total Amount</span>
              <span className="text-base font-semibold text-brand-primary tabular-nums">
                {formatCurrency(order.total_amount)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Multi-Seller Order Items Breakdown */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-brand-text-primary flex items-center gap-2">
          <Truck className="h-4 w-4 text-brand-primary" />
          <span>Multi-Seller Fulfillment Items</span>
        </h2>

        {Object.entries(groupedBySeller).map(([sellerName, sellerItems]) => (
          <Card key={sellerName}>
            <CardHeader className="bg-brand-surface-muted/50 py-3 border-b border-brand-neutral-border">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-text-primary">
                  Artisan Store: <span className="text-brand-primary">{sellerName}</span>
                </span>
                <span className="text-[11px] text-brand-text-secondary">
                  {sellerItems.length} {sellerItems.length === 1 ? 'item' : 'items'}
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Unit Price</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Subtotal</TableHead>
                    <TableHead>Fulfillment State</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sellerItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-brand-text-primary">
                            {item.product_name}
                          </span>
                          <span className="text-xs text-brand-text-secondary font-mono">
                            SKU: {item.sku}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs tabular-nums font-medium text-brand-text-primary">
                        {formatCurrency(item.unit_price)}
                      </TableCell>
                      <TableCell className="text-xs tabular-nums text-brand-text-primary">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="text-xs font-semibold tabular-nums text-brand-text-primary">
                        {formatCurrency(item.subtotal)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge type="order" status={item.fulfillment_status} />
                      </TableCell>
                      <TableCell className="text-right">
                        {!isCancelled && item.fulfillment_status !== 'DELIVERED' && item.fulfillment_status !== 'CANCELLED' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setUpdatingItem(item);
                              setNewItemStatus(
                                item.fulfillment_status === 'PENDING'
                                  ? 'PROCESSING'
                                  : item.fulfillment_status === 'PROCESSING'
                                  ? 'SHIPPED'
                                  : 'DELIVERED'
                              );
                              setItemRemarks('');
                            }}
                            className="h-7 text-xs"
                          >
                            Update State
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Audit History Timeline */}
      {history && history.length > 0 && (
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center gap-2">
            <Clock className="h-4 w-4 text-brand-primary" />
            <CardTitle>Order Lifecycle Audit Timeline</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-brand-neutral-border text-xs">
              {history.map((h) => (
                <div key={h.id} className="p-3.5 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-brand-text-primary">
                        {h.from_status} &rarr; {h.to_status}
                      </span>
                    </div>
                    {h.notes && (
                      <p className="text-brand-text-secondary mt-0.5">{h.notes}</p>
                    )}
                  </div>
                  <div className="text-right text-[11px] text-brand-text-secondary tabular-nums">
                    {formatDate(h.created_at, true)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Item Status Update Dialog */}
      {updatingItem && (
        <Dialog open={!!updatingItem} onOpenChange={() => setUpdatingItem(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Update Fulfillment Status</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2 text-xs">
              <div>
                <span className="text-brand-text-secondary block">Selected Item:</span>
                <span className="font-semibold text-brand-text-primary">
                  {updatingItem.product_name}
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Next Fulfillment State *
                </label>
                <Select
                  value={newItemStatus}
                  onChange={(e) => setNewItemStatus(e.target.value)}
                  className="text-xs"
                >
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED (Restores Stock)</option>
                </Select>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Administrative Remarks (Optional)
                </label>
                <textarea
                  rows={2}
                  value={itemRemarks}
                  onChange={(e) => setItemRemarks(e.target.value)}
                  placeholder="e.g. Courier tracking assigned or handoff confirmed..."
                  className="w-full rounded-md border border-brand-neutral-border p-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setUpdatingItem(null)}
                disabled={updateItemStatusMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() =>
                  updateItemStatusMutation.mutate({
                    itemId: updatingItem.id,
                    status: newItemStatus,
                    remarks: itemRemarks.trim() || undefined,
                  })
                }
                isLoading={updateItemStatusMutation.isPending}
              >
                Save Status Transition
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Cancel Order Dialog */}
      {cancelDialogOpen && (
        <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-state-error">
                <AlertTriangle className="h-5 w-5" />
                Cancel Entire Order
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-xs">
              <p className="text-brand-text-secondary">
                Cancelling this order will transition its status to <span className="font-semibold text-state-error">CANCELLED</span>, automatically restore product inventory stocks across all artisans, and record a payment refund adjustment.
              </p>
              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Cancellation Reason *
                </label>
                <textarea
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full rounded-md border border-brand-neutral-border p-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCancelDialogOpen(false)}
                disabled={cancelOrderMutation.isPending}
              >
                Abort
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={!cancelReason.trim() || cancelOrderMutation.isPending}
                isLoading={cancelOrderMutation.isPending}
                onClick={() => cancelOrderMutation.mutate(cancelReason.trim())}
              >
                Confirm Order Cancellation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

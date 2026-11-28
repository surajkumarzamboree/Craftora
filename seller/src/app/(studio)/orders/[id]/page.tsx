'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { SellerOrder, OrderItem, FulfillmentStatus } from '@/types/order';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  CreditCard,
  History,
  AlertCircle,
} from 'lucide-react';

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.id as string;
  const queryClient = useQueryClient();

  const [selectedItemForStatus, setSelectedItemForStatus] = useState<OrderItem | null>(null);
  const [newStatus, setNewStatus] = useState<FulfillmentStatus>('PROCESSING');

  // Fetch Order
  const { data: order, isLoading: loadingOrder } = useQuery<SellerOrder>({
    queryKey: ['seller-order-detail', orderId],
    queryFn: async () => {
      const res = await apiClient.get(`/seller/orders/${orderId}`);
      return res.data?.data;
    },
  });

  // Fetch Order Timeline History
  const { data: history } = useQuery<any[]>({
    queryKey: ['seller-order-history', orderId],
    queryFn: async () => {
      const res = await apiClient.get(`/seller/orders/${orderId}/history`);
      return res.data?.data || [];
    },
  });

  // Update Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ itemId, status }: { itemId: number; status: FulfillmentStatus }) => {
      const res = await apiClient.patch(`/seller/orders/${orderId}/items/${itemId}/status`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Line-item fulfillment status updated!');
      setSelectedItemForStatus(null);
      queryClient.invalidateQueries({ queryKey: ['seller-order-detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['seller-order-history', orderId] });
      queryClient.invalidateQueries({ queryKey: ['seller-orders'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Failed to update item status');
    },
  });

  if (loadingOrder) {
    return <div className="py-24 text-center text-xs text-brand-text-muted">Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className="py-24 text-center">
        <p className="text-sm font-semibold text-brand-text-primary">Order not found</p>
        <Link href="/orders" className="text-xs text-brand-primary underline mt-2 block">
          Back to Orders
        </Link>
      </div>
    );
  }

  const items = order.items || [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title={`Order #${order.order_number}`}
        description={`Placed on ${formatDateTime(order.created_at)}`}
        breadcrumbs={[
          { label: 'Orders', href: '/orders' },
          { label: order.order_number },
        ]}
        action={
          <Link href="/orders">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to Orders
            </Button>
          </Link>
        }
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Shipping Address */}
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-text-secondary mb-2">
            <MapPin className="h-4 w-4 text-brand-accent" /> Shipping Destination
          </div>
          <p className="text-sm font-semibold text-brand-text-primary">{order.customer_name || 'Customer'}</p>
          <div className="text-xs text-brand-text-secondary mt-1 space-y-0.5">
            <p>{order.shipping_address_line1}</p>
            {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
            <p>
              {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
            </p>
            {order.shipping_country && <p>{order.shipping_country}</p>}
          </div>
        </Card>

        {/* Payment Summary */}
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-text-secondary mb-2">
            <CreditCard className="h-4 w-4 text-brand-primary" /> Payment Information
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-brand-text-muted">Payment Method:</span>
              <span className="font-semibold text-brand-text-primary">{order.payment_method || 'Online'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-brand-text-muted">Payment Status:</span>
              <StatusBadge status={order.payment_status} size="sm" />
            </div>
            <div className="flex justify-between pt-2 border-t border-brand-border">
              <span className="font-semibold text-brand-text-primary">Artisan Subtotal:</span>
              <span className="font-bold text-brand-primary tabular-nums text-sm">
                {formatCurrency(order.seller_subtotal || order.total_amount)}
              </span>
            </div>
          </div>
        </Card>

        {/* Fulfillment Status Banner */}
        <Card className="p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-text-secondary mb-2">
              <Truck className="h-4 w-4 text-brand-primary" /> Fulfillment State
            </div>
            <div className="mt-1">
              <StatusBadge status={order.fulfillment_status || 'PENDING'} size="md" />
            </div>
            <p className="text-xs text-brand-text-muted mt-2">
              Update line-item fulfillment status below as you prepare and dispatch items.
            </p>
          </div>
        </Card>
      </div>

      {/* Order Line Items */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-brand-border bg-brand-surface-muted/30">
          <h3 className="text-sm font-semibold text-brand-text-primary">Your Handcrafted Items in Order</h3>
          <p className="text-xs text-brand-text-secondary">
            Only items sold by your workshop are shown here. Fulfill each line item independently.
          </p>
        </div>

        <div className="divide-y divide-brand-border">
          {items.map((item) => (
            <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 rounded border border-brand-border bg-brand-surface-muted flex items-center justify-center shrink-0">
                  <Package className="h-6 w-6 text-brand-accent" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-brand-text-primary">
                    {item.product_name_snapshot}
                  </h4>
                  <p className="text-xs text-brand-text-secondary mt-0.5">
                    SKU: <span className="font-mono">{item.sku_snapshot}</span> • Qty: {item.quantity}
                  </p>
                  <p className="text-xs font-semibold text-brand-primary tabular-nums mt-1">
                    {formatCurrency(item.unit_price)} each = {formatCurrency(item.subtotal)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <StatusBadge status={item.fulfillment_status} size="md" />
                
                <div className="flex items-center gap-1">
                  {item.fulfillment_status === 'PENDING' && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-8"
                      onClick={() =>
                        updateStatusMutation.mutate({
                          itemId: item.id,
                          status: 'PROCESSING',
                        })
                      }
                      isLoading={updateStatusMutation.isPending}
                    >
                      Start Packaging
                    </Button>
                  )}

                  {item.fulfillment_status === 'PROCESSING' && (
                    <Button
                      size="sm"
                      variant="primary"
                      className="text-xs h-8"
                      onClick={() =>
                        updateStatusMutation.mutate({
                          itemId: item.id,
                          status: 'SHIPPED',
                        })
                      }
                      isLoading={updateStatusMutation.isPending}
                    >
                      <Truck className="h-3.5 w-3.5 mr-1" /> Mark Shipped
                    </Button>
                  )}

                  {item.fulfillment_status === 'SHIPPED' && (
                    <Button
                      size="sm"
                      variant="primary"
                      className="text-xs h-8 bg-state-success hover:bg-state-success/90"
                      onClick={() =>
                        updateStatusMutation.mutate({
                          itemId: item.id,
                          status: 'DELIVERED',
                        })
                      }
                      isLoading={updateStatusMutation.isPending}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Mark Delivered
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Fulfillment Audit Timeline */}
      {history && history.length > 0 && (
        <Card className="p-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-brand-text-secondary" />
              <CardTitle>Order Lifecycle History</CardTitle>
            </div>
          </CardHeader>
          <div className="relative border-l-2 border-brand-border ml-3 mt-3 space-y-4 pb-2">
            {history.map((event, idx) => (
              <div key={idx} className="relative pl-6">
                <div className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-brand-primary" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs">
                  <span className="font-semibold text-brand-text-primary">
                    {event.status_to ? `Status changed to ${event.status_to}` : event.comment || 'Event recorded'}
                  </span>
                  <span className="text-brand-text-muted">{formatDateTime(event.created_at)}</span>
                </div>
                {event.comment && (
                  <p className="text-xs text-brand-text-secondary mt-0.5">{event.comment}</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

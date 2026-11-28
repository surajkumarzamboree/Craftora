'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/authContext';
import { formatINR, formatDate, resolveMediaUrl } from '@/lib/utils';
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  AlertCircle,
  XCircle,
  Loader2,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';

export default function CustomerOrderDetailPage() {
  const params = useParams();
  const orderId = params?.id as string;
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  // Fetch full order
  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['customer-order-detail', orderId],
    queryFn: async () => {
      const res = await api.get(`/customer/orders/${orderId}`);
      return res.data.data;
    },
    enabled: isAuthenticated && Boolean(orderId),
  });

  // Fetch order timeline / history
  const { data: history = [] } = useQuery({
    queryKey: ['customer-order-history', orderId],
    queryFn: async () => {
      const res = await api.get(`/customer/orders/${orderId}/history`);
      return res.data.data || [];
    },
    enabled: isAuthenticated && Boolean(orderId),
  });

  // Order cancellation mutation
  const cancelMutation = useMutation({
    mutationFn: async (reason: string) => {
      return api.post(`/customer/orders/${orderId}/cancel`, {
        reason: reason.trim() || 'Customer requested cancellation',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-order-detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['customer-order-history', orderId] });
      toast.success('Order cancelled successfully');
      setIsCancelModalOpen(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Unable to cancel order');
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-2">Order Not Found</h2>
        <p className="text-warm-stone text-sm mb-6">Unable to locate this order record.</p>
        <Link href="/account/orders" className="px-5 py-2.5 bg-terracotta text-white rounded-lg text-xs font-semibold">
          Return to Orders
        </Link>
      </div>
    );
  }

  const canCancel = order.status === 'PENDING' || order.status === 'PROCESSING' || order.status === 'PLACED';

  return (
    <div className="bg-canvas min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/account/orders" className="inline-flex items-center gap-1.5 text-xs text-warm-stone hover:text-deep-navy font-medium mb-2">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to My Orders
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-deep-navy">
                Order #{order.orderNumber || order.id}
              </h1>
              <span className="text-xs uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-sand text-deep-navy">
                {order.status}
              </span>
            </div>
            <p className="text-warm-stone text-xs mt-1">Placed on {formatDate(order.createdAt)}</p>
          </div>

          {canCancel && (
            <button
              onClick={() => setIsCancelModalOpen(true)}
              className="px-4 py-2 border border-rose-300 text-rose-700 text-xs font-semibold rounded-lg hover:bg-rose-50 transition"
            >
              Cancel Order
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Column: Items & Line-Item Fulfillment */}
          <div className="lg:col-span-8 space-y-6">
            {/* Handcrafted Items */}
            <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
              <h2 className="font-serif text-lg font-bold text-deep-navy mb-4">
                Artisan Items ({order.items?.length || 0})
              </h2>

              <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                {order.items?.map((item: any) => (
                  <div key={item.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-14 bg-sand rounded-lg border border-border overflow-hidden flex-shrink-0">
                        {item.imageUrl ? (
                          <img
                            src={resolveMediaUrl(item.imageUrl)}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-warm-stone/40">
                            <Package className="w-6 h-6" />
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold text-deep-navy text-sm block">{item.title}</span>
                        <span className="text-xs text-warm-stone block mt-0.5">
                          {item.sellerShopName ? `Crafted by: ${item.sellerShopName} • ` : ''}
                          Qty: {item.quantity} × {formatINR(item.unitPrice)}
                        </span>
                        {item.trackingNumber && (
                          <span className="text-[11px] font-mono text-terracotta block mt-1">
                            Courier Track: {item.trackingNumber} ({item.courierName || 'Artisan Express'})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right sm:text-right w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end">
                      <span className="font-mono text-sm font-bold text-deep-navy">
                        {formatINR(Number(item.unitPrice) * item.quantity)}
                      </span>
                      <span
                        className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded mt-1 ${
                          item.fulfillmentStatus === 'DELIVERED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.fulfillmentStatus === 'SHIPPED'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-sand text-deep-navy'
                        }`}
                      >
                        {item.fulfillmentStatus || 'PENDING'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Timeline History */}
            <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
              <h2 className="font-serif text-lg font-bold text-deep-navy mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-terracotta" /> Fulfillment Timeline
              </h2>

              {history.length === 0 ? (
                <p className="text-xs text-warm-stone">Order confirmed. Pending dispatch updates from creator guilds.</p>
              ) : (
                <div className="space-y-4 pl-2 border-l-2 border-sand ml-2">
                  {history.map((event: any, idx: number) => (
                    <div key={idx} className="relative pl-4">
                      <div className="absolute -left-[23px] top-1.5 w-3 h-3 rounded-full bg-terracotta border-2 border-white" />
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-bold text-deep-navy">{event.status || event.action}</span>
                        <span className="text-warm-stone font-mono text-[11px]">{formatDate(event.createdAt)}</span>
                      </div>
                      {event.notes && <p className="text-xs text-warm-stone mt-0.5">{event.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Address, Payment & Financial Summary */}
          <div className="lg:col-span-4 space-y-6">
            {/* Delivery Destination */}
            {order.shippingAddress && (
              <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-terracotta mb-2 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Shipping Address
                </h3>
                <p className="text-xs text-warm-stone leading-relaxed">
                  <strong className="text-deep-navy">{order.shippingAddress.fullName}</strong>
                  <br />
                  {order.shippingAddress.addressLine1}
                  {order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}
                  <br />
                  {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.postalCode}
                  <br />
                  Phone: {order.shippingAddress.phone}
                </p>
              </div>
            )}

            {/* Financial Summary */}
            <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-terracotta mb-3">Order Financials</h3>
              <div className="space-y-2 text-xs border-b border-border pb-3">
                <div className="flex justify-between text-warm-stone">
                  <span>Payment Method:</span>
                  <span className="font-medium text-deep-navy">{order.paymentMethod || 'DEMO_ONLINE'}</span>
                </div>
                <div className="flex justify-between text-warm-stone">
                  <span>Payment Status:</span>
                  <span className="font-semibold text-emerald-700">{order.paymentStatus || 'PAID'}</span>
                </div>
                <div className="flex justify-between text-warm-stone">
                  <span>Subtotal:</span>
                  <span className="font-mono text-deep-navy">{formatINR(order.subtotal || order.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-warm-stone">
                  <span>Shipping:</span>
                  <span className="font-mono text-emerald-700">{order.shippingAmount ? formatINR(order.shippingAmount) : 'FREE'}</span>
                </div>
              </div>

              <div className="flex justify-between text-sm font-bold text-deep-navy pt-3">
                <span>Grand Total:</span>
                <span className="font-mono text-base text-terracotta">{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Cancellation Modal */}
        {isCancelModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-border">
              <h3 className="font-serif text-lg font-bold text-deep-navy mb-2">Cancel Order #{order.orderNumber || order.id}?</h3>
              <p className="text-xs text-warm-stone mb-4">
                Please provide a brief reason for cancelling. Once cancelled, reserved inventory will be safely restored to the artisan guild.
              </p>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Reason for cancellation..."
                rows={3}
                className="w-full text-xs p-3 border border-border rounded-lg mb-4 focus:ring-1 focus:ring-terracotta focus:outline-none"
              />

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-warm-stone hover:text-deep-navy"
                >
                  Keep Order
                </button>
                <button
                  type="button"
                  onClick={() => cancelMutation.mutate(cancelReason)}
                  disabled={cancelMutation.isPending}
                  className="px-4 py-2 bg-rose-600 text-white text-xs font-semibold rounded-lg hover:bg-rose-700 transition disabled:opacity-50"
                >
                  {cancelMutation.isPending ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

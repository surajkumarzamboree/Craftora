'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatINR, resolveMediaUrl, formatDate } from '@/lib/utils';
import {
  CheckCircle2,
  Package,
  Truck,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Loader2,
  MapPin,
  ExternalLink,
} from 'lucide-react';

export default function OrderSuccessPage() {
  const params = useParams();
  const orderId = params?.id as string;

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order-confirmation', orderId],
    queryFn: async () => {
      const res = await api.get(`/customer/orders/${orderId}`);
      return res.data.data;
    },
    enabled: Boolean(orderId),
  });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  return (
    <div className="bg-canvas min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Banner */}
        <div className="bg-white rounded-2xl border border-border p-8 text-center shadow-sm">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200">
            <CheckCircle2 className="w-9 h-9 text-emerald-600" />
          </div>

          <span className="text-xs uppercase font-bold tracking-widest text-terracotta">Thank You For Your Patronage</span>
          <h1 className="font-serif text-3xl font-bold text-deep-navy mt-1 mb-2">Artisanal Order Confirmed!</h1>
          <p className="text-warm-stone text-sm max-w-md mx-auto mb-6">
            Your support reaches independent artisans directly. We have notified the workshop masters to begin preparing your creations.
          </p>

          <div className="inline-flex items-center gap-2 bg-sand/40 px-4 py-2 rounded-lg border border-border text-xs font-mono text-deep-navy">
            <span>Order Reference:</span>
            <strong className="text-terracotta font-bold">#{order?.orderNumber || orderId}</strong>
          </div>
        </div>

        {/* Order Details Card */}
        {order && (
          <div className="mt-8 bg-white rounded-2xl border border-border p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between border-b border-border pb-4 gap-4">
              <div>
                <span className="text-xs text-warm-stone block">Order Placed On</span>
                <span className="text-sm font-semibold text-deep-navy">{formatDate(order.createdAt)}</span>
              </div>
              <div>
                <span className="text-xs text-warm-stone block">Payment Status</span>
                <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {order.paymentStatus || 'COMPLETED'}
                </span>
              </div>
              <div>
                <span className="text-xs text-warm-stone block">Total Amount</span>
                <span className="font-mono text-base font-bold text-terracotta">{formatINR(order.totalAmount)}</span>
              </div>
            </div>

            {/* Delivery Destination */}
            {order.shippingAddress && (
              <div className="p-4 bg-sand/20 rounded-xl border border-border text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-deep-navy mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-terracotta" />
                  <span>Delivery Address</span>
                </div>
                <p className="text-warm-stone leading-relaxed">
                  <strong>{order.shippingAddress.fullName}</strong> ({order.shippingAddress.phone})<br />
                  {order.shippingAddress.addressLine1}
                  {order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}<br />
                  {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.postalCode}
                </p>
              </div>
            )}

            {/* Line Items */}
            <div>
              <h3 className="font-serif text-base font-bold text-deep-navy mb-3">Purchased Handcrafted Goods</h3>
              <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                {order.items?.map((item: any) => (
                  <div key={item.id} className="p-4 flex items-center justify-between text-xs hover:bg-canvas transition">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-sand rounded border border-border overflow-hidden flex-shrink-0">
                        {item.imageUrl ? (
                          <img
                            src={resolveMediaUrl(item.imageUrl)}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-warm-stone/40">
                            <Package className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold text-deep-navy text-sm block">{item.title}</span>
                        <span className="text-warm-stone">
                          Qty: {item.quantity} × {formatINR(item.unitPrice)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-deep-navy text-sm block">
                        {formatINR(Number(item.unitPrice) * item.quantity)}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-terracotta tracking-wider">
                        {item.fulfillmentStatus || 'PENDING'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border">
              <Link
                href="/products"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-border rounded-lg text-xs font-semibold text-deep-navy hover:bg-canvas transition"
              >
                <ShoppingBag className="w-4 h-4 text-terracotta" /> Continue Exploring
              </Link>

              <Link
                href={`/account/orders/${orderId}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-terracotta text-white rounded-lg text-xs font-semibold hover:bg-terracotta/90 transition shadow-sm"
              >
                Track Fulfillment Status <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

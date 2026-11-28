'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/authContext';
import { useCart } from '@/context/cartContext';
import { Address, CheckoutPreview } from '@/types/commerce';
import { formatINR, resolveMediaUrl } from '@/lib/utils';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Plus,
  Loader2,
  Lock,
  ArrowRight,
  Package,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { cart, refreshCart } = useCart();

  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CASH_ON_DELIVERY' | 'DEMO_ONLINE'>('DEMO_ONLINE');
  const [customerNotes, setCustomerNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Address listing query
  const { data: addresses = [], isLoading: addressesLoading } = useQuery<Address[]>({
    queryKey: ['customer-addresses'],
    queryFn: async () => {
      const res = await api.get('/customer/addresses');
      return res.data.data || [];
    },
    enabled: isAuthenticated,
  });

  // Automatically select default address if available
  useEffect(() => {
    if (addresses.length > 0 && selectedAddressId === null) {
      const def = addresses.find((a) => a.is_default);
      setSelectedAddressId(def ? def.id : addresses[0].id);
    }
  }, [addresses, selectedAddressId]);

  // Checkout preview query
  const {
    data: preview,
    isLoading: previewLoading,
    isError: previewError,
    refetch: refetchPreview,
  } = useQuery<CheckoutPreview>({
    queryKey: ['checkout-preview', selectedAddressId],
    queryFn: async () => {
      const res = await api.post('/checkout/preview', {
        addressId: selectedAddressId || undefined,
      });
      return res.data.data;
    },
    enabled: isAuthenticated && Boolean(cart && cart.itemCount > 0),
  });

  // Place order mutation
  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address');
      return;
    }

    if (!cart || cart.itemCount === 0) {
      toast.error('Your shopping bag is empty');
      return;
    }

    setIsSubmitting(true);
    const idempotencyKey = crypto.randomUUID();

    try {
      const res = await api.post(
        '/checkout/place-order',
        {
          addressId: selectedAddressId,
          paymentMethod,
          customerNotes: customerNotes.trim() || undefined,
          idempotencyKey,
        },
        {
          headers: {
            'X-Idempotency-Key': idempotencyKey,
          },
        }
      );

      const data = res.data?.data;
      const orderId = data?.orderId || data?.id;

      await refreshCart();

      toast.success('Your order has been placed successfully!');

      if (paymentMethod === 'DEMO_ONLINE') {
        router.push(`/checkout/payment?orderId=${orderId}`);
      } else {
        router.push(`/orders/success/${orderId}`);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to place order. Please check item stock.';
      toast.error(msg);
      refetchPreview();
      refreshCart();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Lock className="w-12 h-12 mx-auto text-warm-stone/40 mb-4" />
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-2">Checkout requires authentication</h2>
        <p className="text-warm-stone text-sm mb-6">
          To safely route orders to our artisan guilds, please log in to your Craftora account.
        </p>
        <Link
          href="/login?redirect=/checkout"
          className="inline-flex items-center justify-center px-6 py-2.5 bg-terracotta text-white font-medium rounded-md hover:bg-terracotta/90 transition shadow-sm"
        >
          Sign In to Continue
        </Link>
      </div>
    );
  }

  if (!cart || cart.itemCount === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Package className="w-12 h-12 mx-auto text-warm-stone/40 mb-4" />
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-2">Your shopping bag is empty</h2>
        <p className="text-warm-stone text-sm mb-6">
          Explore our artisan collections to find timeless handcrafted treasures before checking out.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center justify-center px-6 py-2.5 bg-terracotta text-white font-medium rounded-md hover:bg-terracotta/90 transition shadow-sm"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-canvas min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title */}
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-terracotta">Secured Order Process</span>
          <h1 className="font-serif text-3xl font-bold text-deep-navy mt-1">Artisan Checkout</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Delivery Address & Payment Method & Notes */}
          <div className="lg:col-span-7 space-y-8">
            {/* 1. Delivery Address Step */}
            <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-deep-navy text-white text-xs flex items-center justify-center font-bold">1</span>
                  <h2 className="font-serif text-lg font-bold text-deep-navy">Delivery Destination</h2>
                </div>
                <Link
                  href="/account/addresses"
                  className="text-xs text-terracotta hover:underline font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Manage / Add Address
                </Link>
              </div>

              {addressesLoading ? (
                <div className="py-6 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-terracotta" />
                </div>
              ) : addresses.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-border rounded-lg bg-sand/30">
                  <MapPin className="w-8 h-8 text-warm-stone/40 mx-auto mb-2" />
                  <p className="text-xs text-warm-stone mb-3">No delivery address found on your account.</p>
                  <Link
                    href="/account/addresses"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-terracotta text-white text-xs font-medium rounded-md hover:bg-terracotta/90 transition shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Delivery Address
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr) => {
                    const isSelected = addr.id === selectedAddressId;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`p-4 rounded-lg border cursor-pointer transition flex items-start justify-between ${
                          isSelected
                            ? 'border-terracotta bg-sand/20 ring-1 ring-terracotta'
                            : 'border-border hover:border-warm-stone/40 bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="addressSelection"
                            checked={isSelected}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="mt-1 text-terracotta focus:ring-terracotta h-4 w-4"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-deep-navy text-sm">{addr.full_name}</span>
                              {addr.is_default && (
                                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-terracotta/10 text-terracotta">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-warm-stone mt-1 leading-relaxed">
                              {addr.address_line_1}
                              {addr.address_line_2 ? `, ${addr.address_line_2}` : ''}
                              <br />
                              {addr.city}, {addr.state} — <span className="font-mono">{addr.postal_code}</span>
                            </p>
                            <span className="text-[11px] text-warm-stone/80 mt-1 block">Phone: {addr.phone}</span>
                          </div>
                        </div>

                        {isSelected && <CheckCircle2 className="w-5 h-5 text-terracotta flex-shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Payment Method Step */}
            <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="w-6 h-6 rounded-full bg-deep-navy text-white text-xs flex items-center justify-center font-bold">2</span>
                <h2 className="font-serif text-lg font-bold text-deep-navy">Payment Method</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Demo Online Payment */}
                <div
                  onClick={() => setPaymentMethod('DEMO_ONLINE')}
                  className={`p-4 rounded-lg border cursor-pointer transition ${
                    paymentMethod === 'DEMO_ONLINE'
                      ? 'border-terracotta bg-sand/20 ring-1 ring-terracotta'
                      : 'border-border hover:border-warm-stone/40 bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'DEMO_ONLINE'}
                      onChange={() => setPaymentMethod('DEMO_ONLINE')}
                      className="mt-1 text-terracotta focus:ring-terracotta h-4 w-4"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-terracotta" />
                        <span className="font-semibold text-deep-navy text-sm">Demo Online Payment</span>
                      </div>
                      <p className="text-xs text-warm-stone mt-1 leading-relaxed">
                        Simulated card / UPI gateway for evaluation. Instant transaction confirmation.
                      </p>
                      <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        Instant Verification
                      </span>
                    </div>
                  </div>
                </div>

                {/* Cash on Delivery */}
                <div
                  onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                  className={`p-4 rounded-lg border cursor-pointer transition ${
                    paymentMethod === 'CASH_ON_DELIVERY'
                      ? 'border-terracotta bg-sand/20 ring-1 ring-terracotta'
                      : 'border-border hover:border-warm-stone/40 bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'CASH_ON_DELIVERY'}
                      onChange={() => setPaymentMethod('CASH_ON_DELIVERY')}
                      className="mt-1 text-terracotta focus:ring-terracotta h-4 w-4"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-deep-navy" />
                        <span className="font-semibold text-deep-navy text-sm">Cash on Delivery</span>
                      </div>
                      <p className="text-xs text-warm-stone mt-1 leading-relaxed">
                        Pay in cash upon doorstep arrival of your handcrafted parcel.
                      </p>
                      <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider text-warm-stone bg-sand px-2 py-0.5 rounded">
                        Pay at Doorstep
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Artisan Instructions / Customer Notes */}
            <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="w-6 h-6 rounded-full bg-deep-navy text-white text-xs flex items-center justify-center font-bold">3</span>
                <h2 className="font-serif text-lg font-bold text-deep-navy">Bespoke Instructions & Notes</h2>
              </div>
              <p className="text-xs text-warm-stone mb-3">
                Include any special handling, gift notes, or delivery landmark guidance for the artisan guilds.
              </p>
              <textarea
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="e.g. Please pack with extra biodegradable wrap, or ring the doorbell twice upon arrival."
                rows={3}
                className="w-full text-xs p-3 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta"
              />
            </div>
          </div>

          {/* Right Column: Order Summary & Item Review */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-xl border border-border p-6 shadow-sm sticky top-24">
              <h2 className="font-serif text-lg font-bold text-deep-navy mb-4 pb-3 border-b border-border">
                Artisan Parcel Summary
              </h2>

              {/* Items List (Grouped by Seller if preview exists) */}
              <div className="max-h-72 overflow-y-auto divide-y divide-border pr-1 mb-6">
                {preview?.sellerGroups ? (
                  preview.sellerGroups.map((group) => (
                    <div key={group.sellerId} className="py-3 first:pt-0">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Sparkles className="w-3.5 h-3.5 text-terracotta" />
                        <span className="text-xs font-semibold text-deep-navy">{group.shopName}</span>
                      </div>
                      <div className="space-y-2">
                        {group.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded bg-sand flex-shrink-0 overflow-hidden relative border border-border">
                                {item.primaryImage ? (
                                  <img
                                    src={resolveMediaUrl(item.primaryImage)}
                                    alt={item.productName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-warm-stone/40">
                                    <Package className="w-4 h-4" />
                                  </div>
                                )}
                              </div>
                              <div>
                                <span className="font-medium text-deep-navy line-clamp-1">{item.productName}</span>
                                <span className="text-[11px] text-warm-stone">Qty: {item.quantity}</span>
                              </div>
                            </div>
                            <span className="font-mono text-xs font-semibold text-deep-navy">
                              {formatINR(Number(item.unitPrice) * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  cart?.items.map((item) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-medium text-deep-navy">{item.product_name}</span>
                        <span className="text-warm-stone block text-[11px]">Qty: {item.quantity}</span>
                      </div>
                      <span className="font-mono font-semibold text-deep-navy">{formatINR(Number(item.price) * item.quantity)}</span>
                    </div>
                  ))
                )}
              </div>

              {/* Warnings from preview */}
              {preview?.warnings && preview.warnings.length > 0 && (
                <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-800 space-y-1">
                      {preview.warnings.map((w, idx) => (
                        <p key={idx}>{w}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Pricing Totals */}
              <div className="space-y-2.5 pt-4 border-t border-border text-xs">
                <div className="flex justify-between text-warm-stone">
                  <span>Craftwork Subtotal</span>
                  <span className="font-mono font-medium text-deep-navy">
                    {formatINR(preview?.subtotal || cart.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-warm-stone">
                  <span>Shipping & Handling</span>
                  <span className="font-mono font-medium text-emerald-700">
                    {preview?.shippingAmount ? formatINR(preview.shippingAmount) : 'FREE'}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-deep-navy pt-2 border-t border-border">
                  <span>Total Due</span>
                  <span className="font-mono text-base text-terracotta">
                    {formatINR(preview?.totalAmount || cart.total)}
                  </span>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="button"
                disabled={isSubmitting || !selectedAddressId || (preview && !preview.canCheckout)}
                onClick={handlePlaceOrder}
                className="w-full mt-6 py-3 px-4 bg-terracotta text-white font-medium text-sm rounded-lg hover:bg-terracotta/90 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Placing Order...
                  </>
                ) : (
                  <>
                    Place Artisanal Order <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Guarantees */}
              <div className="mt-6 pt-4 border-t border-border space-y-2 text-[11px] text-warm-stone">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Artisan authenticity & direct-to-creator proceeds guarantee</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-deep-navy flex-shrink-0" />
                  <span>Safe checkout with idempotency protection against duplicate charges</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

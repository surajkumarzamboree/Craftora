'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/cartContext';
import { useAuth } from '@/context/authContext';
import { Button } from '@/components/ui/Button';
import { formatCurrency, getMediaUrl } from '@/lib/utils';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Store } from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { items, itemCount, subtotal, updateQuantity, removeFromCart, clearCart, isLoading } = useCart();

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="h-16 w-16 rounded-full bg-brand-surface-muted flex items-center justify-center text-brand-primary mx-auto mb-2">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-brand-text-primary">
          Please Sign In to Access Your Bag
        </h1>
        <p className="text-xs text-brand-text-secondary max-w-sm mx-auto">
          Your shopping bag is securely synchronized with your customer account.
        </p>
        <div className="pt-2">
          <Link href="/login?redirect=/cart">
            <Button variant="primary">
              Sign In to Your Account
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Group items by seller
  const groupedBySeller: Record<string, typeof items> = {};
  items.forEach((item) => {
    const key = item.shop_name || 'Independent Artisan';
    if (!groupedBySeller[key]) groupedBySeller[key] = [];
    groupedBySeller[key].push(item);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="pb-6 border-b border-brand-border flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-text-primary">
            Shopping Bag ({itemCount})
          </h1>
          <p className="text-xs text-brand-text-secondary mt-1">
            Review your handcrafted selection before continuing to checkout.
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={clearCart}
            disabled={isLoading}
            className="text-xs text-brand-text-muted hover:text-state-error flex items-center gap-1 font-medium"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Bag
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Cart Items Column */}
          <div className="lg:col-span-8 space-y-6">
            {Object.entries(groupedBySeller).map(([shopName, sellerItems]) => (
              <div key={shopName} className="rounded-lg border border-brand-border bg-white overflow-hidden shadow-xs">
                {/* Seller Group Header */}
                <div className="p-4 bg-brand-warm-ivory border-b border-brand-border flex items-center gap-2">
                  <Store className="h-4 w-4 text-brand-accent" />
                  <span className="text-xs font-semibold text-brand-text-primary">
                    Artisan Workshop: {shopName}
                  </span>
                </div>

                {/* Items in this seller workshop */}
                <div className="divide-y divide-brand-border/60">
                  {sellerItems.map((item) => (
                    <div key={item.product_id} className="p-4 sm:p-5 flex gap-4 sm:gap-6">
                      {/* Image */}
                      <div className="h-24 w-24 rounded border border-brand-border bg-brand-surface-muted overflow-hidden shrink-0">
                        {item.primary_image ? (
                          <img
                            src={getMediaUrl(item.primary_image)}
                            alt={item.product_name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-brand-text-muted text-xs">
                            Handmade
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <Link
                            href={`/products/${item.product_slug}`}
                            className="text-sm font-semibold text-brand-text-primary hover:text-brand-primary line-clamp-1"
                          >
                            {item.product_name}
                          </Link>
                          <p className="text-xs font-mono text-brand-text-muted mt-0.5">SKU: {item.sku}</p>
                          <p className="text-sm font-bold text-brand-primary tabular-nums mt-1">
                            {formatCurrency(item.price)}
                          </p>
                        </div>

                        {/* Controls */}
                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center border border-brand-border rounded bg-white">
                            <button
                              onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                              disabled={isLoading}
                              className="p-1.5 text-brand-text-secondary hover:text-brand-text-primary"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-3 text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                              disabled={isLoading || item.quantity >= item.stock_quantity}
                              className="p-1.5 text-brand-text-secondary hover:text-brand-primary disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="text-sm font-bold text-brand-text-primary tabular-nums">
                              {formatCurrency(Number(item.price) * item.quantity)}
                            </span>
                            <button
                              onClick={() => removeFromCart(item.product_id)}
                              disabled={isLoading}
                              className="p-1.5 text-brand-text-muted hover:text-state-error transition-colors"
                              title="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Right Order Summary Column */}
          <div className="lg:col-span-4 space-y-4 sticky top-24">
            <div className="rounded-lg border border-brand-border bg-white p-6 shadow-xs space-y-4">
              <h2 className="text-base font-serif font-bold text-brand-text-primary pb-3 border-b border-brand-border">
                Order Summary
              </h2>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-brand-text-secondary">Artisan Items Subtotal</span>
                  <span className="font-semibold text-brand-text-primary tabular-nums">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-brand-text-secondary">Estimated Shipping</span>
                  <span className="font-semibold text-state-success">FREE (Standard)</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-brand-border text-sm font-bold">
                  <span className="text-brand-text-primary">Estimated Total</span>
                  <span className="text-brand-primary tabular-nums text-base">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full mt-2"
                onClick={() => router.push('/checkout')}
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>

              <div className="pt-2 flex items-center gap-2 text-xs text-brand-text-muted justify-center">
                <ShieldCheck className="h-4 w-4 text-brand-primary" />
                <span>Secure Checkout & Direct Workshop Dispatch</span>
              </div>
            </div>

            <Link href="/products" className="block text-center text-xs text-brand-primary hover:underline">
              ← Continue Shopping Crafts
            </Link>
          </div>
        </div>
      ) : (
        <div className="py-20 text-center flex flex-col items-center justify-center bg-white rounded border border-brand-border p-8">
          <ShoppingBag className="h-12 w-12 text-brand-accent mb-3" />
          <h2 className="font-serif font-bold text-xl text-brand-text-primary">
            Your Shopping Bag is Empty
          </h2>
          <p className="text-xs text-brand-text-secondary max-w-sm mt-1">
            Discover exquisite ceramics, handloom scarves, and brass sculptures handmade by master artisans.
          </p>
          <Link href="/products" className="mt-5">
            <Button variant="primary">
              Explore Handmade Crafts
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

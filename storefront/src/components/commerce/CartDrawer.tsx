'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/cartContext';
import { Button } from '@/components/ui/Button';
import { formatCurrency, getMediaUrl } from '@/lib/utils';

export function CartDrawer() {
  const router = useRouter();
  const { isCartOpen, closeCart, items, itemCount, subtotal, updateQuantity, removeFromCart, isLoading } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-brand-border flex items-center justify-between bg-brand-warm-ivory">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-brand-primary" />
              <h2 className="text-base font-serif font-bold text-brand-text-primary">
                Your Shopping Bag ({itemCount})
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="p-1 rounded text-brand-text-secondary hover:text-brand-text-primary"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-brand-border/60">
            {items.length > 0 ? (
              items.map((item) => (
                <div key={item.product_id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  {/* Thumbnail */}
                  <div className="h-20 w-20 rounded border border-brand-border bg-brand-surface-muted overflow-hidden shrink-0">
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

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.product_slug}`}
                      onClick={closeCart}
                      className="text-xs font-semibold text-brand-text-primary hover:text-brand-primary line-clamp-1 block"
                    >
                      {item.product_name}
                    </Link>
                    <p className="text-[11px] text-brand-accent font-medium mt-0.5">
                      By {item.shop_name}
                    </p>
                    <p className="text-xs font-bold text-brand-primary tabular-nums mt-1">
                      {formatCurrency(item.price)}
                    </p>

                    {/* Quantity Controls & Delete */}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-brand-border rounded bg-white">
                        <button
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                          disabled={isLoading}
                          className="p-1 text-brand-text-secondary hover:text-brand-text-primary"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                          disabled={isLoading || item.quantity >= item.stock_quantity}
                          className="p-1 text-brand-text-secondary hover:text-brand-text-primary disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.product_id)}
                        disabled={isLoading}
                        className="p-1 text-brand-text-muted hover:text-state-error transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="h-14 w-14 rounded-full bg-brand-surface-muted flex items-center justify-center text-brand-accent mb-3">
                  <ShoppingBag className="h-7 w-7" />
                </div>
                <h3 className="text-sm font-semibold text-brand-text-primary">Your bag is empty</h3>
                <p className="text-xs text-brand-text-secondary max-w-xs mt-1">
                  Discover exquisite ceramics, brassware, and handcrafted gifts made by independent artisans.
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    closeCart();
                    router.push('/products');
                  }}
                >
                  Explore Catalog
                </Button>
              </div>
            )}
          </div>

          {/* Footer Checkout Summary */}
          {items.length > 0 && (
            <div className="p-5 border-t border-brand-border bg-brand-warm-ivory space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-brand-text-secondary">Subtotal</span>
                <span className="font-bold text-brand-text-primary tabular-nums text-base">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <p className="text-[11px] text-brand-text-muted">
                Standard delivery calculated at checkout. Ships directly from verified artisan studios.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    closeCart();
                    router.push('/cart');
                  }}
                >
                  View Full Bag
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    closeCart();
                    router.push('/checkout');
                  }}
                >
                  Checkout <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

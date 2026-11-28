'use client';

import React from 'react';
import Link from 'next/link';
import { Product } from '@/types/commerce';
import { formatCurrency, getMediaUrl } from '@/lib/utils';
import { useCart } from '@/context/cartContext';
import { ShoppingBag, Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addToCart } = useCart();
  const isOutOfStock = product.stock_quantity <= 0;

  return (
    <div className="group relative flex flex-col bg-white rounded border border-brand-border/70 hover:border-brand-primary/40 transition-all shadow-xs hover:shadow-md overflow-hidden">
      {/* Product Image Container */}
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-4/5 w-full bg-brand-surface-muted overflow-hidden"
      >
        {product.primary_image ? (
          <img
            src={getMediaUrl(product.primary_image)}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-brand-text-muted text-xs font-serif">
            Craftora Handmade
          </div>
        )}

        {/* Featured / Low Stock Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {Boolean(product.is_featured) && (
            <span className="bg-brand-primary text-white text-[10px] uppercase font-semibold px-2 py-0.5 rounded shadow-xs tracking-wider">
              Featured
            </span>
          )}
          {isOutOfStock ? (
            <span className="bg-state-error text-white text-[10px] uppercase font-semibold px-2 py-0.5 rounded shadow-xs tracking-wider">
              Out of Stock
            </span>
          ) : product.stock_quantity <= 3 ? (
            <span className="bg-state-warning-soft text-state-warning text-[10px] font-semibold px-2 py-0.5 rounded shadow-xs border border-state-warning/30">
              Only {product.stock_quantity} left
            </span>
          ) : null}
        </div>

        {/* Hover Quick Action */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between">
          <span className="text-white text-xs font-medium flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" /> View Details
          </span>
          {!isOutOfStock && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addToCart(product.id, 1);
              }}
              className="p-1.5 rounded-full bg-white text-brand-primary hover:bg-brand-sand transition-colors shadow-sm"
              title="Add to Bag"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </Link>

      {/* Product Information */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          {/* Shop Provenance */}
          {product.shop_name && (
            <Link
              href={`/shops/${product.shop_slug || ''}`}
              className="text-[11px] font-medium text-brand-accent hover:underline block truncate"
            >
              By {product.shop_name}
            </Link>
          )}

          {/* Title */}
          <Link href={`/products/${product.slug}`} className="block mt-1">
            <h3 className="text-sm font-semibold text-brand-text-primary group-hover:text-brand-primary transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          {/* Short description / material */}
          <p className="text-xs text-brand-text-secondary mt-1 line-clamp-1">
            {product.short_description || product.material || product.category_name || 'Handcrafted'}
          </p>
        </div>

        {/* Price & Action */}
        <div className="mt-3 pt-3 border-t border-brand-border/60 flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-brand-primary tabular-nums">
              {formatCurrency(product.sale_price || product.price)}
            </span>
            {product.sale_price && (
              <span className="text-xs text-brand-text-muted line-through tabular-nums">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          {!isOutOfStock && (
            <button
              type="button"
              onClick={() => addToCart(product.id, 1)}
              className="text-xs font-semibold text-brand-primary hover:text-brand-primary-hover flex items-center gap-1"
            >
              <ShoppingBag className="h-3 w-3" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Product } from '@/types/commerce';
import { useCart } from '@/context/cartContext';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { formatCurrency, getMediaUrl } from '@/lib/utils';
import {
  ShoppingBag,
  Store,
  MapPin,
  ShieldCheck,
  Truck,
  Sparkles,
  Plus,
  Minus,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const router = useRouter();
  const { addToCart, openCart } = useCart();

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  // Fetch product detail by slug
  const { data: product, isLoading, error } = useQuery<Product>({
    queryKey: ['product-detail', slug],
    queryFn: async () => {
      const res = await apiClient.get(`/products/${slug}`);
      return res.data?.data;
    },
  });

  // Fetch related products
  const { data: relatedProducts } = useQuery<Product[]>({
    queryKey: ['related-products', slug],
    queryFn: async () => {
      const res = await apiClient.get(`/products/${slug}/related?limit=4`);
      return res.data?.data || [];
    },
    enabled: !!product,
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-primary border-t-transparent mx-auto mb-3" />
        <p className="text-xs text-brand-text-secondary">Loading craft details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-serif font-bold text-brand-text-primary">Product Not Found</h2>
        <p className="text-xs text-brand-text-secondary mt-2">
          This handcrafted product may have sold out or is no longer listed.
        </p>
        <Link href="/products" className="mt-4 inline-block">
          <Button variant="primary" size="sm">
            Back to Catalog
          </Button>
        </Link>
      </div>
    );
  }

  const images = product.images && product.images.length > 0
    ? product.images.map((img) => img.storage_path || img.image_path)
    : product.primary_image ? [product.primary_image] : [];

  const isOutOfStock = product.stock_quantity <= 0;
  const maxAvailable = Math.min(product.stock_quantity, 10);

  const handleAddToCart = async () => {
    setIsAdding(true);
    const success = await addToCart(product.id, quantity);
    setIsAdding(false);
  };

  const handleBuyNow = async () => {
    const success = await addToCart(product.id, quantity);
    if (success) {
      router.push('/checkout');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb Navigation */}
      <nav className="text-xs text-brand-text-muted">
        <Link href="/" className="hover:text-brand-text-primary">Home</Link> /{' '}
        <Link href="/products" className="hover:text-brand-text-primary">Catalog</Link> /{' '}
        {product.category_slug && (
          <>
            <Link href={`/categories/${product.category_slug}`} className="hover:text-brand-text-primary">
              {product.category_name}
            </Link> /{' '}
          </>
        )}
        <span className="text-brand-text-primary font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Showcase Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main Primary Image */}
          <div className="relative aspect-4/5 w-full rounded-lg border border-brand-border bg-brand-surface-muted overflow-hidden shadow-xs">
            {images.length > 0 ? (
              <img
                src={getMediaUrl(images[selectedImageIndex] || images[0])}
                alt={product.name}
                className="h-full w-full object-cover transition-all"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-brand-text-muted font-serif">
                Handcrafted in India
              </div>
            )}

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {Boolean(product.is_featured) && (
                <span className="bg-brand-primary text-white text-xs font-semibold px-2.5 py-1 rounded shadow-xs tracking-wider uppercase">
                  Featured Craft
                </span>
              )}
              {isOutOfStock ? (
                <span className="bg-state-error text-white text-xs font-semibold px-2.5 py-1 rounded shadow-xs tracking-wider uppercase">
                  Out of Stock
                </span>
              ) : product.stock_quantity <= 3 ? (
                <span className="bg-state-warning-soft text-state-warning text-xs font-semibold px-2.5 py-1 rounded shadow-xs border border-state-warning/30">
                  Only {product.stock_quantity} remaining
                </span>
              ) : null}
            </div>
          </div>

          {/* Thumbnails row */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative h-20 w-20 rounded border-2 overflow-hidden shrink-0 transition-all ${
                    selectedImageIndex === idx ? 'border-brand-primary ring-2 ring-brand-primary/20' : 'border-brand-border hover:border-brand-primary/50'
                  }`}
                >
                  <img
                    src={getMediaUrl(img)}
                    alt={`${product.name} angle ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Purchase Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            {/* Shop Badge */}
            {product.shop_name && (
              <Link
                href={`/shops/${product.shop_slug || ''}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-accent hover:underline mb-2"
              >
                <Store className="h-3.5 w-3.5" />
                <span>Handmade by {product.shop_name}</span>
                {product.shop_city && <span className="text-brand-text-muted">• {product.shop_city}</span>}
              </Link>
            )}

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-brand-text-primary leading-tight">
              {product.name}
            </h1>
            <p className="text-xs font-mono text-brand-text-muted mt-1">SKU: {product.sku}</p>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 pb-6 border-b border-brand-border">
            <span className="text-3xl font-serif font-bold text-brand-primary tabular-nums">
              {formatCurrency(product.sale_price || product.price)}
            </span>
            {product.sale_price && (
              <span className="text-base text-brand-text-muted line-through tabular-nums">
                {formatCurrency(product.price)}
              </span>
            )}
            <span className="text-xs text-state-success font-semibold bg-state-success-soft px-2 py-0.5 rounded">
              Taxes Included
            </span>
          </div>

          {/* Short Story */}
          {product.short_description && (
            <p className="text-sm text-brand-text-secondary leading-relaxed">
              {product.short_description}
            </p>
          )}

          {/* Purchase Actions (Quantity & Buttons) */}
          <div className="space-y-4 pt-2">
            {!isOutOfStock ? (
              <>
                <div className="flex items-center gap-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-text-secondary">
                    Quantity:
                  </span>
                  <div className="flex items-center border border-brand-border rounded bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="p-2 text-brand-text-secondary hover:text-brand-text-primary disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-4 text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxAvailable, q + 1))}
                      disabled={quantity >= maxAvailable}
                      className="p-2 text-brand-text-secondary hover:text-brand-text-primary disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="text-xs text-brand-text-muted">
                    ({product.stock_quantity} available in workshop)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full h-12"
                    onClick={handleAddToCart}
                    isLoading={isAdding}
                  >
                    <ShoppingBag className="h-4 w-4 mr-2" /> Add to Bag
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full h-12"
                    onClick={handleBuyNow}
                  >
                    Buy Now
                  </Button>
                </div>
              </>
            ) : (
              <div className="p-4 rounded border border-state-error/30 bg-state-error-soft text-xs text-state-error">
                <strong>Currently Sold Out:</strong> This piece was hand-crafted and is currently out of stock. Please check other creations by this artisan studio.
              </div>
            )}
          </div>

          {/* Guarantees Box */}
          <div className="p-4 rounded-lg bg-brand-warm-ivory border border-brand-border space-y-2.5 text-xs text-brand-text-secondary">
            <div className="flex items-center gap-2 text-brand-text-primary font-semibold">
              <ShieldCheck className="h-4 w-4 text-brand-primary" />
              <span>Direct Artisan Packaging & Dispatch</span>
            </div>
            <p>
              This craft ships securely packed directly from the artisan workshop in {product.shop_city || 'India'} to your doorstep.
            </p>
          </div>

          {/* Structured Craft Specs */}
          <div className="space-y-4 pt-6 border-t border-brand-border">
            <h3 className="text-sm font-serif font-bold text-brand-text-primary">
              Craft Details & Provenance
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs">
              {product.material && (
                <div>
                  <span className="font-semibold text-brand-text-secondary block">Material:</span>
                  <span className="text-brand-text-primary mt-0.5 block">{product.material}</span>
                </div>
              )}
              {product.dimensions && (
                <div>
                  <span className="font-semibold text-brand-text-secondary block">Dimensions:</span>
                  <span className="text-brand-text-primary mt-0.5 block">{product.dimensions}</span>
                </div>
              )}
              {product.weight && (
                <div>
                  <span className="font-semibold text-brand-text-secondary block">Weight:</span>
                  <span className="text-brand-text-primary mt-0.5 block">{product.weight}</span>
                </div>
              )}
              {product.category_name && (
                <div>
                  <span className="font-semibold text-brand-text-secondary block">Craft Discipline:</span>
                  <span className="text-brand-text-primary mt-0.5 block">{product.category_name}</span>
                </div>
              )}
            </div>

            {product.care_instructions && (
              <div className="text-xs pt-3 border-t border-brand-border/60">
                <span className="font-semibold text-brand-text-secondary block">Care Instructions:</span>
                <p className="text-brand-text-primary mt-1 leading-relaxed">{product.care_instructions}</p>
              </div>
            )}

            {product.description && (
              <div className="text-xs pt-3 border-t border-brand-border/60">
                <span className="font-semibold text-brand-text-secondary block">Artisan Story & Method:</span>
                <p className="text-brand-text-primary mt-1 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION: RELATED PRODUCTS */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-brand-border space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent">
                Complementary Crafts
              </p>
              <h2 className="text-2xl font-serif font-bold text-brand-text-primary mt-1">
                More in {product.category_name || 'This Tradition'}
              </h2>
            </div>
            {product.category_slug && (
              <Link
                href={`/categories/${product.category_slug}`}
                className="text-xs font-semibold text-brand-primary hover:underline flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

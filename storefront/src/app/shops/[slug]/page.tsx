'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { ArtisanShop, Product } from '@/types/commerce';
import { ProductCard } from '@/components/ui/ProductCard';
import { getMediaUrl } from '@/lib/utils';
import { Store, MapPin, PackageOpen, ShieldCheck, Heart } from 'lucide-react';

export default function ShopProfilePage() {
  const params = useParams();
  const slug = params.slug as string;

  // Shop details query
  const { data: shop, isLoading: loadingShop, error } = useQuery<ArtisanShop>({
    queryKey: ['shop-detail', slug],
    queryFn: async () => {
      const res = await apiClient.get(`/shops/${slug}`);
      return res.data?.data;
    },
  });

  // Shop products query
  const { data: productData, isLoading: loadingProducts } = useQuery({
    queryKey: ['shop-products', slug],
    queryFn: async () => {
      const res = await apiClient.get(`/shops/${slug}/products?limit=24`);
      return res.data;
    },
    enabled: !!shop,
  });

  const products: Product[] = productData?.data || [];
  const meta = productData?.meta || { total: 0 };

  if (loadingShop) {
    return <div className="py-24 text-center text-xs text-brand-text-muted">Loading Artisan Workshop...</div>;
  }

  if (error || !shop) {
    return (
      <div className="py-24 text-center">
        <h2 className="text-2xl font-serif font-bold text-brand-text-primary">Artisan Workshop Not Found</h2>
        <p className="text-xs text-brand-text-secondary mt-1">This artisan studio may be inactive or private.</p>
        <Link href="/products" className="text-xs text-brand-primary underline mt-4 inline-block">
          Explore All Crafts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Shop Header Banner */}
      <div className="rounded-xl border border-brand-border bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Logo / Emblem */}
          <div className="h-24 w-24 rounded-full border-2 border-brand-border bg-brand-surface-muted overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
            {shop.logo_path ? (
              <img
                src={getMediaUrl(shop.logo_path)}
                alt={shop.shop_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Store className="h-10 w-10 text-brand-primary" />
            )}
          </div>

          {/* Bio Details */}
          <div className="space-y-2 text-center sm:text-left flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-brand-text-primary">
                {shop.shop_name}
              </h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-state-success bg-state-success-soft px-2.5 py-0.5 rounded-full border border-state-success/30 self-center sm:self-auto">
                <ShieldCheck className="h-3 w-3" /> Verified Guild Artisan
              </span>
            </div>

            {shop.city && (
              <p className="text-xs font-medium text-brand-text-secondary flex items-center justify-center sm:justify-start gap-1">
                <MapPin className="h-3.5 w-3.5 text-brand-accent" /> {shop.city}{shop.state ? `, ${shop.state}` : ''}
              </p>
            )}

            <p className="text-sm text-brand-text-secondary max-w-2xl leading-relaxed pt-1">
              {shop.description || 'Dedicated to authentic handcrafted pieces made with traditional materials and care.'}
            </p>
          </div>
        </div>
      </div>

      {/* Workshop Catalog */}
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-brand-border">
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-brand-text-primary">
              Handcrafted by {shop.shop_name}
            </h2>
            <p className="text-xs text-brand-text-secondary mt-0.5">
              Showing {meta.total} unique creations from this workshop
            </p>
          </div>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-4/5 bg-brand-surface-muted animate-pulse rounded border border-brand-border" />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center flex flex-col items-center justify-center bg-white rounded border border-brand-border p-8">
            <PackageOpen className="h-10 w-10 text-brand-accent mb-2" />
            <h3 className="font-semibold text-sm text-brand-text-primary">No items currently available</h3>
            <p className="text-xs text-brand-text-secondary mt-1">
              This artisan is preparing new handmade batches. Please check back soon.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

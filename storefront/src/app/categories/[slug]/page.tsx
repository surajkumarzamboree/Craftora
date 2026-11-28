'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Category, Product } from '@/types/commerce';
import { ProductCard } from '@/components/ui/ProductCard';
import { PackageOpen, ArrowLeft } from 'lucide-react';

export default function CategoryDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  // Category details query
  const { data: category, isLoading: loadingCategory } = useQuery<Category>({
    queryKey: ['category-detail', slug],
    queryFn: async () => {
      const res = await apiClient.get(`/categories/${slug}`);
      return res.data?.data;
    },
  });

  // Products in category
  const { data: productData, isLoading: loadingProducts } = useQuery({
    queryKey: ['category-products', slug],
    queryFn: async () => {
      const res = await apiClient.get(`/products?category=${slug}&limit=24`);
      return res.data;
    },
  });

  const products: Product[] = productData?.data || [];
  const meta = productData?.meta || { total: 0 };

  if (loadingCategory) {
    return <div className="py-24 text-center text-xs text-brand-text-muted">Loading Craft Category...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Category Header */}
      <div className="pb-6 border-b border-brand-border">
        <nav className="text-xs text-brand-text-muted mb-2">
          <Link href="/" className="hover:text-brand-text-primary">Home</Link> /{' '}
          <Link href="/categories" className="hover:text-brand-text-primary">Categories</Link> /{' '}
          <span className="text-brand-text-primary font-medium">{category?.name || slug}</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-brand-text-primary">
              {category?.name || 'Craft Guild'}
            </h1>
            <p className="text-sm text-brand-text-secondary mt-2 max-w-2xl leading-relaxed">
              {category?.description || 'Authentic handmade goods curated from master artisans across India.'}
            </p>
          </div>
          <p className="text-xs text-brand-text-muted">
            <strong className="text-brand-text-primary">{meta.total}</strong> products available
          </p>
        </div>
      </div>

      {/* Products Grid */}
      {loadingProducts ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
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
        <div className="py-20 text-center flex flex-col items-center justify-center bg-white rounded border border-brand-border p-8">
          <PackageOpen className="h-12 w-12 text-brand-accent mb-3" />
          <h3 className="font-serif font-bold text-lg text-brand-text-primary">
            No active listings in this category currently
          </h3>
          <p className="text-xs text-brand-text-secondary max-w-sm mt-1">
            Artisans are currently crafting new inventory. Explore our other handmade disciplines.
          </p>
          <Link href="/categories" className="mt-4">
            <button className="px-4 py-2 bg-brand-primary text-white text-xs font-semibold rounded hover:bg-brand-primary-hover transition-colors">
              Browse Other Categories
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}

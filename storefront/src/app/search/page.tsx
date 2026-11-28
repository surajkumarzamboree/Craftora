'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Product } from '@/types/commerce';
import { ProductCard } from '@/components/ui/ProductCard';
import { Search, PackageOpen } from 'lucide-react';

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['search-products', query],
    queryFn: async () => {
      if (!query.trim()) return { data: [], meta: { total: 0 } };
      const res = await apiClient.get(`/products?search=${encodeURIComponent(query.trim())}&limit=24`);
      return res.data;
    },
    enabled: !!query.trim(),
  });

  const products: Product[] = searchResults?.data || [];
  const total = searchResults?.meta?.total || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Search Bar Header */}
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-brand-text-primary">
          Search Handcrafted Goods
        </h1>
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 h-4 w-4 text-brand-text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by craft, material, artisan name, or city..."
            className="w-full h-12 pl-10 pr-4 rounded border border-brand-border bg-white text-sm text-brand-text-primary shadow-xs focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary"
          />
        </div>
        {query && (
          <p className="text-xs text-brand-text-secondary">
            Found <strong className="text-brand-text-primary">{total}</strong> result(s) for &ldquo;{query}&rdquo;
          </p>
        )}
      </div>

      {/* Results Grid */}
      {isLoading ? (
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
      ) : query ? (
        <div className="py-20 text-center flex flex-col items-center justify-center bg-white rounded border border-brand-border p-8">
          <PackageOpen className="h-12 w-12 text-brand-accent mb-3" />
          <h3 className="font-serif font-bold text-lg text-brand-text-primary">
            No crafts matched &ldquo;{query}&rdquo;
          </h3>
          <p className="text-xs text-brand-text-secondary max-w-sm mt-1">
            Try checking for spelling or searching broader materials such as &ldquo;terracotta&rdquo;, &ldquo;brass&rdquo;, or &ldquo;wood&rdquo;.
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-xs text-brand-text-muted">Loading Search...</div>}>
      <SearchResultsContent />
    </Suspense>
  );
}

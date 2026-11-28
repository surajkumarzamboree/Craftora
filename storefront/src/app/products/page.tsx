'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Product, Category } from '@/types/commerce';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/SearchInput';
import { Filter, SlidersHorizontal, PackageOpen } from 'lucide-react';

function CatalogContent() {
  const searchParams = useSearchParams();

  const [category, setCategory] = useState<string>(searchParams.get('category') || '');
  const [search, setSearch] = useState<string>(searchParams.get('search') || '');
  const [minPrice, setMinPrice] = useState<string>(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState<string>(searchParams.get('maxPrice') || '');
  const [inStock, setInStock] = useState<boolean>(searchParams.get('inStock') === '1');
  const [featured, setFeatured] = useState<boolean>(searchParams.get('featured') === '1');
  const [sortBy, setSortBy] = useState<string>(searchParams.get('sortBy') || 'newest');
  const [page, setPage] = useState<number>(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Categories for filter
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await apiClient.get('/categories');
      return res.data?.data || [];
    },
  });

  // Products query
  const { data: productData, isLoading } = useQuery({
    queryKey: ['catalog-products', page, category, search, minPrice, maxPrice, inStock, featured, sortBy],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '16');
      if (category) params.append('category', category);
      if (search) params.append('search', search);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (inStock) params.append('inStock', '1');
      if (featured) params.append('featured', '1');
      if (sortBy) params.append('sortBy', sortBy);

      const res = await apiClient.get(`/products?${params.toString()}`);
      return res.data;
    },
  });

  const products: Product[] = productData?.data || [];
  const meta = productData?.meta || { total: 0, total_pages: 1 };

  const handleClearFilters = () => {
    setCategory('');
    setSearch('');
    setMinPrice('');
    setMaxPrice('');
    setInStock(false);
    setFeatured(false);
    setSortBy('newest');
    setPage(1);
  };

  const hasActiveFilters = !!(category || search || minPrice || maxPrice || inStock || featured || sortBy !== 'newest');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Catalog Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-brand-border gap-4">
        <div>
          <nav className="text-xs text-brand-text-muted mb-1">
            <span>Home</span> / <span className="text-brand-text-primary font-medium">Handcrafted Catalog</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-brand-text-primary">
            Explore All Creations
          </h1>
          <p className="text-xs text-brand-text-secondary mt-1">
            Showing <strong className="text-brand-text-primary">{meta.total}</strong> authentic handcrafted items
          </p>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded border border-brand-border bg-white text-xs font-semibold text-brand-text-primary"
          >
            <Filter className="h-4 w-4" /> Filters {hasActiveFilters && '•'}
          </button>

          <div className="flex items-center gap-2">
            <label className="text-xs text-brand-text-secondary whitespace-nowrap">Sort By:</label>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded border border-brand-border bg-white px-3 py-1.5 text-xs text-brand-text-primary shadow-xs focus:border-brand-primary focus:outline-none"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
              <option value="featured">Featured First</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-8">
        {/* Desktop Filter Sidebar */}
        <aside className={`lg:block ${mobileFilterOpen ? 'block' : 'hidden'} space-y-6 lg:border-r lg:border-brand-border/60 lg:pr-8`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-primary flex items-center gap-1.5">
              <SlidersHorizontal className="h-4 w-4 text-brand-accent" /> Filter Crafts
            </h3>
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className="text-xs text-brand-accent hover:underline font-medium"
              >
                Reset All
              </button>
            )}
          </div>

          {/* Search inside catalog */}
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-brand-text-secondary">
              Search Keywords
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. Brass, Clay, Silk..."
              className="h-9 w-full rounded border border-brand-border bg-white px-3 text-xs text-brand-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-brand-text-secondary">
              Craft Category
            </label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              <label className="flex items-center gap-2 text-xs text-brand-text-primary cursor-pointer hover:text-brand-primary">
                <input
                  type="radio"
                  name="category"
                  checked={category === ''}
                  onChange={() => {
                    setCategory('');
                    setPage(1);
                  }}
                  className="text-brand-primary focus:ring-brand-primary"
                />
                <span>All Categories</span>
              </label>
              {categories?.map((cat) => (
                <label
                  key={cat.id}
                  className="flex items-center gap-2 text-xs text-brand-text-primary cursor-pointer hover:text-brand-primary"
                >
                  <input
                    type="radio"
                    name="category"
                    checked={category === cat.slug || category === cat.id.toString()}
                    onChange={() => {
                      setCategory(cat.slug);
                      setPage(1);
                    }}
                    className="text-brand-primary focus:ring-brand-primary"
                  />
                  <span>{cat.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2 pt-2 border-t border-brand-border/60">
            <label className="text-xs font-semibold uppercase tracking-wider text-brand-text-secondary">
              Price Range (INR ₹)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full rounded border border-brand-border bg-white px-2.5 text-xs text-brand-text-primary focus:border-brand-primary focus:outline-none"
              />
              <input
                type="number"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full rounded border border-brand-border bg-white px-2.5 text-xs text-brand-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Availability Toggles */}
          <div className="space-y-2 pt-2 border-t border-brand-border/60">
            <label className="flex items-center gap-2 text-xs text-brand-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => {
                  setInStock(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-brand-border text-brand-primary focus:ring-brand-primary"
              />
              <span>In Stock Only</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-brand-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => {
                  setFeatured(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-brand-border text-brand-primary focus:ring-brand-primary"
              />
              <span>Curator&apos;s Featured Only</span>
            </label>
          </div>
        </aside>

        {/* Products Grid Column */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {[...Array(6)].map((_, idx) => (
                <div key={idx} className="aspect-4/5 bg-brand-surface-muted animate-pulse rounded border border-brand-border" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {meta.total_pages > 1 && (
                <div className="mt-12 pt-6 border-t border-brand-border flex items-center justify-between text-xs">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="font-medium text-brand-text-primary">
                    Page {page} of {meta.total_pages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= meta.total_pages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="py-20 text-center flex flex-col items-center justify-center bg-white rounded border border-brand-border p-8">
              <PackageOpen className="h-12 w-12 text-brand-accent mb-3" />
              <h3 className="font-serif font-bold text-lg text-brand-text-primary">
                No Handmade Crafts Match Your Filters
              </h3>
              <p className="text-xs text-brand-text-secondary max-w-sm mt-1">
                Try clearing selected categories or price filters to explore the full artisan catalog.
              </p>
              {hasActiveFilters && (
                <Button variant="primary" size="sm" className="mt-4" onClick={handleClearFilters}>
                  Clear All Filters
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-xs text-brand-text-muted">Loading Catalog...</div>}>
      <CatalogContent />
    </Suspense>
  );
}

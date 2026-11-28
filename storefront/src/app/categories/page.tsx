'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Category } from '@/types/commerce';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function CategoriesPage() {
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['categories-all'],
    queryFn: async () => {
      const res = await apiClient.get('/categories');
      return res.data?.data || [];
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-accent">
          Artisan Disciplines
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-brand-text-primary mt-2">
          Handmade Craft Categories
        </h1>
        <p className="text-sm text-brand-text-secondary mt-2">
          Explore specialized craftsmanship traditions from ceramic kilns to handloom weaving colonies.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-44 rounded bg-brand-surface-muted animate-pulse border border-brand-border" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories?.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group p-6 rounded-lg border border-brand-border bg-white hover:border-brand-primary/50 transition-all shadow-xs hover:shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="h-12 w-12 rounded-full bg-brand-primary-soft text-brand-primary flex items-center justify-center font-serif font-bold text-lg mb-4 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                  {cat.name.charAt(0)}
                </div>
                <h3 className="text-xl font-serif font-bold text-brand-text-primary group-hover:text-brand-primary transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-brand-text-secondary mt-2 leading-relaxed">
                  {cat.description || 'Verified artisan crafts and master craftsmanship.'}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-brand-border/60 flex items-center justify-between text-xs font-semibold text-brand-primary">
                <span>Browse Products</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

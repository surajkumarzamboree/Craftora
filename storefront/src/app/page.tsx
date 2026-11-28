'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Product, Category } from '@/types/commerce';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { getMediaUrl } from '@/lib/utils';
import {
  ArrowRight,
  Sparkles,
  Heart,
  ShieldCheck,
  Store,
  Compass,
} from 'lucide-react';

export default function HomePage() {
  // 1. Categories query
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const res = await apiClient.get('/categories');
      return res.data?.data || [];
    },
  });

  // 2. Featured products query
  const { data: featuredProducts } = useQuery<Product[]>({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const res = await apiClient.get('/products/featured?limit=8');
      return res.data?.data || [];
    },
  });

  // 3. New arrivals query
  const { data: newArrivals } = useQuery<Product[]>({
    queryKey: ['new-arrivals'],
    queryFn: async () => {
      const res = await apiClient.get('/products?limit=8&sortBy=newest');
      return res.data?.data || [];
    },
  });

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* SECTION 1: EDITORIAL HERO */}
      <section className="relative bg-brand-warm-ivory border-b border-brand-border/60 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary-soft text-brand-primary text-xs font-semibold tracking-wide uppercase">
                <Sparkles className="h-3.5 w-3.5" /> Authentic Indian Artisanship
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-brand-text-primary leading-[1.15]">
                Made by hands. <br />
                <span className="italic font-normal text-brand-accent">Chosen by heart.</span>
              </h1>

              <p className="text-base sm:text-lg text-brand-text-secondary max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Discover genuine pottery, handloom textiles, brassware, and bespoke gifts created by master craftspeople across traditional artisan guilds.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link href="/products">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    Explore The Collection <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Button>
                </Link>
                <Link href="/categories">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Browse Categories
                  </Button>
                </Link>
              </div>
            </div>

            {/* Hero Visual Collage */}
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-4/5 rounded-lg border-2 border-brand-border bg-brand-surface-muted overflow-hidden shadow-lg">
                <img
                  src="http://localhost:8080/api/v1/media/products/terracotta-pitcher.webp"
                  alt="Master artisan hand-throwing ceramic pottery"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    // Fallback to elegant SVG placeholder
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/80 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                  <p className="text-xs uppercase tracking-widest text-brand-sand font-semibold">
                    Studio Feature
                  </p>
                  <p className="font-serif font-bold text-xl mt-1">Wheel-Thrown Terracotta</p>
                  <p className="text-xs text-white/80 mt-1">Jaipur Ceramic Guild</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SHOP BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent">
              Explore Guilds
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-brand-text-primary mt-1">
              Shop by Craft Tradition
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-xs font-semibold text-brand-primary hover:text-brand-primary-hover flex items-center gap-1 group"
          >
            <span>View All Categories</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories?.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group relative rounded border border-brand-border bg-white p-5 hover:border-brand-primary/40 transition-all shadow-xs hover:shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="h-10 w-10 rounded-full bg-brand-primary-soft text-brand-primary flex items-center justify-center font-serif font-bold text-sm mb-3 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                  {cat.name.charAt(0)}
                </div>
                <h3 className="font-serif font-bold text-base text-brand-text-primary group-hover:text-brand-primary transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-brand-text-secondary mt-1 line-clamp-2">
                  {cat.description || 'Authentic handmade crafts by certified artisans.'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-brand-border/60 flex items-center justify-between text-xs font-semibold text-brand-primary">
                <span>Explore Guild</span>
                <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 3: CURATED FEATURED PRODUCTS */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent">
                Curator&apos;s Selection
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-brand-text-primary mt-1">
                Featured Handmade Treasures
              </h2>
            </div>
            <Link
              href="/products?featured=1"
              className="text-xs font-semibold text-brand-primary hover:text-brand-primary-hover flex items-center gap-1 group"
            >
              <span>View All Featured</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 4: EDITORIAL CRAFTSMANSHIP FEATURE */}
      <section className="bg-brand-primary text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-sand">
                Living Traditions
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white leading-tight">
                Every piece has a story. <br />
                Every touch carries a legacy.
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                In an era of mass-manufactured uniformity, Craftora stands for the beauty of human imperfection. Each vessel thrown on a potter&apos;s wheel, each brass idol sand-cast by hand, and each textile spun on a wooden loom represents centuries of passed-down cultural knowledge.
              </p>
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-white/10 text-xs">
                <div>
                  <h4 className="font-bold text-brand-sand text-base">Direct to Artisan</h4>
                  <p className="text-white/70 mt-1">Transparent platform fees connect buyers directly to regional workshop studios.</p>
                </div>
                <div>
                  <h4 className="font-bold text-brand-sand text-base">Protected Crafts</h4>
                  <p className="text-white/70 mt-1">Curated moderation ensures no factory-produced imitations enter the catalog.</p>
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-lg p-8 space-y-6">
              <h3 className="font-serif font-bold text-xl text-white">Our Heritage Pledge</h3>
              <ul className="space-y-4 text-xs text-white/80">
                <li className="flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-brand-sand shrink-0" />
                  <span><strong>100% Verified Artisans:</strong> Every seller submits workshop proof and craft techniques before public listing.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Heart className="h-5 w-5 text-brand-sand shrink-0" />
                  <span><strong>Preserving Rare Arts:</strong> Highlighting vulnerable traditions including Warli, Madhubani, Dhokra, and live-edge woodwork.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Store className="h-5 w-5 text-brand-sand shrink-0" />
                  <span><strong>Empowering Creators:</strong> Artisans set their own prices and manage their inventory directly.</span>
                </li>
              </ul>
              <div className="pt-2">
                <Link href="/about">
                  <Button variant="outline" className="w-full bg-transparent text-white border-white/30 hover:bg-white/10">
                    Read Our Full Philosophy
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: NEW ARRIVALS */}
      {newArrivals && newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent">
                Fresh from the Studio
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-brand-text-primary mt-1">
                Recently Added Handmade Goods
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold text-brand-primary hover:text-brand-primary-hover flex items-center gap-1 group"
            >
              <span>Explore All Products</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

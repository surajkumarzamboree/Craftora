import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Sparkles, Heart, ShieldCheck, Store, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Header Hero */}
      <section className="bg-brand-warm-ivory border-b border-brand-border py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-accent">
            Academic Project BCA BCSP-064
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-brand-text-primary">
            About Craftora
          </h1>
          <p className="text-base sm:text-lg text-brand-text-secondary leading-relaxed max-w-2xl mx-auto">
            A Web-Based Handmade Products Selling Platform designed to preserve traditional crafts and give independent Indian artisans direct access to conscious buyers.
          </p>
        </div>
      </section>

      {/* Heritage & Mission */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-primary">
              Our Vision
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-brand-text-primary">
              Bridging Ancient Heritage with Modern Commerce
            </h2>
            <p className="text-sm text-brand-text-secondary leading-relaxed">
              India boasts over 3,000 distinct craft disciplines, from the terracotta kilns of Rajasthan and the brass sand-casting workshops of Moradabad to the handloom colonies of Bengal. However, artisans often struggle with market access, middleman commissions, and digital barriers.
            </p>
            <p className="text-sm text-brand-text-secondary leading-relaxed">
              Craftora was conceived to provide a decentralized, transparent platform where verified artisans manage their own inventory, receive fair compensation, and tell their authentic workshop stories.
            </p>
          </div>

          <div className="p-8 rounded-lg border border-brand-border bg-white shadow-xs space-y-6">
            <h3 className="font-serif font-bold text-xl text-brand-text-primary">
              The 3 Pillars of Craftora
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-brand-accent shrink-0" />
                <div>
                  <h4 className="font-bold text-brand-text-primary">Authentic Handcrafting</h4>
                  <p className="text-brand-text-secondary mt-0.5">Every product undergoes curation verification to ensure true handmade origins.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Heart className="h-5 w-5 text-brand-accent shrink-0" />
                <div>
                  <h4 className="font-bold text-brand-text-primary">Direct Artisan Prosperity</h4>
                  <p className="text-brand-text-secondary mt-0.5">Transparent 10% platform facilitation fee ensures artisans receive 90% of earnings.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-brand-accent shrink-0" />
                <div>
                  <h4 className="font-bold text-brand-text-primary">Multi-Seller Fulfillment</h4>
                  <p className="text-brand-text-secondary mt-0.5">Orders with products from multiple artisans are fulfilled independently by each workshop.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="rounded-xl bg-brand-primary text-white p-8 sm:p-12 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold">
            Are You a Traditional Craftsperson or Studio?
          </h2>
          <p className="text-xs sm:text-sm text-white/80 max-w-xl mx-auto">
            Join the Craftora Artisan Guild. List your handcrafted products, connect with customers nationwide, and receive weekly bank settlements.
          </p>
          <div className="pt-2">
            <a
              href="http://localhost:4001/register"
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="accent" size="lg">
                <Store className="h-4 w-4 mr-2" /> Apply to Open a Workshop
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

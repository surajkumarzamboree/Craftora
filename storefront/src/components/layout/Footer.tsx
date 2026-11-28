import React from 'react';
import Link from 'next/link';
import { Store, Heart, ShieldCheck, Truck, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-brand-primary text-white pt-16 pb-12 border-t border-brand-border/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Marketplace Guarantees Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-white/10 text-white/90">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-brand-sand shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">Authentic Handmade</h4>
              <p className="text-xs text-white/70 mt-1">Every craft is human-made and verified by our curation team.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Heart className="h-5 w-5 text-brand-sand shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">Direct Artisan Support</h4>
              <p className="text-xs text-white/70 mt-1">90% of proceeds go directly to local creators and small studios.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-brand-sand shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">Secure Packaging & Delivery</h4>
              <p className="text-xs text-white/70 mt-1">Eco-friendly protective packing directly from the artisan workshop.</p>
            </div>
          </div>
        </div>

        {/* Footer Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 text-xs">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="h-7 w-7 rounded bg-brand-sand text-brand-primary font-serif font-bold text-base flex items-center justify-center">
                C
              </span>
              <span className="font-serif font-bold text-lg text-white tracking-tight">Craftora</span>
            </div>
            <p className="text-white/70 leading-relaxed pr-4">
              An online marketplace dedicated to preserving traditional craft traditions and connecting independent artisans with conscious patrons.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-brand-sand uppercase tracking-wider mb-4">Discover Crafts</h4>
            <ul className="space-y-2.5 text-white/80">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  Shop All Crafts
                </Link>
              </li>
              <li>
                <Link href="/categories/pottery-and-ceramics" className="hover:text-white transition-colors">
                  Studio Ceramics & Pottery
                </Link>
              </li>
              <li>
                <Link href="/categories/handmade-jewellery" className="hover:text-white transition-colors">
                  Artisanal Jewellery
                </Link>
              </li>
              <li>
                <Link href="/categories/home-decor" className="hover:text-white transition-colors">
                  Handcrafted Home Décor
                </Link>
              </li>
              <li>
                <Link href="/categories/textiles-and-embroidery" className="hover:text-white transition-colors">
                  Handloom Textiles
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-brand-sand uppercase tracking-wider mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-white/80">
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-white transition-colors">
                  Track My Orders
                </Link>
              </li>
              <li>
                <Link href="/account/addresses" className="hover:text-white transition-colors">
                  Saved Delivery Addresses
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-brand-sand uppercase tracking-wider mb-4">Artisan Guild</h4>
            <p className="text-white/70 mb-3 leading-relaxed">
              Are you an artisan, weaver, potter, or jeweler? List your crafts on Craftora.
            </p>
            <a
              href="http://localhost:4001/register"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-brand-accent text-white font-semibold text-xs hover:bg-brand-accent-hover transition-colors shadow-xs"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Apply to Sell Crafts</span>
            </a>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/60 gap-4">
          <p>© {new Date().getFullYear()} Craftora Handmade Marketplace. BCA Academic Project (BCSP-064).</p>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-white transition-colors">
              About Project
            </Link>
            <span>•</span>
            <span>Made with Care for Indian Artisans</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

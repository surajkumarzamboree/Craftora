'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  User,
  Search,
  Menu,
  X,
  LogOut,
  Package,
  MapPin,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/context/authContext';
import { useCart } from '@/context/cartContext';

export function Header() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-brand-border/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded text-brand-text-primary hover:bg-brand-warm-ivory"
              aria-label="Open Navigation Menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Brand Logo / Wordmark */}
          <div className="flex-1 lg:flex-initial flex items-center justify-center lg:justify-start">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="h-9 w-9 rounded bg-brand-primary flex items-center justify-center text-white font-serif font-bold text-xl group-hover:bg-brand-primary-hover transition-colors">
                C
              </span>
              <div className="flex flex-col">
                <span className="font-serif font-bold text-2xl tracking-tight text-brand-text-primary leading-none">
                  Craftora
                </span>
                <span className="text-[10px] uppercase tracking-widest text-brand-accent font-medium mt-0.5">
                  Handmade Marketplace
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 ml-10">
            <Link
              href="/products"
              className="text-sm font-medium text-brand-text-secondary hover:text-brand-primary transition-colors"
            >
              Shop All
            </Link>
            <Link
              href="/categories"
              className="text-sm font-medium text-brand-text-secondary hover:text-brand-primary transition-colors"
            >
              Categories
            </Link>
            <Link
              href="/products?featured=1"
              className="text-sm font-medium text-brand-text-secondary hover:text-brand-primary transition-colors"
            >
              Featured Crafts
            </Link>
            <Link
              href="/about"
              className="text-sm font-medium text-brand-text-secondary hover:text-brand-primary transition-colors"
            >
              Our Story
            </Link>
          </nav>

          {/* Right Header Controls (Search, Account, Bag) */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Search Toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 rounded text-brand-text-secondary hover:text-brand-primary hover:bg-brand-warm-ivory transition-colors"
              aria-label="Search Catalog"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Customer Account / Sign In */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded hover:bg-brand-warm-ivory text-brand-text-primary text-sm font-medium transition-colors"
                >
                  <div className="h-7 w-7 rounded-full bg-brand-primary-soft text-brand-primary flex items-center justify-center font-semibold text-xs">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:inline text-xs">{user?.name.split(' ')[0]}</span>
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded border border-brand-border bg-white shadow-lg py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-4 py-2 border-b border-brand-border text-xs">
                      <p className="font-semibold text-brand-text-primary truncate">{user?.name}</p>
                      <p className="text-brand-text-muted truncate">{user?.email}</p>
                    </div>
                    <Link
                      href="/account"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-brand-text-secondary hover:bg-brand-warm-ivory hover:text-brand-text-primary"
                    >
                      <User className="h-3.5 w-3.5" /> Account Overview
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-brand-text-secondary hover:bg-brand-warm-ivory hover:text-brand-text-primary"
                    >
                      <Package className="h-3.5 w-3.5" /> My Orders
                    </Link>
                    <Link
                      href="/account/addresses"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-brand-text-secondary hover:bg-brand-warm-ivory hover:text-brand-text-primary"
                    >
                      <MapPin className="h-3.5 w-3.5" /> Saved Addresses
                    </Link>
                    <Link
                      href="/account/settings"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-brand-text-secondary hover:bg-brand-warm-ivory hover:text-brand-text-primary"
                    >
                      <Settings className="h-3.5 w-3.5" /> Security & Profile
                    </Link>
                    <div className="border-t border-brand-border my-1" />
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-xs text-state-error hover:bg-state-error-soft"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-primary-hover px-3 py-1.5 rounded border border-brand-primary/30 hover:border-brand-primary transition-colors"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}

            {/* Shopping Bag Trigger */}
            <button
              onClick={openCart}
              className="relative p-2 rounded text-brand-text-secondary hover:text-brand-primary hover:bg-brand-warm-ivory transition-colors"
              aria-label="View Shopping Bag"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-brand-primary text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Input Bar */}
        {searchOpen && (
          <div className="py-3 border-t border-brand-border/60 animate-in slide-in-from-top-2 duration-150">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="absolute left-3.5 h-4 w-4 text-brand-text-muted" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search handmade pottery, brass diyas, handloom textiles..."
                className="w-full h-11 pl-10 pr-20 rounded border border-brand-border bg-brand-warm-ivory text-sm text-brand-text-primary placeholder:text-brand-text-muted focus:bg-white focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary transition-colors"
              />
              <button
                type="submit"
                className="absolute right-2 px-3 py-1.5 bg-brand-primary text-white text-xs font-semibold rounded hover:bg-brand-primary-hover transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-brand-border bg-white px-4 pt-3 pb-6 space-y-3">
          <Link
            href="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-brand-text-primary hover:text-brand-primary"
          >
            Shop All Products
          </Link>
          <Link
            href="/categories"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-brand-text-primary hover:text-brand-primary"
          >
            All Categories
          </Link>
          <Link
            href="/products?featured=1"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-brand-text-primary hover:text-brand-primary"
          >
            Featured Crafts
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-brand-text-primary hover:text-brand-primary"
          >
            Our Story & Heritage
          </Link>
          <div className="pt-2 border-t border-brand-border flex items-center justify-between text-xs">
            <a
              href="http://localhost:4001/register"
              target="_blank"
              rel="noreferrer"
              className="text-brand-accent font-semibold hover:underline"
            >
              Become a Craftora Artisan →
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

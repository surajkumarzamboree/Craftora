'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  TrendingUp,
  FileSpreadsheet,
  Store,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '@/context/authContext';
import { cn } from '@/lib/utils';
import { StatusBadge } from '../ui/StatusBadge';

const navigationItems = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'My Products', href: '/products', icon: Package },
  { name: 'Inventory', href: '/inventory', icon: Layers },
  { name: 'Orders', href: '/orders', icon: ShoppingBag },
  { name: 'Earnings', href: '/earnings', icon: TrendingUp },
  { name: 'Reports', href: '/reports', icon: FileSpreadsheet },
  { name: 'Shop Profile', href: '/shop', icon: Store },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, sellerProfile, logout } = useAuth();

  return (
    <aside className="w-64 shrink-0 border-r border-brand-border bg-brand-surface-muted flex flex-col justify-between h-screen sticky top-0">
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-brand-border gap-3">
          <div className="h-9 w-9 rounded-lg bg-brand-primary flex items-center justify-center text-white font-bold font-serif text-lg shadow-sm">
            C
          </div>
          <div>
            <span className="font-serif font-bold text-base text-brand-text-primary tracking-tight block leading-tight">
              Craftora
            </span>
            <span className="text-[11px] font-medium uppercase tracking-wider text-brand-accent block">
              Seller Studio
            </span>
          </div>
        </div>

        {/* Shop Quick Badge */}
        {sellerProfile && (
          <div className="p-4 mx-3 my-3 rounded border border-brand-border bg-white shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-brand-text-primary truncate max-w-[130px]">
                {sellerProfile.shop_name}
              </span>
              <StatusBadge status={sellerProfile.verification_status} size="sm" />
            </div>
            {sellerProfile.shop_slug && (
              <p className="text-[11px] text-brand-text-muted mt-0.5 truncate">
                shop/{sellerProfile.shop_slug}
              </p>
            )}
          </div>
        )}

        {/* Navigation Links */}
        <nav className="px-3 py-2 space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 text-sm font-medium rounded transition-colors',
                  isActive
                    ? 'bg-brand-primary text-white shadow-xs'
                    : 'text-brand-text-secondary hover:bg-[#EAE4D7] hover:text-brand-text-primary'
                )}
              >
                <Icon className={cn('h-4 w-4', isActive ? 'text-white' : 'text-brand-text-secondary')} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Footer & Logout */}
      <div className="p-3 border-t border-brand-border bg-brand-surface-muted/60">
        <div className="flex items-center justify-between px-2 py-2">
          <div className="truncate mr-2">
            <p className="text-xs font-semibold text-brand-text-primary truncate">{user?.name || 'Artisan'}</p>
            <p className="text-[11px] text-brand-text-muted truncate">{user?.email}</p>
          </div>
          <button
            onClick={() => logout()}
            title="Log Out"
            className="p-1.5 text-brand-text-muted hover:text-state-error rounded transition-colors hover:bg-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/brand/Logo';
import { useAuth } from '@/features/auth/authContext';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tags,
  Users,
  Store,
  CreditCard,
  BarChart3,
  ShieldCheck,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  className?: string;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'WORKSPACE',
    items: [
      { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Orders', href: '/orders', icon: ShoppingCart },
      { name: 'Products', href: '/products', icon: Package },
      { name: 'Categories', href: '/categories', icon: Tags },
    ],
  },
  {
    label: 'PEOPLE',
    items: [
      { name: 'Customers', href: '/customers', icon: Users },
      { name: 'Sellers', href: '/sellers', icon: Store },
    ],
  },
  {
    label: 'FINANCE',
    items: [
      { name: 'Payments', href: '/payments', icon: CreditCard },
      { name: 'Reports', href: '/reports', icon: BarChart3 },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { name: 'Audit Logs', href: '/audit-logs', icon: ShieldCheck },
      { name: 'Settings', href: '/settings', icon: Settings },
    ],
  },
];

export function Sidebar({ collapsed, onToggleCollapse, className }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside
      className={cn(
        'h-screen flex flex-col justify-between bg-brand-sidebar text-brand-sidebar-text transition-all duration-300 z-30 select-none border-r border-brand-sidebar-active/30',
        collapsed ? 'w-[72px]' : 'w-[248px]',
        className
      )}
    >
      {/* Top Brand Header */}
      <div>
        <div className="flex items-center justify-between h-16 px-4 border-b border-brand-sidebar-active/40">
          <Link href="/dashboard" className="flex items-center overflow-hidden">
            <Logo inverted collapsed={collapsed} />
          </Link>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden md:flex p-1.5 rounded-md text-brand-sidebar-muted hover:text-white hover:bg-brand-sidebar-active transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="p-3 space-y-6 overflow-y-auto max-h-[calc(100vh-140px)]">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <div className="px-3 text-[10px] font-semibold text-brand-sidebar-muted tracking-widest uppercase">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-brand-sidebar-active text-white'
                          : 'text-brand-sidebar-muted hover:bg-brand-sidebar-active/50 hover:text-white',
                        collapsed && 'justify-center px-0'
                      )}
                      title={collapsed ? item.name : undefined}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span>{item.name}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* User info & Logout */}
      <div className="p-3 border-t border-brand-sidebar-active/40 bg-brand-sidebar/80">
        <div
          className={cn(
            'flex items-center justify-between gap-2 p-2 rounded-md bg-brand-sidebar-active/30',
            collapsed && 'justify-center p-1'
          )}
        >
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="text-xs font-medium text-white truncate">
                {user?.name || 'Administrator'}
              </span>
              <span className="text-[11px] text-brand-sidebar-muted truncate">
                {user?.email || 'admin@craftora.test'}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            className="p-1.5 rounded-md text-brand-sidebar-muted hover:text-white hover:bg-state-error/40 transition-colors"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/features/auth/authContext';
import { Menu, ChevronRight, UserCircle, ExternalLink } from 'lucide-react';

interface TopHeaderProps {
  onOpenMobileSidebar: () => void;
}

export function TopHeader({ onOpenMobileSidebar }: TopHeaderProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  // Generate clean breadcrumbs
  const pathParts = pathname.split('/').filter(Boolean);
  const breadcrumbs = pathParts.map((part, index) => {
    const href = '/' + pathParts.slice(0, index + 1).join('/');
    const title = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ');
    const isLast = index === pathParts.length - 1;
    return { title, href, isLast };
  });

  return (
    <header className="h-16 bg-white border-b border-brand-neutral-border px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 rounded-md text-brand-text-secondary hover:bg-brand-surface-muted"
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Open navigation menu</span>
        </button>

        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-1.5 text-xs text-brand-text-secondary">
          <Link href="/dashboard" className="hover:text-brand-text-primary">
            Home
          </Link>
          {breadcrumbs.map((crumb) => (
            <React.Fragment key={crumb.href}>
              <ChevronRight className="h-3.5 w-3.5 text-brand-text-secondary/50" />
              {crumb.isLast ? (
                <span className="font-semibold text-brand-text-primary">{crumb.title}</span>
              ) : (
                <Link href={crumb.href} className="hover:text-brand-text-primary">
                  {crumb.title}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right Tools & Admin Profile Menu */}
      <div className="flex items-center gap-4">
        {/* Environment Badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-surface-muted text-[11px] font-medium text-brand-text-secondary border border-brand-neutral-border">
          <span className="h-2 w-2 rounded-full bg-state-success" />
          <span>API 8080 &bull; MySQL 8.4</span>
        </div>

        {/* Admin Link */}
        <Link
          href="/settings"
          className="flex items-center gap-2 text-xs font-medium text-brand-text-primary hover:text-brand-primary transition-colors py-1 px-2 rounded-md hover:bg-brand-surface-muted"
        >
          <UserCircle className="h-5 w-5 text-brand-primary" />
          <span className="hidden md:inline">{user?.name || 'Administrator'}</span>
        </Link>
      </div>
    </header>
  );
}

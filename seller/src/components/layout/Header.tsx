'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink, AlertCircle, Bell } from 'lucide-react';
import { useAuth } from '@/context/authContext';
import { StatusBadge } from '../ui/StatusBadge';

export function Header() {
  const { sellerProfile } = useAuth();

  return (
    <header className="h-16 border-b border-brand-border bg-white px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-3">
        <span className="text-xs uppercase tracking-wider font-semibold text-brand-text-secondary">
          Artisan Portal
        </span>
        {sellerProfile && (
          <div className="flex items-center gap-2 pl-3 border-l border-brand-border">
            <span className="text-sm font-medium text-brand-text-primary">
              {sellerProfile.shop_name}
            </span>
            <StatusBadge status={sellerProfile.verification_status} size="sm" />
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {sellerProfile?.verification_status === 'PENDING' && (
          <div className="hidden md:flex items-center gap-1.5 text-xs text-state-warning bg-state-warning-soft px-3 py-1 rounded border border-state-warning/30">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Verification pending: Product publishing is locked until approved.</span>
          </div>
        )}

        {sellerProfile?.verification_status === 'REJECTED' && (
          <div className="hidden md:flex items-center gap-1.5 text-xs text-state-error bg-state-error-soft px-3 py-1 rounded border border-state-error/30">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Application rejected: Please review feedback in your profile.</span>
          </div>
        )}

        {sellerProfile?.shop_slug && sellerProfile.verification_status === 'APPROVED' && (
          <a
            href={`http://localhost:4002/shops/${sellerProfile.shop_slug}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs font-medium text-brand-primary hover:text-brand-primary-hover hover:underline"
          >
            <span>View Public Shop</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </header>
  );
}

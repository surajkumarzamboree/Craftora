'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/authContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  Clock,
  CheckCircle,
  XCircle,
  AlertOctagon,
  ArrowRight,
  ExternalLink,
  Store,
  RefreshCw,
} from 'lucide-react';

export default function VerificationPage() {
  const { user, sellerProfile, refreshProfile, logout } = useAuth();
  const router = useRouter();

  const status = sellerProfile?.verification_status || 'PENDING';

  return (
    <div className="min-h-screen bg-brand-warm-ivory flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg mx-auto w-full">
        <div className="text-center mb-6">
          <div className="mx-auto h-12 w-12 rounded-xl bg-brand-primary flex items-center justify-center text-white shadow-md">
            <Store className="h-6 w-6 text-brand-surface" />
          </div>
          <h2 className="mt-3 text-2xl font-serif font-bold text-brand-text-primary">
            Artisan Verification Status
          </h2>
          <p className="text-xs text-brand-text-secondary mt-1">
            Shop: <span className="font-semibold text-brand-text-primary">{sellerProfile?.shop_name || 'Your Workshop'}</span>
          </p>
        </div>

        <Card className="p-8 shadow-sm border-brand-border">
          {status === 'PENDING' && (
            <div className="text-center space-y-4">
              <div className="mx-auto h-14 w-14 rounded-full bg-state-warning-soft flex items-center justify-center text-state-warning">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-brand-text-primary">
                Application Under Review
              </h3>
              <p className="text-xs text-brand-text-secondary leading-relaxed">
                Thank you for applying to Craftora. Our curation team is currently reviewing your craft portfolio and artisan details to ensure authentic handmade craftsmanship.
              </p>
              <div className="p-3 bg-brand-surface-muted rounded text-xs text-brand-text-muted text-left space-y-1 border border-brand-border">
                <p>• Review timeframe: Typically 24-48 business hours.</p>
                <p>• You can update your shop bio and profile while waiting.</p>
                <p>• Product listings and order fulfillment will unlock upon approval.</p>
              </div>
              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => refreshProfile()}
                >
                  <RefreshCw className="h-4 w-4 mr-1.5" /> Check Status
                </Button>
                <Link href="/shop" className="flex-1">
                  <Button variant="primary" className="w-full">
                    Edit Shop Profile
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {status === 'APPROVED' && (
            <div className="text-center space-y-4">
              <div className="mx-auto h-14 w-14 rounded-full bg-state-success-soft flex items-center justify-center text-state-success">
                <CheckCircle className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-brand-text-primary">
                Workshop Approved!
              </h3>
              <p className="text-xs text-brand-text-secondary leading-relaxed">
                Congratulations! Your artisan seller account is verified and fully operational. You may now create products, manage inventory, and fulfill customer orders.
              </p>
              <div className="pt-4">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => router.push('/dashboard')}
                >
                  Enter Seller Studio <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </div>
            </div>
          )}

          {status === 'REJECTED' && (
            <div className="text-center space-y-4">
              <div className="mx-auto h-14 w-14 rounded-full bg-state-error-soft flex items-center justify-center text-state-error">
                <XCircle className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-brand-text-primary">
                Application Needs Revision
              </h3>
              <p className="text-xs text-brand-text-secondary leading-relaxed">
                Our curation team was unable to approve your application with the current details provided.
              </p>
              {sellerProfile?.rejection_reason && (
                <div className="p-3 bg-state-error-soft/50 rounded border border-state-error/20 text-left">
                  <span className="text-[11px] font-semibold uppercase text-state-error block">
                    Curator Feedback:
                  </span>
                  <p className="text-xs text-brand-text-primary mt-1">
                    {sellerProfile.rejection_reason}
                  </p>
                </div>
              )}
              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                <Link href="/shop" className="flex-1">
                  <Button variant="primary" className="w-full">
                    Update Application Details
                  </Button>
                </Link>
                <Button variant="outline" className="flex-1" onClick={() => logout()}>
                  Log Out
                </Button>
              </div>
            </div>
          )}

          {status === 'SUSPENDED' && (
            <div className="text-center space-y-4">
              <div className="mx-auto h-14 w-14 rounded-full bg-state-error-soft flex items-center justify-center text-state-error">
                <AlertOctagon className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-brand-text-primary">
                Account Suspended
              </h3>
              <p className="text-xs text-brand-text-secondary leading-relaxed">
                Your artisan account has been suspended due to policy or compliance issues. Please contact Craftora support at <span className="font-semibold">support@craftora.in</span> for assistance.
              </p>
              <div className="pt-4">
                <Button variant="outline" className="w-full" onClick={() => logout()}>
                  Log Out
                </Button>
              </div>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-brand-border flex items-center justify-between text-xs text-brand-text-muted">
            <span>Signed in as {user?.email}</span>
            <button
              onClick={() => logout()}
              className="text-brand-text-secondary hover:text-state-error font-medium"
            >
              Sign out
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

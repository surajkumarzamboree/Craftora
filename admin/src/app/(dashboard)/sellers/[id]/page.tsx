'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sellersApi } from '@/features/sellers/sellersApi';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatDate, formatCurrency } from '@/lib/utils';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Building2,
  CreditCard,
  Package,
  ShoppingCart,
  AlertCircle,
  UserCheck,
  UserX,
} from 'lucide-react';
import { toast } from 'sonner';

export default function SellerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const sellerId = Number(params.id);

  const [activeTab, setActiveTab] = useState<'profile' | 'products' | 'orders'>('profile');
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('Verification documents did not meet requirements.');
  const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);

  const { data: seller, isLoading, error } = useQuery({
    queryKey: ['admin-seller-detail', sellerId],
    queryFn: () => sellersApi.getById(sellerId),
    enabled: !isNaN(sellerId),
  });

  const { data: sellerProducts } = useQuery({
    queryKey: ['admin-seller-products', sellerId],
    queryFn: () => sellersApi.getSellerProducts(sellerId),
    enabled: activeTab === 'products' && !isNaN(sellerId),
  });

  const { data: sellerOrders } = useQuery({
    queryKey: ['admin-seller-orders', sellerId],
    queryFn: () => sellersApi.getSellerOrders(sellerId),
    enabled: activeTab === 'orders' && !isNaN(sellerId),
  });

  const approveMutation = useMutation({
    mutationFn: () => sellersApi.approve(sellerId),
    onSuccess: (updated) => {
      toast.success(`Artisan shop "${updated.store_name}" approved successfully.`);
      queryClient.invalidateQueries({ queryKey: ['admin-seller-detail', sellerId] });
      queryClient.invalidateQueries({ queryKey: ['admin-sellers'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err: any) => toast.error(err.message || 'Failed to approve seller.'),
  });

  const rejectMutation = useMutation({
    mutationFn: (reason: string) => sellersApi.reject(sellerId, reason),
    onSuccess: (updated) => {
      toast.success(`Artisan shop "${updated.store_name}" rejected.`);
      queryClient.invalidateQueries({ queryKey: ['admin-seller-detail', sellerId] });
      queryClient.invalidateQueries({ queryKey: ['admin-sellers'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setRejectDialogOpen(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to reject seller.'),
  });

  const statusMutation = useMutation({
    mutationFn: (nextStatus: 'ACTIVE' | 'SUSPENDED') =>
      sellersApi.updateStatus(Number(seller?.user_id), nextStatus),
    onSuccess: (updated) => {
      toast.success(`Seller account status updated.`);
      queryClient.invalidateQueries({ queryKey: ['admin-seller-detail', sellerId] });
      queryClient.invalidateQueries({ queryKey: ['admin-sellers'] });
      setSuspendDialogOpen(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update account status.'),
  });

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-brand-text-secondary">
        Loading seller details...
      </div>
    );
  }

  if (error || !seller) {
    return (
      <div className="p-8 text-center text-xs text-state-error">
        Seller profile not found.
      </div>
    );
  }

  const isPending = seller.verification_status === 'PENDING';
  const isSuspended = (seller.user_status || seller.user?.status) === 'SUSPENDED';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-brand-neutral-border">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/sellers')}
            className="h-8 px-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-brand-text-primary">
                {seller.store_name}
              </h1>
              <StatusBadge type="seller" status={seller.verification_status} />
              <StatusBadge type="user" status={seller.user_status || seller.user?.status || 'ACTIVE'} />
            </div>
            <p className="text-xs text-brand-text-secondary mt-0.5">
              Owned by {seller.name || seller.user?.name} &bull; Member since{' '}
              {formatDate(seller.created_at)}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {isPending && (
            <>
              <Button
                variant="default"
                size="sm"
                onClick={() => approveMutation.mutate()}
                isLoading={approveMutation.isPending}
                className="gap-1.5 h-8 text-xs bg-state-success hover:bg-state-success/90"
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve Artisan
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setRejectDialogOpen(true)}
                className="gap-1.5 h-8 text-xs"
              >
                <XCircle className="h-4 w-4" />
                Reject
              </Button>
            </>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setSuspendDialogOpen(true)}
            className={`h-8 text-xs gap-1.5 ${
              isSuspended
                ? 'text-state-success hover:bg-state-success-soft'
                : 'text-state-error hover:bg-state-error-soft'
            }`}
          >
            {isSuspended ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
            {isSuspended ? 'Reactivate Account' : 'Suspend Account'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-brand-neutral-border pb-1">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            activeTab === 'profile'
              ? 'bg-brand-primary text-white'
              : 'text-brand-text-secondary hover:bg-brand-surface-muted'
          }`}
        >
          Artisan Profile & KYC
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            activeTab === 'products'
              ? 'bg-brand-primary text-white'
              : 'text-brand-text-secondary hover:bg-brand-surface-muted'
          }`}
        >
          Products Catalog ({seller.products_count ?? 0})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            activeTab === 'orders'
              ? 'bg-brand-primary text-white'
              : 'text-brand-text-secondary hover:bg-brand-surface-muted'
          }`}
        >
          Fulfillment Orders
        </button>
      </div>

      {/* Profile & KYC Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Shop Information */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center gap-2">
              <Building2 className="h-4 w-4 text-brand-primary" />
              <CardTitle>Shop & Artisan Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Store Name</span>
                <span className="font-semibold text-brand-text-primary">{seller.store_name}</span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Owner / Contact</span>
                <span className="font-medium text-brand-text-primary">
                  {seller.name || seller.user?.name} ({seller.email || seller.user?.email})
                </span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Phone Number</span>
                <span className="font-medium text-brand-text-primary">{seller.phone || '—'}</span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Business Address</span>
                <span className="font-medium text-brand-text-primary text-right max-w-xs">
                  {seller.business_address || 'Not provided'}
                </span>
              </div>
              <div className="pt-1">
                <span className="text-brand-text-secondary block mb-1">Store Description</span>
                <p className="p-2.5 rounded bg-brand-surface-muted text-brand-text-primary">
                  {seller.store_description || 'No store description provided.'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Tax & Banking Details */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center gap-2">
              <CreditCard className="h-4 w-4 text-brand-primary" />
              <CardTitle>Tax & Payout Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">PAN Number</span>
                <span className="font-semibold text-brand-text-primary font-mono uppercase">
                  {seller.pan_number || 'Not provided'}
                </span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">GSTIN Number</span>
                <span className="font-semibold text-brand-text-primary font-mono uppercase">
                  {seller.gst_number || 'Not provided'}
                </span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Bank Name</span>
                <span className="font-medium text-brand-text-primary">{seller.bank_name || '—'}</span>
              </div>
              <div className="flex justify-between border-b border-brand-neutral-border pb-2">
                <span className="text-brand-text-secondary">Account Number</span>
                <span className="font-medium text-brand-text-primary font-mono">
                  {seller.bank_account_number ? `••••${seller.bank_account_number.slice(-4)}` : '—'}
                </span>
              </div>
              <div className="flex justify-between pb-1">
                <span className="text-brand-text-secondary">IFSC Code</span>
                <span className="font-medium text-brand-text-primary font-mono uppercase">
                  {seller.bank_ifsc || '—'}
                </span>
              </div>

              {seller.rejection_reason && (
                <div className="mt-4 p-3 rounded-lg bg-state-error-soft text-state-error border border-state-error/20">
                  <span className="font-semibold block mb-0.5">Previous Rejection Reason:</span>
                  <p>{seller.rejection_reason}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Catalog Status</TableHead>
              <TableHead>Moderation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sellerProducts?.data && sellerProducts.data.length > 0 ? (
              sellerProducts.data.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium text-brand-text-primary">{p.name}</TableCell>
                  <TableCell className="text-xs text-brand-text-secondary font-mono">{p.sku}</TableCell>
                  <TableCell className="text-xs font-semibold tabular-nums">
                    {formatCurrency(p.price)}
                  </TableCell>
                  <TableCell className="text-xs tabular-nums">{p.stock_quantity}</TableCell>
                  <TableCell>
                    <StatusBadge type="product_status" status={p.status} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge type="product_moderation" status={p.moderation_status} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-28 text-center text-xs text-brand-text-secondary">
                  No products published by this artisan yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item / Product</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Subtotal</TableHead>
              <TableHead>Fulfillment State</TableHead>
              <TableHead>Tracking Code</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sellerOrders?.data && sellerOrders.data.length > 0 ? (
              sellerOrders.data.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-brand-text-primary">{item.product_name}</TableCell>
                  <TableCell className="text-xs tabular-nums">{item.quantity}</TableCell>
                  <TableCell className="text-xs font-semibold tabular-nums">
                    {formatCurrency(item.subtotal)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge type="order" status={item.fulfillment_status} />
                  </TableCell>
                  <TableCell className="text-xs text-brand-text-secondary font-mono">
                    {item.tracking_number || 'None'}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-28 text-center text-xs text-brand-text-secondary">
                  No order items assigned to this artisan yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {/* Reject Dialog */}
      {rejectDialogOpen && (
        <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-state-error">
                <AlertCircle className="h-5 w-5" />
                Reject Seller Application
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-xs">
              <p className="text-brand-text-secondary">
                Please provide an explanatory reason for rejecting {seller.store_name}.
              </p>
              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Rejection Reason *
                </label>
                <textarea
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full rounded-md border border-brand-neutral-border p-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRejectDialogOpen(false)}
                disabled={rejectMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={!rejectReason.trim() || rejectMutation.isPending}
                isLoading={rejectMutation.isPending}
                onClick={() => rejectMutation.mutate(rejectReason.trim())}
              >
                Confirm Rejection
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Suspend Confirmation Dialog */}
      {suspendDialogOpen && (
        <ConfirmDialog
          isOpen={suspendDialogOpen}
          onClose={() => setSuspendDialogOpen(false)}
          onConfirm={() =>
            statusMutation.mutate(isSuspended ? 'ACTIVE' : 'SUSPENDED')
          }
          title={isSuspended ? 'Reactivate Seller Account' : 'Suspend Seller Account'}
          description={
            isSuspended
              ? `Are you sure you want to restore active status for ${seller.store_name}?`
              : `Are you sure you want to suspend ${seller.store_name}? The artisan will be prevented from managing products or fulfilling orders until reactivated.`
          }
          confirmLabel={isSuspended ? 'Reactivate' : 'Suspend Account'}
          isDestructive={!isSuspended}
          isLoading={statusMutation.isPending}
        />
      )}
    </div>
  );
}

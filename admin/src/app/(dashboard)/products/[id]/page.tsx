'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '@/features/products/productsApi';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatDate, formatCurrency, resolveMediaUrl } from '@/lib/utils';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Star,
  Package,
  Layers,
  Sparkles,
  AlertCircle,
  Eye,
  EyeOff,
  ImageIcon,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const productId = Number(params.id);

  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('Photos or craft descriptions do not meet handmade standards.');
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['admin-product-detail', productId],
    queryFn: () => productsApi.getById(productId),
    enabled: !isNaN(productId),
  });

  const approveMutation = useMutation({
    mutationFn: () => productsApi.approve(productId),
    onSuccess: (updated) => {
      toast.success(`Product "${updated.name}" approved successfully.`);
      queryClient.invalidateQueries({ queryKey: ['admin-product-detail', productId] });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err: any) => toast.error(err.message || 'Failed to approve product.'),
  });

  const rejectMutation = useMutation({
    mutationFn: (reason: string) => productsApi.reject(productId, reason),
    onSuccess: (updated) => {
      toast.success(`Product "${updated.name}" rejected.`);
      queryClient.invalidateQueries({ queryKey: ['admin-product-detail', productId] });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setRejectDialogOpen(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to reject product.'),
  });

  const featuredMutation = useMutation({
    mutationFn: (isFeatured: boolean) => productsApi.toggleFeatured(productId, isFeatured),
    onSuccess: (updated) => {
      toast.success(
        updated.is_featured ? 'Marked as Featured on Storefront.' : 'Removed from Featured listings.'
      );
      queryClient.invalidateQueries({ queryKey: ['admin-product-detail', productId] });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    },
    onError: (err: any) => toast.error(err.message || 'Failed to toggle featured status.'),
  });

  const statusMutation = useMutation({
    mutationFn: (status: 'ACTIVE' | 'INACTIVE') => productsApi.updateStatus(productId, status),
    onSuccess: (updated) => {
      toast.success(`Product status changed to ${updated.status}.`);
      queryClient.invalidateQueries({ queryKey: ['admin-product-detail', productId] });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update product status.'),
  });

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-brand-text-secondary">
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-8 text-center text-xs text-state-error">
        Product not found.
      </div>
    );
  }

  const isPending = product.moderation_status === 'PENDING';
  const isActive = product.status === 'ACTIVE';
  const images = product.images && product.images.length > 0
    ? product.images.map((img) => resolveMediaUrl(img.image_path) || '')
    : product.primary_image
    ? [resolveMediaUrl(product.primary_image) || '']
    : [];

  return (
    <div className="space-y-6">
      {/* Header with Back & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-brand-neutral-border">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/products')}
            className="h-8 px-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-brand-text-primary">{product.name}</h1>
              <StatusBadge type="product_moderation" status={product.moderation_status} />
              <StatusBadge type="product_status" status={product.status} />
            </div>
            <p className="text-xs text-brand-text-secondary mt-0.5">
              SKU: <span className="font-mono">{product.sku}</span> &bull; By{' '}
              <span className="font-medium text-brand-text-primary">
                {product.seller_store_name || product.seller_name || 'Artisan Seller'}
              </span>
            </p>
          </div>
        </div>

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
                Approve Product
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
            onClick={() => featuredMutation.mutate(!product.is_featured)}
            isLoading={featuredMutation.isPending}
            className={`h-8 text-xs gap-1.5 ${
              product.is_featured
                ? 'text-brand-accent bg-brand-accent/10 hover:bg-brand-accent/20'
                : 'text-brand-text-secondary'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${product.is_featured ? 'fill-brand-accent' : ''}`} />
            {product.is_featured ? 'Featured on Storefront' : 'Mark as Featured'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => statusMutation.mutate(isActive ? 'INACTIVE' : 'ACTIVE')}
            isLoading={statusMutation.isPending}
            className="h-8 text-xs gap-1.5"
          >
            {isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {isActive ? 'Deactivate Listing' : 'Activate Listing'}
          </Button>
        </div>
      </div>

      {/* Main Grid: Gallery + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gallery Preview (1 Col) */}
        <div className="space-y-3">
          <Card className="overflow-hidden">
            <div className="aspect-square w-full bg-brand-surface-muted flex items-center justify-center relative">
              {images.length > 0 && images[activeImageIndex] ? (
                <img
                  src={images[activeImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-brand-text-secondary/60">
                  <ImageIcon className="h-12 w-12 mb-2 stroke-1" />
                  <span className="text-xs">No product photos uploaded</span>
                </div>
              )}
            </div>
          </Card>

          {images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`h-16 w-16 rounded-md overflow-hidden border-2 shrink-0 transition-colors ${
                    activeImageIndex === idx ? 'border-brand-primary' : 'border-brand-neutral-border'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Craft & Commercial Specs (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-accent" />
              <CardTitle>Artisan Product Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-3 rounded-lg bg-brand-surface-muted">
                <div>
                  <span className="text-brand-text-secondary block">Price</span>
                  <span className="text-base font-semibold text-brand-text-primary tabular-nums">
                    {formatCurrency(product.price)}
                  </span>
                </div>
                <div>
                  <span className="text-brand-text-secondary block">Inventory Stock</span>
                  <span
                    className={`text-base font-semibold tabular-nums ${
                      product.stock_quantity === 0
                        ? 'text-state-error'
                        : product.stock_quantity <= 5
                        ? 'text-state-warning'
                        : 'text-brand-text-primary'
                    }`}
                  >
                    {product.stock_quantity} units
                  </span>
                </div>
                <div>
                  <span className="text-brand-text-secondary block">Category</span>
                  <span className="text-sm font-semibold text-brand-text-primary">
                    {product.category_name || 'Unassigned'}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-brand-text-secondary font-medium block mb-1">
                  Product Description
                </span>
                <p className="p-3 rounded-md bg-white border border-brand-neutral-border text-brand-text-primary leading-relaxed whitespace-pre-wrap">
                  {product.description || 'No detailed description provided by the artisan.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-md border border-brand-neutral-border bg-white">
                  <span className="text-brand-text-secondary block mb-0.5">Craft Material</span>
                  <span className="font-semibold text-brand-text-primary">
                    {product.material || 'Artisan materials not specified'}
                  </span>
                </div>
                <div className="p-3 rounded-md border border-brand-neutral-border bg-white">
                  <span className="text-brand-text-secondary block mb-0.5">Dimensions</span>
                  <span className="font-semibold text-brand-text-primary">
                    {product.dimensions || '—'}
                  </span>
                </div>
                <div className="p-3 rounded-md border border-brand-neutral-border bg-white">
                  <span className="text-brand-text-secondary block mb-0.5">Weight</span>
                  <span className="font-semibold text-brand-text-primary">
                    {product.weight || '—'}
                  </span>
                </div>
                <div className="p-3 rounded-md border border-brand-neutral-border bg-white">
                  <span className="text-brand-text-secondary block mb-0.5">Care Instructions</span>
                  <span className="font-semibold text-brand-text-primary">
                    {product.care_instructions || 'Standard handmade item handling'}
                  </span>
                </div>
              </div>

              {product.moderation_notes && (
                <div className="mt-4 p-3 rounded-lg bg-state-error-soft text-state-error border border-state-error/20">
                  <span className="font-semibold block mb-0.5">Moderation Notes / Rejection Reason:</span>
                  <p>{product.moderation_notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reject Dialog */}
      {rejectDialogOpen && (
        <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-state-error">
                <AlertCircle className="h-5 w-5" />
                Reject Product Listing
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-xs">
              <p className="text-brand-text-secondary">
                Please provide moderation feedback for rejecting {product.name}.
              </p>
              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Reason / Feedback Note *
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
    </div>
  );
}

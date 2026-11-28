'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '@/features/products/productsApi';
import { categoriesApi } from '@/features/categories/categoriesApi';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatCurrency, formatDate, resolveMediaUrl } from '@/lib/utils';
import { Product } from '@/types';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  CheckCircle2,
  XCircle,
  Star,
  Package,
  Eye,
  AlertCircle,
  ImageIcon,
} from 'lucide-react';

const MODERATION_TABS = [
  { label: 'All Catalog', value: '' },
  { label: 'Pending Moderation', value: 'PENDING' },
  { label: 'Approved Products', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
];

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [moderationStatus, setModerationStatus] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);

  // Quick moderation states
  const [approveProduct, setApproveProduct] = useState<Product | null>(null);
  const [rejectProduct, setRejectProduct] = useState<Product | null>(null);
  const [rejectReason, setRejectReason] = useState('Product photos or craft descriptions did not meet marketplace quality standards.');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', search, moderationStatus, categoryId, page],
    queryFn: () =>
      productsApi.list({
        search,
        moderation_status: moderationStatus || undefined,
        category_id: categoryId || undefined,
        page,
        limit: 15,
      }),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['admin-categories-filter'],
    queryFn: () => categoriesApi.list('', 1, 100),
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => productsApi.approve(id),
    onSuccess: (updated) => {
      toast.success(`Product "${updated.name}" approved and active in catalog.`);
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setApproveProduct(null);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to approve product.'),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      productsApi.reject(id, reason),
    onSuccess: (updated) => {
      toast.success(`Product "${updated.name}" rejected.`);
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setRejectProduct(null);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to reject product.'),
  });

  const featuredMutation = useMutation({
    mutationFn: ({ id, isFeatured }: { id: number; isFeatured: boolean }) =>
      productsApi.toggleFeatured(id, isFeatured),
    onSuccess: (updated) => {
      toast.success(
        updated.is_featured
          ? `Product "${updated.name}" marked as Featured on Storefront.`
          : `Product "${updated.name}" removed from Featured.`
      );
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update featured flag.'),
  });

  const products = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 15 };
  const categories = categoriesData?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Catalog & Moderation"
        description="Inspect handmade merchandise, verify craft authenticity, moderate seller listings, and manage homepage features."
      />

      {/* Filter Tabs & Search Controls */}
      <div className="space-y-3 bg-white p-4 rounded-lg border border-brand-neutral-border">
        {/* Moderation Status Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-brand-neutral-border pb-3">
          {MODERATION_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setModerationStatus(tab.value);
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                moderationStatus === tab.value
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-brand-text-secondary hover:text-brand-text-primary hover:bg-brand-surface-muted'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <SearchInput
              placeholder="Search by product title or SKU..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              onClear={() => {
                setSearch('');
                setPage(1);
              }}
              className="w-full sm:w-80"
            />

            <Select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-56 text-xs h-9"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="text-xs text-brand-text-secondary text-right w-full sm:w-auto">
            Catalog count:{' '}
            <span className="font-semibold text-brand-text-primary tabular-nums">{meta.total}</span>
          </div>
        </div>
      </div>

      {/* Products Data Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Artisan / Store</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead>Moderation</TableHead>
            <TableHead>Featured</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-xs text-brand-text-secondary">
                Loading products...
              </TableCell>
            </TableRow>
          ) : products.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-xs text-brand-text-secondary">
                No products found matching your search and filter criteria.
              </TableCell>
            </TableRow>
          ) : (
            products.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-brand-surface-muted border border-brand-neutral-border overflow-hidden shrink-0 flex items-center justify-center">
                      {p.primary_image ? (
                        <img
                          src={resolveMediaUrl(p.primary_image) || ''}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="h-4 w-4 text-brand-text-secondary/60" />
                      )}
                    </div>
                    <div className="flex flex-col max-w-xs">
                      <Link
                        href={`/products/${p.id}`}
                        className="font-semibold text-brand-primary hover:underline truncate"
                      >
                        {p.name}
                      </Link>
                      <span className="text-xs text-brand-text-secondary font-mono">
                        {p.sku} &bull; {p.category_name || 'Uncategorized'}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-xs font-medium text-brand-text-primary">
                  {p.seller_store_name || p.seller_name || 'Independent Artisan'}
                </TableCell>
                <TableCell className="text-xs font-semibold tabular-nums text-brand-text-primary">
                  {formatCurrency(p.price)}
                </TableCell>
                <TableCell>
                  <span
                    className={`text-xs tabular-nums font-medium ${
                      p.stock_quantity === 0
                        ? 'text-state-error font-semibold'
                        : p.stock_quantity <= 5
                        ? 'text-state-warning font-semibold'
                        : 'text-brand-text-primary'
                    }`}
                  >
                    {p.stock_quantity === 0 ? 'Out of stock' : `${p.stock_quantity} left`}
                  </span>
                </TableCell>
                <TableCell>
                  <StatusBadge type="product_moderation" status={p.moderation_status} />
                </TableCell>
                <TableCell>
                  <button
                    type="button"
                    onClick={() =>
                      featuredMutation.mutate({ id: p.id, isFeatured: !p.is_featured })
                    }
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                      p.is_featured
                        ? 'bg-brand-accent/15 text-brand-accent hover:bg-brand-accent/25'
                        : 'text-brand-text-secondary hover:text-brand-text-primary hover:bg-brand-surface-muted'
                    }`}
                    title={p.is_featured ? 'Click to unfeature' : 'Click to feature on storefront'}
                  >
                    <Star
                      className={`h-3 w-3 ${p.is_featured ? 'fill-brand-accent text-brand-accent' : ''}`}
                    />
                    <span>{p.is_featured ? 'Featured' : 'Standard'}</span>
                  </button>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {p.moderation_status === 'PENDING' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setApproveProduct(p)}
                          title="Approve Product"
                          className="h-8 px-2 text-state-success hover:bg-state-success-soft hover:text-state-success gap-1 text-xs"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Approve</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setRejectProduct(p);
                            setRejectReason(
                              'Product photos or craft descriptions did not meet marketplace quality standards.'
                            );
                          }}
                          title="Reject Product"
                          className="h-8 px-2 text-state-error hover:bg-state-error-soft hover:text-state-error gap-1 text-xs"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject</span>
                        </Button>
                      </>
                    )}

                    <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                      <Link href={`/products/${p.id}`}>Inspect</Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Pagination
        page={meta.page}
        total={meta.total}
        limit={meta.limit}
        onPageChange={(p) => setPage(p)}
      />

      {/* Approve Confirmation Dialog */}
      {approveProduct && (
        <ConfirmDialog
          isOpen={!!approveProduct}
          onClose={() => setApproveProduct(null)}
          onConfirm={() => approveMutation.mutate(approveProduct.id)}
          title="Approve Handmade Product"
          description={`Are you sure you want to approve "${approveProduct.name}"? It will immediately become ACTIVE and discoverable by customers on the Craftora marketplace.`}
          confirmLabel="Approve Product"
          isLoading={approveMutation.isPending}
        />
      )}

      {/* Reject Dialog with Required Reason */}
      {rejectProduct && (
        <Dialog open={!!rejectProduct} onOpenChange={() => setRejectProduct(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-state-error">
                <AlertCircle className="h-5 w-5" />
                Reject Product Submission
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-xs">
              <p className="text-brand-text-secondary">
                Please provide an explanatory reason for rejecting{' '}
                <span className="font-semibold text-brand-text-primary">
                  {rejectProduct.name}
                </span>
                . The artisan seller will receive this moderation feedback in their dashboard.
              </p>
              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Moderation Feedback Note *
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
                onClick={() => setRejectProduct(null)}
                disabled={rejectMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={!rejectReason.trim() || rejectMutation.isPending}
                isLoading={rejectMutation.isPending}
                onClick={() =>
                  rejectMutation.mutate({
                    id: rejectProduct.id,
                    reason: rejectReason.trim(),
                  })
                }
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

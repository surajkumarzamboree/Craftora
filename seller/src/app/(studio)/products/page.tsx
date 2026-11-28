'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Product, Category } from '@/types/product';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/SearchInput';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Pagination } from '@/components/ui/Pagination';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, getMediaUrl } from '@/lib/utils';
import { toast } from 'sonner';
import {
  PlusCircle,
  Edit,
  Trash2,
  Send,
  Eye,
  AlertCircle,
  CheckCircle2,
  Package,
} from 'lucide-react';

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [deleteProductTarget, setDeleteProductTarget] = useState<Product | null>(null);

  // Fetch categories for filtering
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await apiClient.get('/categories');
      return res.data?.data || [];
    },
  });

  // Fetch seller products
  const { data: productData, isLoading } = useQuery({
    queryKey: ['seller-products', page, search, statusFilter, categoryFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '15');
      if (search) params.append('search', search);
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (categoryFilter !== 'ALL') params.append('category_id', categoryFilter);

      const res = await apiClient.get(`/seller/products?${params.toString()}`);
      return res.data;
    },
  });

  const products: Product[] = productData?.data || [];
  const meta = productData?.meta || { total: 0, total_pages: 1 };

  // Submit for Review Mutation
  const submitReviewMutation = useMutation({
    mutationFn: async (productId: number) => {
      const res = await apiClient.post(`/seller/products/${productId}/submit-review`);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Product submitted for administrator review!');
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Failed to submit product for review');
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (productId: number) => {
      await apiClient.delete(`/seller/products/${productId}`);
    },
    onSuccess: () => {
      toast.success('Product deleted successfully');
      setDeleteProductTarget(null);
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Failed to delete product');
    },
  });

  // Toggle Status Mutation
  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, newStatus }: { id: number; newStatus: 'ACTIVE' | 'INACTIVE' }) => {
      const res = await apiClient.patch(`/seller/products/${id}/status`, { status: newStatus });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Product visibility updated');
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Failed to update status');
    },
  });

  const statusTabs = [
    { label: 'All', value: 'ALL' },
    { label: 'Approved', value: 'APPROVED' },
    { label: 'Under Review', value: 'PENDING' },
    { label: 'Drafts', value: 'DRAFT' },
    { label: 'Needs Revision', value: 'REJECTED' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Catalog"
        description="Create, edit, curate, and submit your handmade goods for platform moderation."
        action={
          <Link href="/products/new">
            <Button variant="primary" size="sm">
              <PlusCircle className="h-4 w-4 mr-1.5" /> Add New Craft
            </Button>
          </Link>
        }
      />

      {/* Filter Bar & Tabs */}
      <Card className="p-4 space-y-4">
        {/* Status Tabs */}
        <div className="flex border-b border-brand-border overflow-x-auto gap-2">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`pb-2.5 px-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${
                statusFilter === tab.value
                  ? 'border-brand-primary text-brand-primary'
                  : 'border-transparent text-brand-text-muted hover:text-brand-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row items-center gap-3 justify-between">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by title, SKU, description..."
            className="w-full sm:max-w-xs"
          />

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <label className="text-xs text-brand-text-secondary whitespace-nowrap">Category:</label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded border border-brand-border bg-white px-3 py-1 text-xs text-brand-text-primary shadow-xs focus:border-brand-primary focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id.toString()}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Products Table */}
      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-xs text-brand-text-muted">Loading products...</div>
        ) : products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-border bg-brand-surface-muted text-brand-text-secondary uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Craft Product</th>
                  <th className="py-3 px-3 font-semibold">SKU</th>
                  <th className="py-3 px-3 font-semibold">Category</th>
                  <th className="py-3 px-3 font-semibold">Price</th>
                  <th className="py-3 px-3 font-semibold">Stock</th>
                  <th className="py-3 px-3 font-semibold">Moderation</th>
                  <th className="py-3 px-3 font-semibold">Visibility</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border text-brand-text-primary">
                {products.map((product) => {
                  const isModerated = product.moderation_status === 'APPROVED';
                  const canSubmitReview =
                    product.moderation_status === 'DRAFT' ||
                    product.moderation_status === 'REJECTED';

                  return (
                    <tr key={product.id} className="hover:bg-brand-surface-muted/30 transition-colors">
                      {/* Product Thumbnail & Name */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded border border-brand-border bg-brand-surface-muted overflow-hidden shrink-0">
                            {product.primary_image ? (
                              <img
                                src={getMediaUrl(product.primary_image)}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-brand-text-muted">
                                <Package className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="font-semibold text-brand-text-primary block line-clamp-1">
                              {product.name}
                            </span>
                            <span className="text-[11px] text-brand-text-muted">
                              ID: #{product.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* SKU */}
                      <td className="py-3 px-3 font-mono text-brand-text-secondary">
                        {product.sku}
                      </td>

                      {/* Category */}
                      <td className="py-3 px-3 text-brand-text-secondary">
                        {product.category_name || 'Handmade'}
                      </td>

                      {/* Price */}
                      <td className="py-3 px-3">
                        <span className="font-semibold tabular-nums">
                          {formatCurrency(product.sale_price || product.price)}
                        </span>
                        {product.sale_price && (
                          <span className="block text-[10px] text-brand-text-muted line-through tabular-nums">
                            {formatCurrency(product.price)}
                          </span>
                        )}
                      </td>

                      {/* Stock */}
                      <td className="py-3 px-3">
                        <span
                          className={`font-semibold tabular-nums ${
                            product.stock_quantity <= 5
                              ? 'text-state-warning'
                              : 'text-brand-text-primary'
                          }`}
                        >
                          {product.stock_quantity}
                        </span>
                        {product.stock_quantity <= 5 && (
                          <span className="block text-[10px] text-state-warning font-medium">
                            Low stock
                          </span>
                        )}
                      </td>

                      {/* Moderation Status */}
                      <td className="py-3 px-3">
                        <StatusBadge status={product.moderation_status} />
                        {product.rejection_reason && (
                          <span
                            title={product.rejection_reason}
                            className="block text-[10px] text-state-error truncate max-w-[120px] mt-0.5"
                          >
                            Reason: {product.rejection_reason}
                          </span>
                        )}
                      </td>

                      {/* Visibility Toggle */}
                      <td className="py-3 px-3">
                        {isModerated ? (
                          <button
                            type="button"
                            onClick={() =>
                              toggleStatusMutation.mutate({
                                id: product.id,
                                newStatus: product.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                              })
                            }
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold tracking-wider uppercase transition-colors ${
                              product.status === 'ACTIVE'
                                ? 'bg-state-success-soft text-state-success hover:bg-state-error-soft hover:text-state-error'
                                : 'bg-brand-surface-muted text-brand-text-muted hover:bg-state-success-soft hover:text-state-success'
                            }`}
                          >
                            {product.status}
                          </button>
                        ) : (
                          <span className="text-[11px] text-brand-text-muted italic">
                            Awaiting approval
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {canSubmitReview && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 px-2 text-[11px] text-brand-accent border-brand-accent/40 hover:bg-brand-accent-soft"
                              title="Submit for Curator Review"
                              onClick={() => submitReviewMutation.mutate(product.id)}
                              isLoading={submitReviewMutation.isPending}
                            >
                              <Send className="h-3 w-3 mr-1" /> Submit
                            </Button>
                          )}

                          <Link href={`/products/${product.id}/edit`}>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Edit Product">
                              <Edit className="h-3.5 w-3.5 text-brand-text-secondary" />
                            </Button>
                          </Link>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 hover:text-state-error"
                            title="Delete Product"
                            onClick={() => setDeleteProductTarget(product)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No handcrafted products found"
            description="Start building your workshop catalog by creating your first product listing."
            actionLabel="Add Your First Craft"
            onAction={() => (window.location.href = '/products/new')}
          />
        )}

        {/* Pagination */}
        <div className="p-4 border-t border-brand-border">
          <Pagination
            currentPage={page}
            totalPages={meta.total_pages || 1}
            onPageChange={setPage}
            totalItems={meta.total}
            pageSize={15}
          />
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteProductTarget}
        title="Delete Handmade Listing?"
        description={`Are you sure you want to delete "${deleteProductTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Listing"
        variant="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteProductTarget && deleteMutation.mutate(deleteProductTarget.id)}
        onCancel={() => setDeleteProductTarget(null)}
      />
    </div>
  );
}

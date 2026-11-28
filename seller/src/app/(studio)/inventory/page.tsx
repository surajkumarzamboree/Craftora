'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Product } from '@/types/product';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/SearchInput';
import { Pagination } from '@/components/ui/Pagination';
import { formatCurrency, getMediaUrl } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Layers,
  AlertTriangle,
  CheckCircle2,
  PackageX,
  Plus,
  Minus,
  Save,
  Package,
} from 'lucide-react';

export default function InventoryPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [stockEdits, setStockEdits] = useState<Record<number, number>>({});

  const { data: productData, isLoading } = useQuery({
    queryKey: ['seller-inventory', page, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '20');
      if (search) params.append('search', search);

      const res = await apiClient.get(`/seller/products?${params.toString()}`);
      return res.data;
    },
  });

  let products: Product[] = productData?.data || [];
  if (lowStockOnly) {
    products = products.filter((p) => p.stock_quantity <= 5);
  }
  const meta = productData?.meta || { total: 0, total_pages: 1 };

  // Update Stock Mutation
  const updateStockMutation = useMutation({
    mutationFn: async ({ productId, newStock }: { productId: number; newStock: number }) => {
      const res = await apiClient.patch(`/seller/products/${productId}/stock`, {
        stockQuantity: newStock,
      });
      return res.data;
    },
    onSuccess: (_, vars) => {
      toast.success('Stock inventory updated');
      setStockEdits((prev) => {
        const next = { ...prev };
        delete next[vars.productId];
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ['seller-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['seller-overview'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Failed to update stock');
    },
  });

  const getStockValue = (product: Product): number => {
    return stockEdits[product.id] !== undefined
      ? stockEdits[product.id]
      : product.stock_quantity;
  };

  const handleStockDelta = (product: Product, delta: number) => {
    const current = getStockValue(product);
    const updated = Math.max(0, current + delta);
    setStockEdits((prev) => ({ ...prev, [product.id]: updated }));
  };

  const handleStockInput = (productId: number, val: string) => {
    const num = parseInt(val, 10);
    setStockEdits((prev) => ({
      ...prev,
      [productId]: isNaN(num) ? 0 : Math.max(0, num),
    }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory & Stock Management"
        description="Maintain accurate stock counts for all handcrafted goods to prevent backorders."
      />

      {/* Filter and Overview */}
      <Card className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Filter by product name, SKU..."
          className="w-full sm:max-w-xs"
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
              lowStockOnly
                ? 'bg-state-warning-soft text-state-warning border-state-warning'
                : 'bg-white text-brand-text-secondary border-brand-border hover:bg-brand-warm-ivory'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Low Stock Only (&le; 5 units)</span>
          </button>
        </div>
      </Card>

      {/* Inventory Table */}
      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-xs text-brand-text-muted">Loading stock levels...</div>
        ) : products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-border bg-brand-surface-muted text-brand-text-secondary uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Craft Product</th>
                  <th className="py-3 px-3 font-semibold">SKU</th>
                  <th className="py-3 px-3 font-semibold">Price</th>
                  <th className="py-3 px-3 font-semibold">Stock Health</th>
                  <th className="py-3 px-4 font-semibold text-right">Adjust Available Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border text-brand-text-primary">
                {products.map((product) => {
                  const currentValue = getStockValue(product);
                  const isDirty =
                    stockEdits[product.id] !== undefined &&
                    stockEdits[product.id] !== product.stock_quantity;

                  let healthBadge = (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-state-success bg-state-success-soft px-2 py-0.5 rounded">
                      <CheckCircle2 className="h-3 w-3" /> In Stock ({product.stock_quantity})
                    </span>
                  );

                  if (product.stock_quantity === 0) {
                    healthBadge = (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-state-error bg-state-error-soft px-2 py-0.5 rounded">
                        <PackageX className="h-3 w-3" /> Out of Stock (0)
                      </span>
                    );
                  } else if (product.stock_quantity <= 5) {
                    healthBadge = (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-state-warning bg-state-warning-soft px-2 py-0.5 rounded">
                        <AlertTriangle className="h-3 w-3" /> Low Stock ({product.stock_quantity})
                      </span>
                    );
                  }

                  return (
                    <tr key={product.id} className="hover:bg-brand-surface-muted/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded border border-brand-border bg-brand-surface-muted overflow-hidden shrink-0">
                            {product.primary_image ? (
                              <img
                                src={getMediaUrl(product.primary_image)}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-brand-text-muted">
                                <Package className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="font-semibold text-brand-text-primary block line-clamp-1">
                              {product.name}
                            </span>
                            <span className="text-[11px] text-brand-text-muted">
                              {product.category_name || 'Handmade'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-mono text-brand-text-secondary">
                        {product.sku}
                      </td>

                      <td className="py-3 px-3 tabular-nums font-semibold">
                        {formatCurrency(product.price)}
                      </td>

                      <td className="py-3 px-3">{healthBadge}</td>

                      {/* Stock Adjustment Controls */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStockDelta(product, -1)}
                            className="h-8 w-8 rounded border border-brand-border bg-white hover:bg-brand-surface-muted flex items-center justify-center text-brand-text-primary transition-colors disabled:opacity-40"
                            disabled={currentValue <= 0}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>

                          <input
                            type="number"
                            min="0"
                            value={currentValue}
                            onChange={(e) => handleStockInput(product.id, e.target.value)}
                            className="h-8 w-16 text-center rounded border border-brand-border bg-white text-xs font-semibold tabular-nums focus:border-brand-primary focus:outline-none"
                          />

                          <button
                            type="button"
                            onClick={() => handleStockDelta(product, 1)}
                            className="h-8 w-8 rounded border border-brand-border bg-white hover:bg-brand-surface-muted flex items-center justify-center text-brand-text-primary transition-colors"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>

                          {isDirty && (
                            <Button
                              size="sm"
                              variant="primary"
                              className="h-8 px-2.5 text-xs ml-1"
                              onClick={() =>
                                updateStockMutation.mutate({
                                  productId: product.id,
                                  newStock: currentValue,
                                })
                              }
                              isLoading={updateStockMutation.isPending}
                            >
                              <Save className="h-3.5 w-3.5 mr-1" /> Save
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-xs text-brand-text-muted">
            No products match the selected inventory filter.
          </div>
        )}

        <div className="p-4 border-t border-brand-border">
          <Pagination
            currentPage={page}
            totalPages={meta.total_pages || 1}
            onPageChange={setPage}
            totalItems={meta.total}
            pageSize={20}
          />
        </div>
      </Card>
    </div>
  );
}

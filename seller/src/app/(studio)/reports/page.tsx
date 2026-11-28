'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { Download, FileSpreadsheet, Calendar, Package, ShoppingBag } from 'lucide-react';

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<'sales' | 'products' | 'orders'>('sales');

  // Sales Report Query
  const { data: salesData, isLoading: loadingSales } = useQuery({
    queryKey: ['seller-report-sales'],
    queryFn: async () => {
      const res = await apiClient.get('/seller/reports/sales');
      return res.data?.data || [];
    },
  });

  // Products Report Query
  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['seller-report-products'],
    queryFn: async () => {
      const res = await apiClient.get('/seller/reports/products');
      return res.data?.data || [];
    },
  });

  // Orders Report Query
  const { data: ordersData, isLoading: loadingOrders } = useQuery({
    queryKey: ['seller-report-orders'],
    queryFn: async () => {
      const res = await apiClient.get('/seller/reports/orders');
      return res.data?.data || [];
    },
  });

  const downloadCsv = async (reportType: 'sales' | 'products' | 'orders') => {
    try {
      const res = await apiClient.get(`/seller/reports/${reportType}?format=csv`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `seller_${reportType}_report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`${reportType.toUpperCase()} CSV report downloaded`);
    } catch {
      toast.error('Failed to download CSV export');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Export detailed sales statements, product revenue performance, and historical order manifests."
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={() => downloadCsv(activeTab)}
          >
            <Download className="h-4 w-4 mr-1.5" /> Export {activeTab.toUpperCase()} to CSV
          </Button>
        }
      />

      {/* Tab Navigation */}
      <Card className="p-4">
        <div className="flex border-b border-brand-border gap-3">
          <button
            onClick={() => setActiveTab('sales')}
            className={`pb-2.5 px-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'sales'
                ? 'border-brand-primary text-brand-primary'
                : 'border-transparent text-brand-text-muted hover:text-brand-text-primary'
            }`}
          >
            <Calendar className="h-4 w-4" /> Sales Report
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`pb-2.5 px-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'products'
                ? 'border-brand-primary text-brand-primary'
                : 'border-transparent text-brand-text-muted hover:text-brand-text-primary'
            }`}
          >
            <Package className="h-4 w-4" /> Products Performance
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-2.5 px-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'orders'
                ? 'border-brand-primary text-brand-primary'
                : 'border-transparent text-brand-text-muted hover:text-brand-text-primary'
            }`}
          >
            <ShoppingBag className="h-4 w-4" /> Orders Manifest
          </button>
        </div>
      </Card>

      {/* Data Table */}
      <Card className="p-0 overflow-hidden">
        {activeTab === 'sales' && (
          <div>
            {loadingSales ? (
              <div className="py-16 text-center text-xs text-brand-text-muted">Loading sales report...</div>
            ) : salesData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-brand-border bg-brand-surface-muted text-brand-text-secondary uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-3 font-semibold">Orders</th>
                      <th className="py-3 px-3 font-semibold">Units Sold</th>
                      <th className="py-3 px-3 font-semibold">Gross Sales (INR)</th>
                      <th className="py-3 px-4 font-semibold text-right">Collected Sales</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border text-brand-text-primary">
                    {salesData.map((row: any, i: number) => (
                      <tr key={i} className="hover:bg-brand-surface-muted/20">
                        <td className="py-3 px-4 font-medium">{row.sale_date}</td>
                        <td className="py-3 px-3">{row.items_sold_count}</td>
                        <td className="py-3 px-3">{row.total_units_sold}</td>
                        <td className="py-3 px-3 tabular-nums font-semibold">{formatCurrency(row.gross_sales)}</td>
                        <td className="py-3 px-4 text-right tabular-nums font-semibold text-brand-primary">
                          {formatCurrency(row.collected_sales)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-brand-text-muted">No sales recorded yet.</div>
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            {loadingProducts ? (
              <div className="py-16 text-center text-xs text-brand-text-muted">Loading products report...</div>
            ) : productsData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-brand-border bg-brand-surface-muted text-brand-text-secondary uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Craft Name</th>
                      <th className="py-3 px-3 font-semibold">SKU</th>
                      <th className="py-3 px-3 font-semibold">Category</th>
                      <th className="py-3 px-3 font-semibold">Price</th>
                      <th className="py-3 px-3 font-semibold">Stock</th>
                      <th className="py-3 px-3 font-semibold">Units Sold</th>
                      <th className="py-3 px-4 font-semibold text-right">Total Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border text-brand-text-primary">
                    {productsData.map((row: any) => (
                      <tr key={row.id} className="hover:bg-brand-surface-muted/20">
                        <td className="py-3 px-4 font-semibold">{row.name}</td>
                        <td className="py-3 px-3 font-mono text-brand-text-secondary">{row.sku}</td>
                        <td className="py-3 px-3 text-brand-text-secondary">{row.category_name || 'Handmade'}</td>
                        <td className="py-3 px-3 tabular-nums">{formatCurrency(row.price)}</td>
                        <td className="py-3 px-3 tabular-nums">{row.stock_quantity}</td>
                        <td className="py-3 px-3 tabular-nums font-semibold">{row.units_sold || 0}</td>
                        <td className="py-3 px-4 text-right tabular-nums font-bold text-brand-primary">
                          {formatCurrency(row.total_revenue || 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-brand-text-muted">No products found in catalog.</div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            {loadingOrders ? (
              <div className="py-16 text-center text-xs text-brand-text-muted">Loading orders manifest...</div>
            ) : ordersData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-brand-border bg-brand-surface-muted text-brand-text-secondary uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Order #</th>
                      <th className="py-3 px-3 font-semibold">Date</th>
                      <th className="py-3 px-3 font-semibold">Product</th>
                      <th className="py-3 px-3 font-semibold">SKU</th>
                      <th className="py-3 px-3 font-semibold">Qty</th>
                      <th className="py-3 px-3 font-semibold">Subtotal</th>
                      <th className="py-3 px-4 font-semibold text-right">Fulfillment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border text-brand-text-primary">
                    {ordersData.map((row: any) => (
                      <tr key={row.id} className="hover:bg-brand-surface-muted/20">
                        <td className="py-3 px-4 font-mono font-bold text-brand-primary">{row.order_number}</td>
                        <td className="py-3 px-3 text-brand-text-secondary">{formatDate(row.created_at)}</td>
                        <td className="py-3 px-3 font-medium">{row.product_name_snapshot}</td>
                        <td className="py-3 px-3 font-mono text-brand-text-secondary">{row.sku_snapshot}</td>
                        <td className="py-3 px-3">{row.quantity}</td>
                        <td className="py-3 px-3 tabular-nums font-semibold">{formatCurrency(row.subtotal)}</td>
                        <td className="py-3 px-4 text-right">
                          <StatusBadge status={row.fulfillment_status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-brand-text-muted">No order items recorded.</div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/features/dashboard/dashboardApi';
import { PageHeader } from '@/components/ui/page-header';
import { MetricCard } from '@/components/ui/metric-card';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';
import {
  IndianRupee,
  ShoppingCart,
  Store,
  Package,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export default function DashboardPage() {
  const [days, setDays] = useState(30);

  const {
    data: overview,
    isLoading: isOverviewLoading,
    refetch: refetchOverview,
  } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => dashboardApi.getOverview(),
  });

  const { data: salesChart, isLoading: isSalesLoading } = useQuery({
    queryKey: ['admin-sales', days],
    queryFn: () => dashboardApi.getSales(days),
  });

  const { data: recentOrders, isLoading: isOrdersLoading } = useQuery({
    queryKey: ['admin-recent-orders'],
    queryFn: () => dashboardApi.getRecentOrders(6),
  });

  const { data: topProducts } = useQuery({
    queryKey: ['admin-top-products'],
    queryFn: () => dashboardApi.getTopProducts(5),
  });

  const { data: categoryDist } = useQuery({
    queryKey: ['admin-category-dist'],
    queryFn: () => dashboardApi.getCategoryDistribution(),
  });

  const pendingSellers = overview?.sellers.pending ?? 0;
  const pendingApprovals = overview?.products.pendingApprovals ?? 0;
  const lowStock = overview?.products.lowStock ?? 0;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <PageHeader
        title="Marketplace Overview"
        description="Live operational telemetry, sales performance, and moderation queues."
      >
        <div className="flex items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="h-9 text-xs rounded-md border border-brand-neutral-border bg-white px-3 font-medium text-brand-text-secondary focus:outline-none focus:ring-1 focus:ring-brand-primary"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchOverview()}
            className="gap-1.5 text-xs h-9"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </PageHeader>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Collected Revenue"
          value={formatCurrency(overview?.financials.collectedRevenue || '0')}
          subtitle={`Net: ${formatCurrency(overview?.financials.netRevenue || '0')} (after refunds)`}
          icon={IndianRupee}
          variant="accent"
        />
        <MetricCard
          title="Total Orders"
          value={overview?.orders.total ?? '—'}
          subtitle={`Gross Value: ${formatCurrency(overview?.orders.grossOrderValue || '0')}`}
          icon={ShoppingCart}
        />
        <MetricCard
          title="Active Sellers"
          value={overview?.sellers.approved ?? '—'}
          subtitle={`${overview?.sellers.total ?? 0} registered artisans total`}
          icon={Store}
        />
        <MetricCard
          title="Published Products"
          value={overview?.products.active ?? '—'}
          subtitle={`${overview?.products.total ?? 0} catalog listings total`}
          icon={Package}
        />
      </div>

      {/* Requires Attention Callout Bar */}
      {(pendingSellers > 0 || pendingApprovals > 0 || lowStock > 0) && (
        <div className="p-4 rounded-lg bg-state-warning-soft border border-state-warning/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-state-warning">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Attention required across operational queues:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {pendingSellers > 0 && (
              <Link
                href="/sellers?status=PENDING"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white text-xs font-semibold text-brand-text-primary border border-state-warning/40 hover:bg-state-warning-soft transition-colors"
              >
                <span>{pendingSellers} Seller Verifications</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
            {pendingApprovals > 0 && (
              <Link
                href="/products?moderation_status=PENDING"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white text-xs font-semibold text-brand-text-primary border border-state-warning/40 hover:bg-state-warning-soft transition-colors"
              >
                <span>{pendingApprovals} Product Moderations</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
            {lowStock > 0 && (
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white text-xs font-semibold text-brand-text-primary border border-state-warning/40 hover:bg-state-warning-soft transition-colors"
              >
                <span>{lowStock} Low Stock Alerts</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Revenue Time-Series Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle>Sales Revenue Performance</CardTitle>
            <p className="text-xs text-brand-text-secondary mt-0.5">
              Daily revenue trends over the selected {days}-day period
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[280px] w-full pt-4">
            {isSalesLoading ? (
              <div className="h-full flex items-center justify-center text-xs text-brand-text-secondary">
                Loading sales chart...
              </div>
            ) : salesChart && salesChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesChart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#344B3C" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#344B3C" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8DFD1" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#746B60' }}
                    tickLine={false}
                    axisLine={{ stroke: '#DFE4DC' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#746B60' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `₹${val}`}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-md border border-brand-neutral-border bg-white p-2.5 shadow-md text-xs">
                            <p className="font-semibold text-brand-text-primary">{label}</p>
                            <p className="text-brand-primary mt-1">
                              Collected:{' '}
                              <span className="font-medium">
                                {formatCurrency(payload[0].value as number)}
                              </span>
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="collectedSales"
                    stroke="#344B3C"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#salesGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-brand-text-secondary">
                No orders recorded within this date range.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bottom Two-Column Operational Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders Feed (2 cols) */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>Recent Marketplace Orders</CardTitle>
            <Link
              href="/orders"
              className="text-xs font-semibold text-brand-primary hover:underline flex items-center gap-1"
            >
              <span>View all orders</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {isOrdersLoading ? (
              <div className="p-6 text-center text-xs text-brand-text-secondary">
                Loading recent orders...
              </div>
            ) : recentOrders && recentOrders.length > 0 ? (
              <div className="divide-y divide-brand-neutral-border/60">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-brand-surface-muted/30 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/orders/${order.id}`}
                          className="font-medium text-sm text-brand-primary hover:underline tabular-nums"
                        >
                          {order.order_number}
                        </Link>
                        <StatusBadge type="order" status={order.order_status} />
                      </div>
                      <p className="text-xs text-brand-text-secondary mt-0.5">
                        {order.customer_name} &bull; {formatDate(order.created_at, true)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3">
                      <div className="text-right">
                        <span className="text-sm font-semibold text-brand-text-primary tabular-nums">
                          {formatCurrency(order.total_amount)}
                        </span>
                        <p className="text-[10px] text-brand-text-secondary uppercase">
                          {order.payment_method.replace('_', ' ')}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                        <Link href={`/orders/${order.id}`}>View</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-brand-text-secondary">
                No orders placed yet.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Products & Category Distribution (1 col) */}
        <div className="space-y-6">
          {/* Top Selling Products */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Top Selling Artisans</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {topProducts && topProducts.length > 0 ? (
                <div className="divide-y divide-brand-neutral-border/60">
                  {topProducts.map((p, idx) => (
                    <div key={p.product_id} className="p-3.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5 truncate">
                        <span className="h-5 w-5 rounded-full bg-brand-surface-muted flex items-center justify-center font-semibold text-[10px] text-brand-text-secondary">
                          {idx + 1}
                        </span>
                        <div className="truncate">
                          <p className="font-medium text-brand-text-primary truncate">{p.name}</p>
                          <p className="text-[11px] text-brand-text-secondary">{p.sku}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-semibold text-brand-text-primary tabular-nums">
                          {p.total_sold} sold
                        </span>
                        <p className="text-[10px] text-brand-text-secondary">
                          {formatCurrency(p.total_revenue)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-xs text-brand-text-secondary">
                  Sales data will appear here once orders are processed.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Category Distribution */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Catalog by Category</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {categoryDist && categoryDist.length > 0 ? (
                <div className="divide-y divide-brand-neutral-border/60">
                  {categoryDist.slice(0, 5).map((cat) => (
                    <div key={cat.name} className="p-3.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-brand-text-primary">{cat.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-brand-surface-muted font-medium text-brand-text-secondary tabular-nums">
                        {cat.product_count} products
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-xs text-brand-text-secondary">
                  No categories with products found.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

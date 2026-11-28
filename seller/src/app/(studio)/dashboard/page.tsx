'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { MetricCard } from '@/components/ui/MetricCard';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  AlertTriangle,
  Clock,
  PlusCircle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export default function DashboardPage() {
  const { data: overview, isLoading: loadingOverview } = useQuery({
    queryKey: ['seller-overview'],
    queryFn: async () => {
      const res = await apiClient.get('/seller/dashboard/overview');
      return res.data?.data;
    },
  });

  const { data: salesTrend, isLoading: loadingTrend } = useQuery({
    queryKey: ['seller-sales-trend'],
    queryFn: async () => {
      const res = await apiClient.get('/seller/dashboard/sales?days=30');
      return res.data?.data || [];
    },
  });

  const { data: recentOrders, isLoading: loadingOrders } = useQuery({
    queryKey: ['seller-recent-orders'],
    queryFn: async () => {
      const res = await apiClient.get('/seller/dashboard/recent-orders?limit=5');
      return res.data?.data || [];
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Artisan Dashboard"
        description="Monitor real-time workshop performance, artisan earnings, and pending fulfillments."
        action={
          <Link href="/products/new">
            <Button variant="primary" size="sm">
              <PlusCircle className="h-4 w-4 mr-1.5" /> List New Product
            </Button>
          </Link>
        }
      />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Gross Sales"
          value={formatCurrency(overview?.total_revenue || 0)}
          subtitle="Lifetime workshop revenue"
          icon={IndianRupee}
          accentColor="forest"
        />
        <MetricCard
          title="Units Sold"
          value={overview?.total_units_sold ?? 0}
          subtitle={`Across ${overview?.total_orders_count ?? 0} orders`}
          icon={ShoppingBag}
          accentColor="terracotta"
        />
        <MetricCard
          title="Active Products"
          value={overview?.active_products_count ?? 0}
          subtitle="Live on Craftora marketplace"
          icon={Package}
          accentColor="forest"
        />
        <MetricCard
          title="Low Stock Alerts"
          value={overview?.low_stock_products_count ?? 0}
          subtitle="Inventory <= 5 units"
          icon={AlertTriangle}
          accentColor={overview?.low_stock_products_count > 0 ? 'amber' : 'forest'}
        />
      </div>

      {/* Moderation Alert Banner if items are pending */}
      {Number(overview?.pending_moderation_count) > 0 && (
        <div className="flex items-center justify-between p-4 rounded border border-state-warning/30 bg-state-warning-soft text-xs text-state-warning">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" />
            <span>
              <strong>{overview.pending_moderation_count} product(s)</strong> currently under curator review. Review takes up to 24-48 hours.
            </span>
          </div>
          <Link href="/products?status=PENDING" className="font-semibold underline hover:text-brand-text-primary">
            View pending items
          </Link>
        </div>
      )}

      {/* Charts & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Chart */}
        <Card className="lg:col-span-2 p-5">
          <CardHeader>
            <div>
              <CardTitle>30-Day Sales Trend</CardTitle>
              <p className="text-xs text-brand-text-secondary mt-0.5">Daily gross artisan revenue (INR)</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-brand-text-muted">
              <TrendingUp className="h-4 w-4 text-brand-primary" /> Last 30 Days
            </div>
          </CardHeader>
          <div className="h-64 w-full">
            {salesTrend && salesTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesTrend}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#344B3C" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#344B3C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E1D8" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#88938E"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#E7E1D8' }}
                  />
                  <YAxis
                    stroke="#88938E"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#E7E1D8' }}
                    tickFormatter={(val) => `₹${val}`}
                  />
                  <Tooltip
                    formatter={(val: any) => [formatCurrency(val), 'Revenue']}
                    labelFormatter={(label) => `Date: ${label}`}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E7E1D8',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#344B3C"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#revenueGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-brand-text-muted">
                No sales data recorded in the last 30 days yet.
              </div>
            )}
          </div>
        </Card>

        {/* Quick Operations Panel */}
        <Card className="p-5 flex flex-col justify-between">
          <div>
            <CardHeader className="mb-2">
              <CardTitle>Workshop Actions</CardTitle>
            </CardHeader>
            <p className="text-xs text-brand-text-secondary mb-4">
              Direct access to essential artisan operations and catalog management.
            </p>
            <div className="space-y-2">
              <Link href="/products/new" className="block">
                <Button variant="outline" className="w-full justify-between text-xs h-10">
                  <span className="flex items-center gap-2">
                    <PlusCircle className="h-4 w-4 text-brand-primary" /> Create Draft Listing
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-brand-text-muted" />
                </Button>
              </Link>

              <Link href="/inventory" className="block">
                <Button variant="outline" className="w-full justify-between text-xs h-10">
                  <span className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-brand-accent" /> Stock Management
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-brand-text-muted" />
                </Button>
              </Link>

              <Link href="/orders" className="block">
                <Button variant="outline" className="w-full justify-between text-xs h-10">
                  <span className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-brand-primary" /> Fulfill Orders
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-brand-text-muted" />
                </Button>
              </Link>

              <Link href="/reports" className="block">
                <Button variant="outline" className="w-full justify-between text-xs h-10">
                  <span className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-brand-text-secondary" /> Sales & Tax Reports
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-brand-text-muted" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="p-3 bg-brand-surface-muted rounded text-xs text-brand-text-secondary mt-4 border border-brand-border">
            <span className="font-semibold block text-brand-text-primary">Craftora Artisan Guarantee</span>
            Craftora charges transparent standard platform fees. All payouts are disbursed weekly directly to your registered bank account.
          </div>
        </Card>
      </div>

      {/* Recent Orders Section */}
      <Card className="p-5">
        <CardHeader>
          <div>
            <CardTitle>Recent Orders</CardTitle>
            <p className="text-xs text-brand-text-secondary mt-0.5">
              Latest purchase orders containing your handcrafted goods.
            </p>
          </div>
          <Link href="/orders">
            <Button variant="outline" size="sm">
              View All Orders <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Link>
        </CardHeader>

        {loadingOrders ? (
          <div className="py-8 text-center text-xs text-brand-text-muted">Loading recent orders...</div>
        ) : recentOrders && recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-border bg-brand-surface-muted/50 text-brand-text-secondary uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Order #</th>
                  <th className="py-2.5 px-3 font-semibold">Date</th>
                  <th className="py-2.5 px-3 font-semibold">Customer</th>
                  <th className="py-2.5 px-3 font-semibold">Item Quantity</th>
                  <th className="py-2.5 px-3 font-semibold">Subtotal</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border text-brand-text-primary">
                {recentOrders.map((ord: any) => (
                  <tr key={ord.id} className="hover:bg-brand-surface-muted/30 transition-colors">
                    <td className="py-3 px-3 font-mono font-semibold text-brand-primary">
                      {ord.order_number}
                    </td>
                    <td className="py-3 px-3 text-brand-text-secondary">{formatDate(ord.created_at)}</td>
                    <td className="py-3 px-3">{ord.customer_name || 'Customer'}</td>
                    <td className="py-3 px-3">{ord.item_count || 1} item(s)</td>
                    <td className="py-3 px-3 font-semibold tabular-nums">
                      {formatCurrency(ord.seller_subtotal || ord.total_amount)}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={ord.fulfillment_status || 'PENDING'} />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link href={`/orders/${ord.id}`}>
                        <Button variant="outline" size="sm" className="h-7 text-xs">
                          Fulfill
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-brand-text-muted">
            No orders received yet. Your active products will appear in customer searches once approved!
          </div>
        )}
      </Card>
    </div>
  );
}

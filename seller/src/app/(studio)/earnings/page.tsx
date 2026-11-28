'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { MetricCard } from '@/components/ui/MetricCard';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  IndianRupee,
  TrendingUp,
  Wallet,
  ArrowRight,
  ShieldCheck,
  Download,
  Calendar,
} from 'lucide-react';

export default function EarningsPage() {
  const { data: overview } = useQuery({
    queryKey: ['seller-overview'],
    queryFn: async () => {
      const res = await apiClient.get('/seller/dashboard/overview');
      return res.data?.data;
    },
  });

  const { data: salesReport, isLoading } = useQuery({
    queryKey: ['seller-report-sales-summary'],
    queryFn: async () => {
      const res = await apiClient.get('/seller/reports/sales');
      return res.data?.data || [];
    },
  });

  const grossSales = Number(overview?.total_revenue || 0);
  const estimatedPlatformFee = grossSales * 0.10; // Transparent 10% platform facilitation fee
  const netArtisanPayout = Math.max(0, grossSales - estimatedPlatformFee);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Artisan Earnings & Payouts"
        description="Comprehensive financial breakdown of gross sales, marketplace fees, and direct bank settlement."
        action={
          <Link href="/reports">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1.5" /> Download Tax Statements
            </Button>
          </Link>
        }
      />

      {/* Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          title="Lifetime Gross Sales"
          value={formatCurrency(grossSales)}
          subtitle="Cumulative order item revenue"
          icon={IndianRupee}
          accentColor="forest"
        />

        <MetricCard
          title="Net Artisan Earnings"
          value={formatCurrency(netArtisanPayout)}
          subtitle="After 10% platform commission"
          icon={Wallet}
          accentColor="terracotta"
        />

        <MetricCard
          title="Total Units Sold"
          value={overview?.total_units_sold ?? 0}
          subtitle={`Fulfilled across ${overview?.total_orders_count ?? 0} customer orders`}
          icon={TrendingUp}
          accentColor="forest"
        />
      </div>

      {/* Payout Policy Banner */}
      <Card className="p-5 border-l-4 border-l-brand-primary bg-brand-surface">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-6 w-6 text-brand-primary shrink-0 mt-0.5" />
          <div className="text-xs text-brand-text-secondary space-y-1">
            <h4 className="text-sm font-bold text-brand-text-primary">
              Craftora Weekly Automated Payout Schedule
            </h4>
            <p>
              Artisan earnings are compiled each Sunday midnight and disbursed every Tuesday directly to your verified NEFT/IMPS bank account.
            </p>
            <p className="text-brand-text-muted">
              • Settlement cycle: T+3 days post confirmed delivery.
              • Platform commission covers secure payments, hosting, customer care, and nationwide buyer reach.
            </p>
          </div>
        </div>
      </Card>

      {/* Daily Sales Ledger */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-brand-border bg-brand-surface-muted/30 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-brand-text-primary">Sales Ledger</h3>
            <p className="text-xs text-brand-text-secondary">Historical transaction summary grouped by date.</p>
          </div>
          <Link href="/reports">
            <Button variant="outline" size="sm" className="text-xs h-8">
              Full Reports <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs text-brand-text-muted">Loading ledger...</div>
        ) : salesReport.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-border bg-brand-surface-muted text-brand-text-secondary uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Sale Date</th>
                  <th className="py-2.5 px-3 font-semibold">Orders Count</th>
                  <th className="py-2.5 px-3 font-semibold">Units Sold</th>
                  <th className="py-2.5 px-3 font-semibold">Gross Sales</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Net Estimated Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border text-brand-text-primary">
                {salesReport.map((row: any, idx: number) => {
                  const gross = Number(row.gross_sales || 0);
                  const net = gross * 0.90;
                  return (
                    <tr key={idx} className="hover:bg-brand-surface-muted/20">
                      <td className="py-3 px-4 font-medium flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-brand-text-muted" />
                        {row.sale_date}
                      </td>
                      <td className="py-3 px-3">{row.items_sold_count}</td>
                      <td className="py-3 px-3">{row.total_units_sold} units</td>
                      <td className="py-3 px-3 tabular-nums font-semibold">
                        {formatCurrency(gross)}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums font-bold text-brand-primary">
                        {formatCurrency(net)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-brand-text-muted">
            No sales recorded yet. Once orders are placed and delivered, earnings ledger updates automatically.
          </div>
        )}
      </Card>
    </div>
  );
}

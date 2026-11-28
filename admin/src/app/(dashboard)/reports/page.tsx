'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportsApi, ReportType } from '@/features/reports/reportsApi';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Download, Filter, BarChart3, Calendar, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';

const REPORT_TABS: { label: string; type: ReportType; desc: string }[] = [
  { label: 'Sales Revenue', type: 'sales', desc: 'Aggregated revenue, order volumes and daily financial collection totals.' },
  { label: 'Order Statuses', type: 'order-status', desc: 'Breakdown of platform orders by fulfillment lifecycle and payment state.' },
  { label: 'Artisan Sellers', type: 'sellers', desc: 'Seller store performance, verification statuses, and revenue rankings.' },
  { label: 'Product Catalog', type: 'products', desc: 'Merchandise listings, current stock levels, and moderation records.' },
  { label: 'Platform Users', type: 'users', desc: 'Registered customer accounts, activity states, and sign-up dates.' },
  { label: 'Payments', type: 'payments', desc: 'Financial transaction logs, simulated gateway records, and cash-on-delivery tracking.' },
];

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState<ReportType>('sales');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const { data: rows = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-report', activeReport, fromDate, toDate],
    queryFn: () => reportsApi.getReport(activeReport, { from_date: fromDate, to_date: toDate }),
  });

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      await reportsApi.downloadCsv(activeReport, { from_date: fromDate, to_date: toDate });
      toast.success('CSV report generated and downloaded.');
    } catch (err: any) {
      toast.error(err.message || 'Failed to download CSV export.');
    } finally {
      setIsExporting(false);
    }
  };

  const currentTab = REPORT_TABS.find((t) => t.type === activeReport);
  const sampleRow = rows[0] || {};
  const columns = Object.keys(sampleRow).filter((col) => col !== 'id');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics Hub"
        description="Comprehensive audit-grade financial reporting, inventory tracking, and operational CSV exports."
      >
        <Button
          onClick={handleExportCsv}
          disabled={isExporting || rows.length === 0}
          isLoading={isExporting}
          size="sm"
          className="gap-1.5 h-9 text-xs"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Export to CSV
        </Button>
      </PageHeader>

      {/* Report Type Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {REPORT_TABS.map((tab) => (
          <button
            key={tab.type}
            type="button"
            onClick={() => setActiveReport(tab.type)}
            className={`p-3 rounded-lg border text-left transition-all ${
              activeReport === tab.type
                ? 'border-brand-primary bg-brand-primary text-white shadow-xs'
                : 'border-brand-neutral-border bg-white text-brand-text-primary hover:bg-brand-surface-muted'
            }`}
          >
            <span className="block text-xs font-semibold">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Date Range Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white rounded-lg border border-brand-neutral-border">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 text-xs text-brand-text-secondary w-full sm:w-auto">
            <Calendar className="h-4 w-4 text-brand-primary" />
            <span>Date Range:</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-8 text-xs rounded-md border border-brand-neutral-border px-2 text-brand-text-primary"
            />
            <span className="text-xs text-brand-text-secondary">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-8 text-xs rounded-md border border-brand-neutral-border px-2 text-brand-text-primary"
            />
          </div>

          {(fromDate || toDate) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFromDate('');
                setToDate('');
              }}
              className="h-8 text-xs text-brand-text-secondary"
            >
              Clear Dates
            </Button>
          )}
        </div>

        <div className="text-xs text-brand-text-secondary text-right w-full sm:w-auto">
          Rows loaded: <span className="font-semibold text-brand-text-primary tabular-nums">{rows.length}</span>
        </div>
      </div>

      {/* Report Data Table */}
      <Card>
        <CardHeader className="pb-3 border-b border-brand-neutral-border">
          <CardTitle className="text-sm font-semibold">{currentTab?.label}</CardTitle>
          <p className="text-xs text-brand-text-secondary">{currentTab?.desc}</p>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((col) => (
                  <TableHead key={col} className="text-xs font-semibold uppercase">
                    {col.replace(/_/g, ' ')}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={Math.max(1, columns.length)}
                    className="h-36 text-center text-xs text-brand-text-secondary"
                  >
                    Generating report data from MySQL database...
                  </TableCell>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={Math.max(1, columns.length)}
                    className="h-36 text-center text-xs text-brand-text-secondary"
                  >
                    No records found matching this report criteria.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row: any, i: number) => (
                  <TableRow key={i}>
                    {columns.map((col) => {
                      const val = row[col];
                      const isMoney =
                        col.includes('sales') ||
                        col.includes('revenue') ||
                        col.includes('price') ||
                        col.includes('amount');

                      return (
                        <TableCell key={col} className="text-xs text-brand-text-primary">
                          {isMoney && val !== null && val !== undefined
                            ? formatCurrency(val)
                            : typeof val === 'object'
                            ? JSON.stringify(val)
                            : String(val ?? '—')}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/features/orders/ordersApi';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';
import { Eye, ExternalLink } from 'lucide-react';

export default function OrdersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', search, status, paymentStatus, page],
    queryFn: () =>
      ordersApi.list({
        search,
        status: status || undefined,
        payment_status: paymentStatus || undefined,
        page,
        limit: 15,
      }),
  });

  const orders = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 15 };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Management"
        description="Monitor platform checkout orders, multi-seller item fulfillment states, and customer deliveries."
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white rounded-lg border border-brand-neutral-border">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <SearchInput
            placeholder="Search by order # or customer..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            onClear={() => {
              setSearch('');
              setPage(1);
            }}
            className="w-full sm:w-72"
          />

          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-48 text-xs h-9"
          >
            <option value="">All Fulfillment States</option>
            <option value="PENDING">Pending</option>
            <option value="PROCESSING">Processing</option>
            <option value="PARTIALLY_SHIPPED">Partially Shipped</option>
            <option value="SHIPPED">Shipped</option>
            <option value="PARTIALLY_DELIVERED">Partially Delivered</option>
            <option value="DELIVERED">Delivered</option>
            <option value="PARTIALLY_CANCELLED">Partially Cancelled</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>

          <Select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-40 text-xs h-9"
          >
            <option value="">All Payments</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending Payment</option>
            <option value="REFUNDED">Refunded</option>
            <option value="FAILED">Failed</option>
          </Select>
        </div>

        <div className="text-xs text-brand-text-secondary text-right w-full sm:w-auto">
          Total orders: <span className="font-semibold text-brand-text-primary tabular-nums">{meta.total}</span>
        </div>
      </div>

      {/* Orders Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order #</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Placed Date</TableHead>
            <TableHead>Total Amount</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Fulfillment Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-xs text-brand-text-secondary">
                Loading orders...
              </TableCell>
            </TableRow>
          ) : orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-xs text-brand-text-secondary">
                No orders found matching your filter selection.
              </TableCell>
            </TableRow>
          ) : (
            orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell>
                  <Link
                    href={`/orders/${o.id}`}
                    className="font-semibold text-brand-primary hover:underline tabular-nums"
                  >
                    {o.order_number}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium text-brand-text-primary">
                      {o.customer_name || 'Customer'}
                    </span>
                    <span className="text-xs text-brand-text-secondary">
                      {o.customer_email || ''}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary tabular-nums">
                  {formatDate(o.created_at, true)}
                </TableCell>
                <TableCell className="text-xs font-semibold tabular-nums text-brand-text-primary">
                  {formatCurrency(o.total_amount)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge type="payment" status={o.payment_status} />
                    <span className="text-[10px] text-brand-text-secondary uppercase">
                      {o.payment_method === 'COD' ? 'COD' : 'SIMULATED'}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge type="order" status={o.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" asChild className="h-8 text-xs">
                    <Link href={`/orders/${o.id}`}>Manage</Link>
                  </Button>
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
    </div>
  );
}

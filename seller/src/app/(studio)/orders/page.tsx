'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { SellerOrder } from '@/types/order';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/SearchInput';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ShoppingBag, Eye, Clock, CheckCircle } from 'lucide-react';

export default function OrdersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const { data: orderData, isLoading } = useQuery({
    queryKey: ['seller-orders', page, search, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '15');
      if (search) params.append('search', search);
      if (statusFilter !== 'ALL') params.append('status', statusFilter);

      const res = await apiClient.get(`/seller/orders?${params.toString()}`);
      return res.data;
    },
  });

  const orders: SellerOrder[] = orderData?.data || [];
  const meta = orderData?.meta || { total: 0, total_pages: 1 };

  const tabs = [
    { label: 'All Orders', value: 'ALL' },
    { label: 'Pending Packaging', value: 'PENDING' },
    { label: 'In Processing', value: 'PROCESSING' },
    { label: 'Shipped', value: 'SHIPPED' },
    { label: 'Delivered', value: 'DELIVERED' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Artisan Orders"
        description="Review customer orders, inspect delivery destinations, and manage multi-seller line-item fulfillment."
      />

      <Card className="p-4 space-y-4">
        {/* Fulfillment Tabs */}
        <div className="flex border-b border-brand-border overflow-x-auto gap-2">
          {tabs.map((tab) => (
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

        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by order number or customer name..."
          className="w-full sm:max-w-sm"
        />
      </Card>

      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-xs text-brand-text-muted">Loading orders...</div>
        ) : orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-border bg-brand-surface-muted text-brand-text-secondary uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Order Number</th>
                  <th className="py-3 px-3 font-semibold">Date</th>
                  <th className="py-3 px-3 font-semibold">Customer</th>
                  <th className="py-3 px-3 font-semibold">Items</th>
                  <th className="py-3 px-3 font-semibold">Workshop Total</th>
                  <th className="py-3 px-3 font-semibold">Payment</th>
                  <th className="py-3 px-3 font-semibold">Fulfillment</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border text-brand-text-primary">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-brand-surface-muted/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-brand-primary">
                      {ord.order_number}
                    </td>
                    <td className="py-3 px-3 text-brand-text-secondary">
                      {formatDate(ord.created_at)}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-semibold block">{ord.customer_name || 'Customer'}</span>
                      <span className="text-[11px] text-brand-text-muted">{ord.shipping_city}, {ord.shipping_state}</span>
                    </td>
                    <td className="py-3 px-3">{ord.item_count || 1} craft unit(s)</td>
                    <td className="py-3 px-3 font-semibold tabular-nums">
                      {formatCurrency(ord.seller_subtotal || ord.total_amount)}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={ord.payment_status || 'PAID'} />
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={ord.fulfillment_status || 'PENDING'} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/orders/${ord.order_id || ord.id}`}>
                        <Button variant="outline" size="sm" className="h-7 text-xs">
                          <Eye className="h-3.5 w-3.5 mr-1" /> View & Fulfill
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={ShoppingBag}
            title="No orders found"
            description="When buyers order your artisan items, they will appear here with fulfillment steps."
          />
        )}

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
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/authContext';
import { formatINR, formatDate } from '@/lib/utils';
import {
  ShoppingBag,
  ArrowLeft,
  ChevronRight,
  Loader2,
  Package,
  Calendar,
  AlertCircle,
} from 'lucide-react';

export default function CustomerOrdersPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['customer-orders-list', page],
    queryFn: async () => {
      const res = await api.get(`/customer/orders?page=${page}&limit=10`);
      return res.data.data;
    },
    enabled: isAuthenticated,
  });

  const orders = data?.items || (Array.isArray(data) ? data : []);
  const pagination = data?.pagination;

  if (authLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-12 h-12 mx-auto text-warm-stone/40 mb-3" />
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-2">Sign in to view orders</h2>
        <p className="text-warm-stone text-sm mb-6">Access your handcrafted orders and live tracking.</p>
        <Link href="/login" className="px-6 py-2.5 bg-terracotta text-white font-medium rounded-lg text-sm">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-canvas min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/account" className="inline-flex items-center gap-1 text-xs text-warm-stone hover:text-deep-navy font-medium mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Account
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-deep-navy">Artisanal Order History</h1>
          <p className="text-warm-stone text-xs sm:text-sm mt-1">
            Every order is fulfilled individually by passionate craftspeople across India.
          </p>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-border p-12 text-center shadow-sm">
            <Package className="w-12 h-12 mx-auto text-warm-stone/40 mb-3" />
            <h3 className="font-serif text-lg font-semibold text-deep-navy mb-1">No orders placed yet</h3>
            <p className="text-warm-stone text-sm max-w-sm mx-auto mb-6">
              Discover unique handmade pottery, woven silk, and wood carvings crafted with devotion.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-terracotta text-white text-xs font-semibold rounded-lg hover:bg-terracotta/90 transition shadow-sm"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord: any) => (
              <div
                key={ord.id}
                className="bg-white rounded-xl border border-border p-5 shadow-sm hover:border-warm-stone/40 transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-deep-navy">
                      #{ord.orderNumber || ord.id}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-sand text-deep-navy">
                      {ord.status || 'CONFIRMED'}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                      Payment: {ord.paymentStatus || 'COMPLETED'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-warm-stone">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(ord.createdAt)}</span>
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="text-xs text-warm-stone">
                    <span>Total Amount: </span>
                    <span className="font-mono text-base font-bold text-terracotta">{formatINR(ord.totalAmount)}</span>
                    <span className="mx-2">•</span>
                    <span>Items: {ord.itemCount || (ord.items?.length ?? 1)}</span>
                  </div>

                  <Link
                    href={`/account/orders/${ord.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-deep-navy text-white text-xs font-semibold rounded-lg hover:bg-deep-navy/90 transition shadow-sm"
                  >
                    <span>View Fulfillment & Tracking</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}

            {/* Pagination Controls */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-6 border-t border-border text-xs">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  className="px-3 py-1.5 border border-border rounded disabled:opacity-50"
                >
                  Previous
                </button>
                <span>
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 border border-border rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

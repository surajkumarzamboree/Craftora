'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/authContext';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatINR, formatDate } from '@/lib/utils';
import {
  Package,
  MapPin,
  Clock,
  ChevronRight,
  User,
  ShoppingBag,
  Settings,
  LogOut,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

export default function AccountDashboardPage() {
  const { user, isAuthenticated, logout, isLoading: authLoading } = useAuth();

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['customer-recent-orders'],
    queryFn: async () => {
      const res = await api.get('/customer/orders?limit=3');
      return res.data.data?.items || res.data.data || [];
    },
    enabled: isAuthenticated,
  });

  const { data: addresses = [], isLoading: addressesLoading } = useQuery({
    queryKey: ['customer-addresses'],
    queryFn: async () => {
      const res = await api.get('/customer/addresses');
      return res.data.data || [];
    },
    enabled: isAuthenticated,
  });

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
        <User className="w-12 h-12 mx-auto text-warm-stone/40 mb-3" />
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-2">Artisan Account Sign In</h2>
        <p className="text-warm-stone text-sm mb-6">Log in to view your order history, saved addresses, and profile settings.</p>
        <Link href="/login" className="px-6 py-2.5 bg-terracotta text-white font-medium rounded-lg text-sm">
          Sign In
        </Link>
      </div>
    );
  }

  const defaultAddress = addresses.find((a: any) => a.is_default) || addresses[0];

  return (
    <div className="bg-canvas min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="bg-white rounded-2xl border border-border p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase font-bold tracking-wider text-terracotta">Patron Account</span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-deep-navy mt-1">
              Namaste, {user?.name}
            </h1>
            <p className="text-warm-stone text-xs sm:text-sm mt-1">
              {user?.email} • Member since {user?.created_at ? formatDate(user.created_at) : '2026'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/account/settings"
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-border rounded-lg text-xs font-semibold text-deep-navy hover:bg-canvas transition"
            >
              <Settings className="w-3.5 h-3.5 text-warm-stone" /> Settings
            </Link>
            <button
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-rose-200 text-rose-700 rounded-lg text-xs font-semibold hover:bg-rose-50 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Quick Nav Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {/* Card 1: Orders */}
          <div className="bg-white rounded-xl border border-border p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-sand/60 flex items-center justify-center text-terracotta mb-4">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-lg font-bold text-deep-navy mb-1">My Orders</h2>
              <p className="text-warm-stone text-xs leading-relaxed">
                Track parcel fulfillment across multiple artisan guilds, check dispatch logs, and view receipts.
              </p>
            </div>
            <Link
              href="/account/orders"
              className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-terracotta hover:underline"
            >
              <span>View all orders</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 2: Delivery Addresses */}
          <div className="bg-white rounded-xl border border-border p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-sand/60 flex items-center justify-center text-terracotta mb-4">
                <MapPin className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-lg font-bold text-deep-navy mb-1">Delivery Addresses</h2>
              <p className="text-warm-stone text-xs leading-relaxed">
                {defaultAddress
                  ? `Default: ${defaultAddress.city}, ${defaultAddress.state} (${defaultAddress.postal_code})`
                  : 'Manage multiple destinations for bespoke craft shipments.'}
              </p>
            </div>
            <Link
              href="/account/addresses"
              className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-terracotta hover:underline"
            >
              <span>Manage addresses ({addresses.length})</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 3: Artisan Promise */}
          <div className="bg-gradient-to-br from-sand/50 to-white rounded-xl border border-border p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-lg font-bold text-deep-navy mb-1">Craftora Guarantee</h2>
              <p className="text-warm-stone text-xs leading-relaxed">
                100% verified handmade creations. Direct compensation to creators with zero hidden platform gouging.
              </p>
            </div>
            <Link
              href="/about"
              className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-deep-navy hover:underline"
            >
              <span>Learn about our mission</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Recent Orders Section */}
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-bold text-deep-navy">Recent Artisanal Purchases</h2>
            <Link href="/account/orders" className="text-xs font-semibold text-terracotta hover:underline">
              View All Orders &rarr;
            </Link>
          </div>

          {ordersLoading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-terracotta" />
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-xl border border-border p-8 text-center">
              <ShoppingBag className="w-10 h-10 text-warm-stone/40 mx-auto mb-2" />
              <p className="text-xs text-warm-stone mb-4">You have not placed any orders yet.</p>
              <Link href="/products" className="px-4 py-2 bg-terracotta text-white rounded-md text-xs font-medium">
                Browse Masterpieces
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-border divide-y divide-border shadow-sm">
              {orders.slice(0, 3).map((ord: any) => (
                <div key={ord.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-deep-navy">
                        #{ord.order_number || ord.orderNumber || ord.id}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sand text-deep-navy">
                        {ord.order_status || ord.status || 'CONFIRMED'}
                      </span>
                    </div>
                    <p className="text-xs text-warm-stone mt-1">
                      Ordered on {formatDate(ord.created_at || ord.createdAt)} • {ord.item_count || ord.itemCount || (ord.items?.length ?? 1)} item(s)
                    </p>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                    <span className="font-mono text-sm font-bold text-terracotta">
                      {formatINR(ord.total_amount || ord.totalAmount)}
                    </span>
                    <Link
                      href={`/account/orders/${ord.id}`}
                      className="px-3 py-1.5 border border-border rounded text-xs font-semibold text-deep-navy hover:bg-canvas transition"
                    >
                      View Order
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

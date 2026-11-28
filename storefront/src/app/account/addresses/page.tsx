'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/authContext';
import { Address } from '@/types/commerce';
import { Plus, MapPin, Check, Trash2, Edit3, ArrowLeft, Loader2, Phone } from 'lucide-react';
import { toast } from 'sonner';

interface AddressFormData {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

const initialForm: AddressFormData = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  landmark: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

export default function AddressesPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<AddressFormData>(initialForm);

  const { data: addresses = [], isLoading } = useQuery<Address[]>({
    queryKey: ['customer-addresses'],
    queryFn: async () => {
      const res = await api.get('/customer/addresses');
      return res.data.data || [];
    },
    enabled: isAuthenticated,
  });

  const saveMutation = useMutation({
    mutationFn: async (data: AddressFormData) => {
      if (editingId) {
        return api.put(`/customer/addresses/${editingId}`, data);
      } else {
        return api.post('/customer/addresses', data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
      toast.success(editingId ? 'Address updated successfully' : 'Address added successfully');
      handleCloseModal();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to save address');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return api.delete(`/customer/addresses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
      toast.success('Address removed');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to remove address');
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id: number) => {
      return api.patch(`/customer/addresses/${id}/default`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
      toast.success('Default address updated');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to set default address');
    },
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      ...initialForm,
      fullName: user?.name || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (addr: Address) => {
    setEditingId(addr.id);
    setFormData({
      fullName: addr.full_name,
      phone: addr.phone,
      addressLine1: addr.address_line_1,
      addressLine2: addr.address_line_2 || '',
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postal_code,
      country: addr.country || 'India',
      isDefault: Boolean(addr.is_default),
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.addressLine1 || !formData.city || !formData.state || !formData.postalCode) {
      toast.error('Please fill in all required fields');
      return;
    }
    saveMutation.mutate(formData);
  };

  if (authLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <MapPin className="w-12 h-12 mx-auto text-warm-stone/40 mb-4" />
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-2">Sign in to manage addresses</h2>
        <p className="text-warm-stone text-sm mb-6">Please log in to your Craftora account to view and edit saved delivery addresses.</p>
        <Link href="/login" className="inline-flex items-center justify-center px-6 py-2.5 bg-terracotta text-white font-medium rounded-md hover:bg-terracotta/90 transition">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-canvas min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/account" className="inline-flex items-center gap-2 text-sm text-warm-stone hover:text-deep-navy transition font-medium">
            <ArrowLeft className="w-4 h-4" /> Back to My Account
          </Link>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2 bg-terracotta text-white text-sm font-medium rounded-lg hover:bg-terracotta/90 transition shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add New Address
          </button>
        </div>

        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-deep-navy">Delivery Addresses</h1>
          <p className="text-warm-stone text-sm mt-1">Manage where your handcrafted parcels and bespoke orders are delivered.</p>
        </div>

        {/* Addresses Grid */}
        <div className="mt-8">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
            </div>
          ) : addresses.length === 0 ? (
            <div className="bg-white rounded-xl border border-border p-12 text-center shadow-sm">
              <MapPin className="w-12 h-12 mx-auto text-warm-stone/40 mb-3" />
              <h3 className="font-serif text-lg font-semibold text-deep-navy mb-1">No addresses saved yet</h3>
              <p className="text-warm-stone text-sm max-w-md mx-auto mb-6">
                Add your shipping address so you can complete your artisanal purchases quickly and effortlessly.
              </p>
              <button
                onClick={handleOpenAdd}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-terracotta text-white text-sm font-medium rounded-lg hover:bg-terracotta/90 transition"
              >
                <Plus className="w-4 h-4" /> Add Address
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`bg-white rounded-xl border p-5 transition flex flex-col justify-between ${
                    addr.is_default ? 'border-terracotta ring-1 ring-terracotta/20 shadow-sm' : 'border-border hover:border-warm-stone/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-deep-navy text-base">{addr.full_name}</span>
                      {addr.is_default && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-terracotta/10 text-terracotta">
                          <Check className="w-3 h-3" /> Default
                        </span>
                      )}
                    </div>

                    <p className="text-warm-stone text-sm leading-relaxed mb-3">
                      {addr.address_line_1}
                      {addr.address_line_2 ? `, ${addr.address_line_2}` : ''}
                      {addr.landmark ? ` (Landmark: ${addr.landmark})` : ''}
                      <br />
                      {addr.city}, {addr.state} — <span className="font-mono text-xs">{addr.postal_code}</span>
                      <br />
                      {addr.country}
                    </p>

                    <div className="flex items-center gap-2 text-xs text-warm-stone/80">
                      <Phone className="w-3.5 h-3.5 text-warm-stone" />
                      <span>{addr.phone}</span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleOpenEdit(addr)}
                        className="inline-flex items-center gap-1 text-deep-navy hover:text-terracotta font-medium transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to remove this delivery address?')) {
                            deleteMutation.mutate(addr.id);
                          }
                        }}
                        className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700 font-medium transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>

                    {!addr.is_default && (
                      <button
                        onClick={() => setDefaultMutation.mutate(addr.id)}
                        disabled={setDefaultMutation.isPending}
                        className="text-terracotta hover:underline font-medium"
                      >
                        Set as default
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Address Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-border max-h-[90vh] overflow-y-auto">
            <h2 className="font-serif text-xl font-bold text-deep-navy mb-1">
              {editingId ? 'Edit Delivery Address' : 'Add New Delivery Address'}
            </h2>
            <p className="text-warm-stone text-xs mb-5">
              Please enter the accurate recipient details and postal destination.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta"
                    placeholder="Recipient's name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta"
                    placeholder="10-digit mobile"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">Address Line 1 (Flat, House, Building) *</label>
                <input
                  type="text"
                  required
                  value={formData.addressLine1}
                  onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta"
                  placeholder="e.g. 104, Artisans Enclave, 2nd Main"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">Address Line 2 (Area, Street)</label>
                  <input
                    type="text"
                    value={formData.addressLine2}
                    onChange={(e) => setFormData({ ...formData, addressLine2: e.target.value })}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta"
                    placeholder="e.g. Indiranagar"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">Landmark (Optional)</label>
                  <input
                    type="text"
                    value={formData.landmark}
                    onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta"
                    placeholder="Near Craft Museum"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta"
                    placeholder="Bengaluru"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta"
                    placeholder="Karnataka"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">PIN Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta"
                    placeholder="560038"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formData.isDefault}
                  onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  className="rounded border-border text-terracotta focus:ring-terracotta h-4 w-4"
                />
                <label htmlFor="isDefault" className="text-xs font-medium text-deep-navy cursor-pointer">
                  Make this my default shipping address
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-xs font-semibold text-warm-stone hover:text-deep-navy transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-terracotta text-white text-xs font-semibold rounded-lg hover:bg-terracotta/90 transition shadow-sm disabled:opacity-50"
                >
                  {saveMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingId ? 'Update Address' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

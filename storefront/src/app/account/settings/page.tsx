'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/authContext';
import { api } from '@/lib/api';
import { ArrowLeft, User, Key, ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AccountSettingsPage() {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      await api.put('/customer/profile', { name, phone });
      await refreshUser();
      toast.success('Profile details updated successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setIsChangingPassword(true);
    try {
      await api.put('/auth/password', {
        currentPassword,
        newPassword,
      });
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="bg-canvas min-h-screen py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/account" className="inline-flex items-center gap-1.5 text-xs text-warm-stone hover:text-deep-navy font-medium mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Account
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-deep-navy">Account Settings</h1>
          <p className="text-warm-stone text-xs sm:text-sm mt-1">
            Manage your personal profile information and security credentials.
          </p>
        </div>

        <div className="space-y-8">
          {/* Profile Information */}
          <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border">
              <User className="w-4 h-4 text-terracotta" />
              <h2 className="font-serif text-base font-bold text-deep-navy">Personal Details</h2>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full text-xs px-3 py-2 border border-border rounded-lg focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">Email Address</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full text-xs px-3 py-2 border border-border rounded-lg bg-sand/30 text-warm-stone cursor-not-allowed"
                />
                <span className="text-[10px] text-warm-stone/80 mt-1 block">
                  Email address cannot be modified as it serves as your primary account identifier.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full text-xs px-3 py-2 border border-border rounded-lg focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="px-5 py-2 bg-terracotta text-white text-xs font-semibold rounded-lg hover:bg-terracotta/90 transition shadow-sm disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {isUpdatingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Profile Details
                </button>
              </div>
            </form>
          </div>

          {/* Security Credentials */}
          <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border">
              <Key className="w-4 h-4 text-terracotta" />
              <h2 className="font-serif text-base font-bold text-deep-navy">Update Password</h2>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full text-xs px-3 py-2 border border-border rounded-lg focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full text-xs px-3 py-2 border border-border rounded-lg focus:ring-1 focus:ring-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full text-xs px-3 py-2 border border-border rounded-lg focus:ring-1 focus:ring-terracotta focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="px-5 py-2 bg-deep-navy text-white text-xs font-semibold rounded-lg hover:bg-deep-navy/90 transition shadow-sm disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {isChangingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

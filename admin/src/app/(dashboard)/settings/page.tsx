'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/authContext';
import { authApi } from '@/features/auth/authApi';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { User, Lock, Shield, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();

  // Profile form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }

    setIsUpdatingProfile(true);
    try {
      await authApi.updateProfile({ name: name.trim(), phone: phone.trim() || null });
      await refreshUser();
      toast.success('Administrator profile updated successfully.');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Current password is required.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await authApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });
      toast.success('Administrator password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error(err.message || 'Failed to change password. Please verify current password.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Administrator Settings"
        description="Manage your platform administrator credentials, contact details, and account security."
      />

      {/* Account Profile Card */}
      <Card>
        <CardHeader className="border-b border-brand-neutral-border pb-3 flex flex-row items-center gap-2">
          <User className="h-4 w-4 text-brand-primary" />
          <CardTitle>Profile Details</CardTitle>
        </CardHeader>
        <form onSubmit={handleUpdateProfile}>
          <CardContent className="space-y-4 pt-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Full Name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="System Administrator"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Email Address (Read-only)
                </label>
                <Input
                  value={user?.email || ''}
                  disabled
                  className="bg-brand-surface-muted cursor-not-allowed text-brand-text-secondary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-brand-text-primary mb-1">
                Contact Phone Number
              </label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>
          </CardContent>
          <CardFooter className="pt-3 flex justify-end">
            <Button type="submit" size="sm" isLoading={isUpdatingProfile} className="text-xs">
              Save Profile Changes
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Password Management Card */}
      <Card>
        <CardHeader className="border-b border-brand-neutral-border pb-3 flex flex-row items-center gap-2">
          <Lock className="h-4 w-4 text-brand-primary" />
          <CardTitle>Security & Password</CardTitle>
        </CardHeader>
        <form onSubmit={handleUpdatePassword}>
          <CardContent className="space-y-4 pt-4 text-xs">
            <div>
              <label className="block text-xs font-medium text-brand-text-primary mb-1">
                Current Password *
              </label>
              <div className="relative max-w-md">
                <Input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pr-9"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-2.5 text-brand-text-secondary hover:text-brand-text-primary"
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  New Password *
                </label>
                <div className="relative">
                  <Input
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="pr-9"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-2.5 text-brand-text-secondary hover:text-brand-text-primary"
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Confirm New Password *
                </label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="pt-3 flex justify-end">
            <Button
              type="submit"
              variant="outline"
              size="sm"
              isLoading={isUpdatingPassword}
              className="text-xs"
            >
              Update Password
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Security Context Info Card */}
      <Card>
        <CardHeader className="border-b border-brand-neutral-border pb-3 flex flex-row items-center gap-2">
          <Shield className="h-4 w-4 text-brand-primary" />
          <CardTitle>Session & Authority Context</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 text-xs space-y-2 text-brand-text-secondary">
          <div className="flex justify-between border-b border-brand-neutral-border pb-2">
            <span>Platform Role</span>
            <span className="font-semibold text-brand-text-primary font-mono">
              {user?.role || 'ADMIN'}
            </span>
          </div>
          <div className="flex justify-between border-b border-brand-neutral-border pb-2">
            <span>Session Protection</span>
            <span className="font-medium text-brand-text-primary">
              HttpOnly SameSite=Lax Cookie + 64-char CSRF Handshake
            </span>
          </div>
          <div className="flex justify-between border-b border-brand-neutral-border pb-2">
            <span>API Integration Base URL</span>
            <span className="font-mono text-brand-text-primary">
              http://localhost:8080/api/v1
            </span>
          </div>
          <div className="flex justify-between pb-1">
            <span>Admin Console Origin</span>
            <span className="font-mono text-brand-text-primary">
              http://localhost:4000
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

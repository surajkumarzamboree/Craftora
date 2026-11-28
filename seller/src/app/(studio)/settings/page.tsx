'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/authContext';
import { apiClient } from '@/lib/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'sonner';
import { Save, Lock, User as UserIcon } from 'lucide-react';

export default function SettingsPage() {
  const { user, refreshProfile } = useAuth();

  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);

    try {
      await apiClient.patch('/auth/profile', {
        name: profileName,
        phone: profilePhone,
      });
      await refreshProfile();
      toast.success('Personal profile updated successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password must contain at least 8 characters');
      return;
    }

    setIsChangingPassword(true);

    try {
      await apiClient.patch('/auth/change-password', {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Account Settings"
        description="Manage your personal artisan credentials, contact details, and account security."
      />

      {/* Personal Contact Details */}
      <Card className="p-6">
        <div className="flex items-center gap-2 pb-3 border-b border-brand-border mb-4">
          <UserIcon className="h-4 w-4 text-brand-primary" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-secondary">
            Personal Information
          </h3>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
          />

          <Input
            label="Email Address (Login ID)"
            disabled
            value={user?.email || ''}
            helperText="Email cannot be changed directly for security purposes."
          />

          <Input
            label="Mobile Phone"
            value={profilePhone}
            onChange={(e) => setProfilePhone(e.target.value)}
            placeholder="+91 98765 43210"
          />

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" isLoading={isUpdatingProfile}>
              <Save className="h-4 w-4 mr-1.5" /> Save Personal Details
            </Button>
          </div>
        </form>
      </Card>

      {/* Password Change */}
      <Card className="p-6">
        <div className="flex items-center gap-2 pb-3 border-b border-brand-border mb-4">
          <Lock className="h-4 w-4 text-brand-primary" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-secondary">
            Change Security Password
          </h3>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 characters"
            />

            <Input
              label="Confirm New Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" isLoading={isChangingPassword}>
              <Lock className="h-4 w-4 mr-1.5" /> Update Password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

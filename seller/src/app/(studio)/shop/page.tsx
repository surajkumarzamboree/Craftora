'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { SellerProfile } from '@/types/auth';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { getMediaUrl } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Store,
  Upload,
  Save,
  ExternalLink,
  MapPin,
  AlertTriangle,
} from 'lucide-react';

export default function ShopProfilePage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    shopName: '',
    description: '',
    businessAddress: '',
    city: '',
    state: '',
    postalCode: '',
  });

  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const { data: profile, isLoading } = useQuery<SellerProfile>({
    queryKey: ['seller-profile'],
    queryFn: async () => {
      const res = await apiClient.get('/seller/profile');
      return res.data?.data;
    },
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        shopName: profile.shop_name || '',
        description: profile.description || '',
        businessAddress: profile.business_address || '',
        city: profile.city || '',
        state: profile.state || '',
        postalCode: profile.postal_code || '',
      });
    }
  }, [profile]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.patch('/seller/profile', formData);
      return res.data?.data;
    },
    onSuccess: () => {
      toast.success('Shop profile updated successfully');
      queryClient.invalidateQueries({ queryKey: ['seller-profile'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Failed to update profile');
    },
  });

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const data = new FormData();
    data.append('logo', file);

    try {
      setIsUploadingLogo(true);
      await apiClient.post('/seller/profile/logo', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Shop brand logo updated');
      queryClient.invalidateQueries({ queryKey: ['seller-profile'] });
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to upload logo');
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (isLoading) {
    return <div className="py-24 text-center text-xs text-brand-text-muted">Loading shop profile...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Artisan Shop & Workshop Profile"
        description="Craft your brand story, upload your studio logo, and maintain verified shipping coordinates."
        action={
          profile?.shop_slug && (
            <a
              href={`http://localhost:4002/shops/${profile.shop_slug}`}
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-1.5" /> View Public Storefront
              </Button>
            </a>
          )
        }
      />

      {/* Verification Status Banner */}
      <Card className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-l-4 border-l-brand-primary">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-brand-text-primary">
              Curation Verification Status:
            </span>
            <StatusBadge status={profile?.verification_status} size="md" />
          </div>
          <p className="text-xs text-brand-text-secondary mt-1">
            Permanent Shop Handle: <span className="font-mono font-medium text-brand-primary">/shops/{profile?.shop_slug}</span>
          </p>
        </div>

        {profile?.rejection_reason && (
          <div className="p-3 rounded bg-state-error-soft text-xs text-state-error border border-state-error/20">
            <strong>Revision Note:</strong> {profile.rejection_reason}
          </div>
        )}
      </Card>

      {/* Brand Identity & Logo Card */}
      <Card className="p-6 space-y-6">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-secondary border-b border-brand-border pb-2">
          Studio Logo & Brand Mark
        </h3>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="h-24 w-24 rounded-full border-2 border-brand-border bg-brand-surface-muted overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
            {profile?.logo_path ? (
              <img
                src={getMediaUrl(profile.logo_path)}
                alt={profile.shop_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Store className="h-10 w-10 text-brand-text-muted" />
            )}
          </div>

          <div className="space-y-2 text-center sm:text-left">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              isLoading={isUploadingLogo}
            >
              <Upload className="h-4 w-4 mr-1.5" /> Upload Shop Emblem
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleLogoUpload}
            />
            <p className="text-xs text-brand-text-muted">
              Square emblem or artisan photo (JPEG, PNG, WEBP, up to 2MB).
            </p>
          </div>
        </div>
      </Card>

      {/* Workshop Story & Address Form */}
      <form onSubmit={(e) => { e.preventDefault(); updateProfileMutation.mutate(); }}>
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-secondary border-b border-brand-border pb-2">
            Artisan Story & Presence
          </h3>

          <Input
            label="Shop / Brand Name"
            required
            value={formData.shopName}
            onChange={(e) => handleChange('shopName', e.target.value)}
          />

          <Textarea
            label="Artisan Biography & Craft Story"
            rows={5}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Tell customers about your tradition, raw materials, hand-shaping methods, and creative philosophy..."
          />

          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-secondary border-b border-brand-border pb-2 pt-4">
            Workshop Location & Shipping Origin
          </h3>

          <Input
            label="Workshop Address"
            required
            value={formData.businessAddress}
            onChange={(e) => handleChange('businessAddress', e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="City"
              required
              value={formData.city}
              onChange={(e) => handleChange('city', e.target.value)}
            />

            <Input
              label="State"
              required
              value={formData.state}
              onChange={(e) => handleChange('state', e.target.value)}
            />

            <Input
              label="Postal Code (PIN)"
              required
              value={formData.postalCode}
              onChange={(e) => handleChange('postalCode', e.target.value)}
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-brand-border">
            <Button type="submit" variant="primary" isLoading={updateProfileMutation.isPending}>
              <Save className="h-4 w-4 mr-1.5" /> Save Shop Profile
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Product, Category } from '@/types/product';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { toast } from 'sonner';
import { ArrowLeft, Save, Send, AlertTriangle } from 'lucide-react';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    description: '',
    shortDescription: '',
    price: '',
    salePrice: '',
    sku: '',
    stockQuantity: '',
  });

  const [error, setError] = useState<string | null>(null);

  // Fetch product details
  const { data: product, isLoading: loadingProduct } = useQuery<Product>({
    queryKey: ['seller-product', productId],
    queryFn: async () => {
      const res = await apiClient.get(`/seller/products/${productId}`);
      return res.data?.data;
    },
  });

  // Fetch categories
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await apiClient.get('/categories');
      return res.data?.data || [];
    },
  });

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        categoryId: product.category_id?.toString() || '',
        description: product.description || '',
        shortDescription: product.short_description || '',
        price: product.price?.toString() || '',
        salePrice: product.sale_price ? product.sale_price.toString() : '',
        sku: product.sku || '',
        stockQuantity: product.stock_quantity?.toString() || '0',
      });
    }
  }, [product]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Update Mutation
  const updateMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: formData.name.trim(),
        categoryId: parseInt(formData.categoryId, 10),
        description: formData.description.trim(),
        shortDescription: formData.shortDescription.trim() || null,
        price: parseFloat(formData.price),
        salePrice: formData.salePrice ? parseFloat(formData.salePrice) : null,
        sku: formData.sku.trim().toUpperCase(),
        stockQuantity: parseInt(formData.stockQuantity, 10),
      };

      const res = await apiClient.patch(`/seller/products/${productId}`, payload);
      return res.data?.data;
    },
    onSuccess: () => {
      toast.success('Craft product updated successfully');
      queryClient.invalidateQueries({ queryKey: ['seller-product', productId] });
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error?.message || err.message || 'Failed to update product';
      setError(msg);
      toast.error(msg);
    },
  });

  // Submit for Review Mutation
  const submitReviewMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post(`/seller/products/${productId}/submit-review`);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Product submitted for administrator review!');
      queryClient.invalidateQueries({ queryKey: ['seller-product', productId] });
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Failed to submit review');
    },
  });

  // Upload image handler
  const handleUploadImage = async (file: File) => {
    const data = new FormData();
    data.append('image', file);
    data.append('altText', formData.name);

    await apiClient.post(`/seller/products/${productId}/images`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    toast.success('Photo uploaded successfully');
    queryClient.invalidateQueries({ queryKey: ['seller-product', productId] });
  };

  // Delete image handler
  const handleDeleteImage = async (imageId: number) => {
    await apiClient.delete(`/seller/products/${productId}/images/${imageId}`);
    toast.success('Photo removed');
    queryClient.invalidateQueries({ queryKey: ['seller-product', productId] });
  };

  // Set primary image handler
  const handleSetPrimaryImage = async (imageId: number) => {
    await apiClient.patch(`/seller/products/${productId}/images/${imageId}/primary`);
    toast.success('Primary photo updated');
    queryClient.invalidateQueries({ queryKey: ['seller-product', productId] });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    updateMutation.mutate();
  };

  const categoryOptions = [
    { value: '', label: 'Select category...' },
    ...(categories || []).map((cat) => ({
      value: cat.id.toString(),
      label: cat.name,
    })),
  ];

  if (loadingProduct) {
    return (
      <div className="py-24 text-center text-xs text-brand-text-muted">
        Loading product details...
      </div>
    );
  }

  const canSubmitReview =
    product?.moderation_status === 'DRAFT' || product?.moderation_status === 'REJECTED';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title={`Edit: ${product?.name || 'Craft Product'}`}
        description="Update pricing, inventory, descriptions, and photographic showcase."
        breadcrumbs={[
          { label: 'Products', href: '/products' },
          { label: 'Edit Craft' },
        ]}
        action={
          <div className="flex items-center gap-2">
            <StatusBadge status={product?.moderation_status} size="md" />
            <Link href="/products">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-1" /> Back
              </Button>
            </Link>
          </div>
        }
      />

      {/* Moderation Rejection Notice */}
      {product?.moderation_status === 'REJECTED' && product.rejection_reason && (
        <div className="p-4 rounded border border-state-error/30 bg-state-error-soft text-xs text-state-error flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">Curator Revision Feedback:</span>
            <p className="mt-1">{product.rejection_reason}</p>
            <p className="mt-2 text-[11px] text-state-error/80">
              Please address the notes above and click &quot;Resubmit for Review&quot;.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded border border-state-error/30 bg-state-error-soft p-4 text-xs text-state-error">
          {error}
        </div>
      )}

      {/* Photos Section */}
      <Card className="p-6">
        <ImageUploader
          images={product?.images || []}
          onUpload={handleUploadImage}
          onDelete={handleDeleteImage}
          onSetPrimary={handleSetPrimaryImage}
        />
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Product Information */}
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-secondary border-b border-brand-border pb-2">
            Craft Identification & Details
          </h3>

          <Input
            label="Product Title"
            required
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Craft Category"
              required
              options={categoryOptions}
              value={formData.categoryId}
              onChange={(e) => handleChange('categoryId', e.target.value)}
            />

            <Input
              label="SKU (Stock Keeping Unit)"
              required
              value={formData.sku}
              onChange={(e) => handleChange('sku', e.target.value)}
            />
          </div>

          <Input
            label="Short Summary"
            value={formData.shortDescription}
            onChange={(e) => handleChange('shortDescription', e.target.value)}
          />

          <Textarea
            label="Detailed Craftsmanship Description"
            required
            rows={5}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
          />
        </Card>

        {/* Pricing & Inventory */}
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-secondary border-b border-brand-border pb-2">
            Pricing & Stock
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Retail Price (INR ₹)"
              type="number"
              step="0.01"
              min="1"
              required
              value={formData.price}
              onChange={(e) => handleChange('price', e.target.value)}
            />

            <Input
              label="Promotional / Sale Price (INR ₹)"
              type="number"
              step="0.01"
              min="0"
              value={formData.salePrice}
              onChange={(e) => handleChange('salePrice', e.target.value)}
            />

            <Input
              label="Inventory In Workshop"
              type="number"
              min="0"
              required
              value={formData.stockQuantity}
              onChange={(e) => handleChange('stockQuantity', e.target.value)}
            />
          </div>
        </Card>

        {/* Form Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-brand-border">
          {canSubmitReview ? (
            <Button
              type="button"
              variant="accent"
              onClick={() => submitReviewMutation.mutate()}
              isLoading={submitReviewMutation.isPending}
            >
              <Send className="h-4 w-4 mr-1.5" /> Submit for Review
            </Button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3">
            <Link href="/products">
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </Link>

            <Button type="submit" variant="primary" isLoading={updateMutation.isPending}>
              <Save className="h-4 w-4 mr-1.5" /> Save Changes
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

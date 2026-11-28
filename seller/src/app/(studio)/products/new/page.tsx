'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Category } from '@/types/product';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { toast } from 'sonner';
import { ArrowLeft, Save, Sparkles, Send } from 'lucide-react';

export default function NewProductPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    description: '',
    shortDescription: '',
    price: '',
    salePrice: '',
    sku: '',
    stockQuantity: '10',
  });

  const [submitForReviewAfterCreate, setSubmitForReviewAfterCreate] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Categories query
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await apiClient.get('/categories');
      return res.data?.data || [];
    },
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: formData.name.trim(),
        categoryId: parseInt(formData.categoryId, 10),
        description: formData.description.trim(),
        shortDescription: formData.shortDescription.trim() || undefined,
        price: parseFloat(formData.price),
        salePrice: formData.salePrice ? parseFloat(formData.salePrice) : null,
        sku: formData.sku.trim().toUpperCase(),
        stockQuantity: parseInt(formData.stockQuantity, 10),
      };

      const res = await apiClient.post('/seller/products', payload);
      const product = res.data?.data;

      if (submitForReviewAfterCreate && product?.id) {
        await apiClient.post(`/seller/products/${product.id}/submit-review`);
      }

      return product;
    },
    onSuccess: (product) => {
      toast.success(
        submitForReviewAfterCreate
          ? 'Product created and submitted for curator review!'
          : 'Draft product created! You can now add photos.'
      );
      router.push(`/products/${product.id}/edit`);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error?.message || err.message || 'Failed to create product';
      setError(msg);
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent, submitForReview = false) => {
    e.preventDefault();
    setError(null);

    if (!formData.name.trim()) {
      setError('Product title is required.');
      return;
    }
    if (!formData.categoryId) {
      setError('Please select a craft category.');
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setError('Please provide a valid selling price.');
      return;
    }
    if (!formData.sku.trim()) {
      setError('Product SKU is required for inventory tracking.');
      return;
    }
    if (!formData.description.trim()) {
      setError('Detailed product description is required.');
      return;
    }

    setSubmitForReviewAfterCreate(submitForReview);
    createMutation.mutate();
  };

  const categoryOptions = [
    { value: '', label: 'Select category...' },
    ...(categories || []).map((cat) => ({
      value: cat.id.toString(),
      label: cat.name,
    })),
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="List New Handmade Craft"
        description="Provide comprehensive details about your craft, materials used, pricing, and initial stock."
        breadcrumbs={[
          { label: 'Products', href: '/products' },
          { label: 'New Craft' },
        ]}
        action={
          <Link href="/products">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to Catalog
            </Button>
          </Link>
        }
      />

      {error && (
        <div className="rounded border border-state-error/30 bg-state-error-soft p-4 text-xs text-state-error">
          {error}
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
        {/* Core Product Information */}
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-secondary border-b border-brand-border pb-2">
            1. Craft Identification & Story
          </h3>

          <Input
            label="Product Title"
            required
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g. Handcrafted Terracotta Water Pitcher with Warli Motifs"
            helperText="Clear, descriptive titles perform best in search results."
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
              placeholder="e.g. TC-POT-001"
              helperText="Unique identifier for inventory management."
            />
          </div>

          <Input
            label="Short Summary"
            value={formData.shortDescription}
            onChange={(e) => handleChange('shortDescription', e.target.value)}
            placeholder="Brief 1-sentence highlight of this artisan craft."
          />

          <Textarea
            label="Detailed Craftsmanship Description"
            required
            rows={5}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Describe the artisan techniques, raw materials (e.g. organic clay, natural indigo), care instructions, and cultural provenance..."
            helperText="Curators look for authentic handmade detail when approving listings."
          />
        </Card>

        {/* Pricing & Inventory */}
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-text-secondary border-b border-brand-border pb-2">
            2. Pricing & Initial Stock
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
              placeholder="e.g. 1250.00"
            />

            <Input
              label="Promotional / Sale Price (INR ₹)"
              type="number"
              step="0.01"
              min="0"
              value={formData.salePrice}
              onChange={(e) => handleChange('salePrice', e.target.value)}
              placeholder="Optional discounted price"
              helperText="Must be less than regular retail price."
            />

            <Input
              label="Initial Inventory Quantity"
              type="number"
              min="0"
              required
              value={formData.stockQuantity}
              onChange={(e) => handleChange('stockQuantity', e.target.value)}
              placeholder="10"
              helperText="Number of ready-to-ship units in workshop."
            />
          </div>
        </Card>

        {/* Photo Upload Notice */}
        <div className="p-4 rounded border border-brand-border bg-brand-surface-muted/60 text-xs text-brand-text-secondary flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-brand-accent shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-brand-text-primary block">
              Product Photography Step
            </span>
            Once you save your listing details, you will immediately be able to upload multiple high-resolution photos and select your primary catalog thumbnail.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-brand-border">
          <Link href="/products">
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </Link>

          <Button
            type="submit"
            variant="outline"
            isLoading={createMutation.isPending && !submitForReviewAfterCreate}
          >
            <Save className="h-4 w-4 mr-1.5" /> Save as Draft
          </Button>

          <Button
            type="button"
            variant="primary"
            onClick={(e) => handleSubmit(e, true)}
            isLoading={createMutation.isPending && submitForReviewAfterCreate}
          >
            <Send className="h-4 w-4 mr-1.5" /> Save & Submit for Review
          </Button>
        </div>
      </form>
    </div>
  );
}

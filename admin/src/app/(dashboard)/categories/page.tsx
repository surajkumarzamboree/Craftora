'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi, CategoryPayload } from '@/features/categories/categoriesApi';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { resolveMediaUrl } from '@/lib/utils';
import { Category } from '@/types';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, Image as ImageIcon, Upload } from 'lucide-react';

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  // Create / Edit Dialog State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [sortOrder, setSortOrder] = useState<number>(0);

  // Image Upload State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Delete Dialog State
  const [deleteCategory, setDeleteCategory] = useState<Category | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories', search],
    queryFn: () => categoriesApi.list(search),
  });

  const categories = data?.data || [];

  const openCreateDialog = () => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setDescription('');
    setStatus('ACTIVE');
    setSortOrder(0);
    setImageFile(null);
    setImagePreview(null);
    setIsFormOpen(true);
  };

  const openEditDialog = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setStatus(cat.status);
    setSortOrder(cat.sort_order);
    setImageFile(null);
    setImagePreview(resolveMediaUrl(cat.image_url));
    setIsFormOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      let savedCat: Category;
      const payload: CategoryPayload = {
        name,
        slug: slug.trim() || undefined,
        description,
        status,
        sort_order: Number(sortOrder) || 0,
      };

      if (editingCategory) {
        savedCat = await categoriesApi.update(editingCategory.id, payload);
      } else {
        savedCat = await categoriesApi.create(payload);
      }

      // If user selected an image file, upload it now
      if (imageFile && savedCat.id) {
        savedCat = await categoriesApi.uploadImage(savedCat.id, imageFile);
      }

      return savedCat;
    },
    onSuccess: (saved) => {
      toast.success(
        editingCategory
          ? `Category "${saved.name}" updated successfully.`
          : `Category "${saved.name}" created successfully.`
      );
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['admin-category-dist'] });
      setIsFormOpen(false);
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to save category.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoriesApi.delete(id),
    onSuccess: () => {
      toast.success('Category deleted successfully.');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['admin-category-dist'] });
      setDeleteCategory(null);
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to delete category.');
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image file size must be less than 5MB.');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Category Management"
        description="Organize the handmade product catalog into structured artisan categories and hierarchies."
      >
        <Button onClick={openCreateDialog} size="sm" className="gap-1.5 h-9 text-xs">
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </PageHeader>

      {/* Search and Counts */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white rounded-lg border border-brand-neutral-border">
        <SearchInput
          placeholder="Search categories by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          className="w-full sm:w-80"
        />
        <div className="text-xs text-brand-text-secondary">
          Total Categories:{' '}
          <span className="font-semibold text-brand-text-primary tabular-nums">
            {categories.length}
          </span>
        </div>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Category</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Sort Order</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={6} className="h-32 text-center text-xs text-brand-text-secondary">
                Loading categories...
              </TableCell>
            </TableRow>
          ) : categories.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-32 text-center text-xs text-brand-text-secondary">
                No categories found. Click &quot;Add Category&quot; to create your first artisan category.
              </TableCell>
            </TableRow>
          ) : (
            categories.map((cat) => (
              <TableRow key={cat.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-md bg-brand-surface-muted border border-brand-neutral-border overflow-hidden shrink-0 flex items-center justify-center">
                      {cat.image_url ? (
                        <img
                          src={resolveMediaUrl(cat.image_url) || ''}
                          alt={cat.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="h-4 w-4 text-brand-text-secondary/60" />
                      )}
                    </div>
                    <span className="font-semibold text-brand-text-primary">{cat.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary font-mono">
                  {cat.slug}
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary max-w-xs truncate">
                  {cat.description || '—'}
                </TableCell>
                <TableCell className="text-xs text-brand-text-secondary tabular-nums">
                  {cat.sort_order}
                </TableCell>
                <TableCell>
                  <StatusBadge
                    type="user"
                    status={cat.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(cat)}
                      title="Edit Category"
                      className="h-8 w-8 p-0"
                    >
                      <Edit2 className="h-4 w-4 text-brand-text-secondary hover:text-brand-text-primary" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteCategory(cat)}
                      title="Delete Category"
                      className="h-8 w-8 p-0 text-state-error hover:bg-state-error-soft"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Add / Edit Category Dialog */}
      {isFormOpen && (
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? `Edit Category: ${editingCategory.name}` : 'Create Artisan Category'}
              </DialogTitle>
            </DialogHeader>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate();
              }}
              className="space-y-4 py-2"
            >
              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Category Name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Handmade Pottery & Ceramics"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  URL Slug (Optional — auto-generated from name if blank)
                </label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="e.g. handmade-pottery-ceramics"
                  className="font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Artisan and craft techniques featured in this category..."
                  className="w-full rounded-md border border-brand-neutral-border p-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-brand-text-primary mb-1">
                    Status
                  </label>
                  <Select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
                    className="text-xs"
                  >
                    <option value="ACTIVE">Active (Public)</option>
                    <option value="INACTIVE">Inactive (Hidden)</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-brand-text-primary mb-1">
                    Sort Order
                  </label>
                  <Input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    min={0}
                    className="tabular-nums"
                  />
                </div>
              </div>

              {/* Banner Image Upload & Preview */}
              <div>
                <label className="block text-xs font-medium text-brand-text-primary mb-1">
                  Category Thumbnail Banner (JPEG, PNG, WebP &bull; Max 5MB)
                </label>
                <div className="flex items-center gap-3">
                  <div className="h-16 w-16 rounded-md bg-brand-surface-muted border border-brand-neutral-border overflow-hidden shrink-0 flex items-center justify-center">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-brand-text-secondary/60" />
                    )}
                  </div>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-brand-neutral-border bg-white text-xs font-medium text-brand-text-primary hover:bg-brand-surface-muted transition-colors">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Choose Image</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <DialogFooter className="pt-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsFormOpen(false)}
                  disabled={saveMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!name.trim() || saveMutation.isPending}
                  isLoading={saveMutation.isPending}
                >
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteCategory && (
        <ConfirmDialog
          isOpen={!!deleteCategory}
          onClose={() => setDeleteCategory(null)}
          onConfirm={() => deleteMutation.mutate(deleteCategory.id)}
          title="Delete Category"
          description={`Are you sure you want to delete category "${deleteCategory.name}"? If products are linked to this category, the backend will prevent deletion.`}
          confirmLabel="Delete Category"
          isDestructive
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}

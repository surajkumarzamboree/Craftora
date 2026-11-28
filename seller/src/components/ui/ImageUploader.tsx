'use client';

import React, { useRef, useState } from 'react';
import { UploadCloud, X, Star } from 'lucide-react';
import { Button } from './Button';
import { ProductImage } from '@/types/product';
import { getMediaUrl } from '@/lib/utils';

interface ImageUploaderProps {
  images?: ProductImage[];
  onUpload: (file: File) => Promise<void>;
  onDelete?: (imageId: number) => Promise<void>;
  onSetPrimary?: (imageId: number) => Promise<void>;
  maxImages?: number;
  disabled?: boolean;
}

export function ImageUploader({
  images = [],
  onUpload,
  onDelete,
  onSetPrimary,
  maxImages = 6,
  disabled = false,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    try {
      setIsUploading(true);
      await onUpload(file);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-brand-text-secondary">
            Product Photography ({images.length} / {maxImages})
          </label>
          <p className="text-xs text-brand-text-muted mt-0.5">
            Upload clear, authentic photographs of your handmade product (JPEG, PNG, WEBP, max 5MB).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || isUploading || images.length >= maxImages}
          onClick={() => fileInputRef.current?.click()}
          isLoading={isUploading}
        >
          <UploadCloud className="h-4 w-4 mr-1.5" /> Upload Photo
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {images.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {images.map((img) => {
            const isPrimary = !!img.is_primary;
            return (
              <div
                key={img.id}
                className="group relative aspect-square rounded-lg border border-brand-border bg-brand-surface-muted overflow-hidden shadow-xs"
              >
                {/* Image */}
                <img
                  src={getMediaUrl(img.image_path)}
                  alt={img.alt_text || 'Handmade product photo'}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />

                {/* Primary Tag */}
                {isPrimary ? (
                  <span className="absolute top-2 left-2 bg-brand-primary text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow-xs">
                    Primary
                  </span>
                ) : (
                  onSetPrimary && (
                    <button
                      type="button"
                      onClick={() => onSetPrimary(img.id)}
                      title="Set as primary thumbnail"
                      className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 bg-white/90 hover:bg-white text-brand-text-primary text-[10px] font-medium px-2 py-0.5 rounded transition-all shadow-xs flex items-center gap-1"
                    >
                      <Star className="h-3 w-3 text-brand-accent" /> Set Primary
                    </button>
                  )
                )}

                {/* Delete button */}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(img.id)}
                    title="Remove photo"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 bg-white/90 hover:bg-white text-state-error rounded transition-all shadow-xs"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div
          onClick={() => !disabled && fileInputRef.current?.click()}
          className="cursor-pointer border-2 border-dashed border-brand-border hover:border-brand-primary rounded-lg p-8 flex flex-col items-center justify-center text-center transition-colors bg-white/50 hover:bg-white"
        >
          <UploadCloud className="h-10 w-10 text-brand-accent mb-2" />
          <p className="text-sm font-semibold text-brand-text-primary">Click to upload photos</p>
          <p className="text-xs text-brand-text-muted mt-1">High resolution images display best to customers</p>
        </div>
      )}
    </div>
  );
}

export type ProductStatus = 'ACTIVE' | 'INACTIVE';
export type ModerationStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ProductImage {
  id: number;
  product_id: number;
  image_path: string;
  alt_text?: string;
  is_primary: boolean | number;
  sort_order: number;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parent_id?: number | null;
  image_path?: string | null;
  is_active: boolean | number;
  product_count?: number;
}

export interface Product {
  id: number;
  seller_id: number;
  category_id: number;
  category_name?: string;
  name: string;
  slug: string;
  description: string;
  short_description?: string;
  price: number | string;
  sale_price?: number | string | null;
  sku: string;
  stock_quantity: number;
  status: ProductStatus;
  moderation_status: ModerationStatus;
  rejection_reason?: string | null;
  is_featured?: boolean | number;
  images?: ProductImage[];
  primary_image?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface CreateProductPayload {
  name: string;
  categoryId: number;
  description: string;
  shortDescription?: string;
  price: number;
  salePrice?: number | null;
  sku: string;
  stockQuantity: number;
}

export interface UpdateProductPayload {
  name?: string;
  categoryId?: number;
  description?: string;
  shortDescription?: string;
  price?: number;
  salePrice?: number | null;
  sku?: string;
  stockQuantity?: number;
  status?: ProductStatus;
}

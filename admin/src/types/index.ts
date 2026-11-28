export type UserRole = 'ADMIN' | 'SELLER' | 'CUSTOMER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  created_at?: string;
  updated_at?: string;
}

export type SellerVerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface SellerProfile {
  id: number;
  user_id: number;
  store_name: string;
  store_description?: string | null;
  business_address?: string | null;
  pan_number?: string | null;
  gst_number?: string | null;
  bank_account_number?: string | null;
  bank_ifsc?: string | null;
  bank_name?: string | null;
  verification_status: SellerVerificationStatus;
  verified_at?: string | null;
  rejection_reason?: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  user?: User;
  name?: string;
  email?: string;
  phone?: string;
  user_status?: UserStatus;
  products_count?: number;
  total_sales?: string;
}

export type CategoryStatus = 'ACTIVE' | 'INACTIVE';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  status: CategoryStatus;
  sort_order: number;
  products_count?: number;
  created_at: string;
  updated_at: string;
}

export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE';
export type ProductModerationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ProductImage {
  id: number;
  product_id: number;
  image_path: string;
  sort_order: number;
  is_primary: boolean;
  created_at?: string;
}

export interface Product {
  id: number;
  seller_id: number;
  category_id: number;
  name: string;
  slug: string;
  sku: string;
  price: string | number;
  stock_quantity: number;
  status: ProductStatus;
  moderation_status: ProductModerationStatus;
  is_featured: boolean;
  description?: string | null;
  material?: string | null;
  dimensions?: string | null;
  weight?: string | null;
  care_instructions?: string | null;
  moderation_notes?: string | null;
  created_at: string;
  updated_at: string;
  // Joined relations
  category_name?: string;
  seller_store_name?: string;
  seller_name?: string;
  primary_image?: string | null;
  images?: ProductImage[];
}

export type OrderStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'PARTIALLY_SHIPPED'
  | 'SHIPPED'
  | 'PARTIALLY_DELIVERED'
  | 'DELIVERED'
  | 'PARTIALLY_CANCELLED'
  | 'CANCELLED';

export type OrderItemFulfillmentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'COD' | 'SIMULATED_GATEWAY';

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  seller_id: number;
  product_name: string;
  sku: string;
  unit_price: string;
  quantity: number;
  subtotal: string;
  fulfillment_status: OrderItemFulfillmentStatus;
  tracking_number?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  cancelled_at?: string | null;
  seller_store_name?: string;
  seller_name?: string;
  image_url?: string | null;
}

export interface OrderAddress {
  id?: number;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface Order {
  id: number;
  order_number: string;
  customer_id: number;
  address_id: number;
  total_amount: string;
  shipping_fee: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  created_at: string;
  updated_at: string;
  // Extended fields
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  items_count?: number;
  items?: OrderItem[];
  shipping_address?: OrderAddress;
  payment?: PaymentRecord;
  history?: OrderHistoryEntry[];
}

export interface OrderHistoryEntry {
  id: number;
  order_id: number;
  from_status: string;
  to_status: string;
  changed_by: number;
  changed_by_name?: string;
  notes?: string | null;
  created_at: string;
}

export interface PaymentRecord {
  id: number;
  order_id: number;
  payment_method: PaymentMethod;
  amount: string;
  status: PaymentStatus;
  transaction_ref?: string | null;
  gateway_response?: any;
  created_at: string;
  updated_at: string;
  order_number?: string;
  customer_name?: string;
  adjustments?: PaymentAdjustment[];
}

export interface PaymentAdjustment {
  id: number;
  payment_id: number;
  order_id: number;
  adjustment_type: 'REFUND' | 'FEE';
  amount: string;
  reason?: string | null;
  created_at: string;
}

export interface AuditLog {
  id: number;
  user_id?: number | null;
  action: string;
  entity_type?: string | null;
  entity_id?: number | null;
  ip_address?: string | null;
  user_agent?: string | null;
  details?: any;
  created_at: string;
  user_email?: string;
  user_name?: string;
}

export interface DashboardMetrics {
  total_orders: number;
  total_revenue: string;
  active_sellers: number;
  active_customers: number;
  pending_seller_verifications: number;
  pending_product_moderations: number;
  low_stock_products: number;
}

export interface SalesAnalyticsPoint {
  period: string;
  order_count: number;
  revenue: string;
}

export interface TopProductMetric {
  product_id: number;
  product_name: string;
  seller_name?: string;
  units_sold: number;
  revenue: string;
}

export interface CategoryDistributionItem {
  category_id: number;
  name: string;
  product_count: number;
  order_count?: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message?: string;
  data: {
    items?: T[];
    [key: string]: any;
  };
  meta?: {
    total: number;
    page: number;
    limit: number;
    last_page?: number;
  };
}

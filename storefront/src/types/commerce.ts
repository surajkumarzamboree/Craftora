export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  status?: string;
  image_path?: string | null;
  product_count?: number;
}

export interface ProductImage {
  id: number;
  product_id: number;
  storage_path: string;
  image_path?: string;
  alt_text?: string;
  is_primary: boolean | number;
  sort_order: number;
}

export interface Product {
  id: number;
  seller_id: number;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  shop_name?: string;
  shop_slug?: string;
  shop_city?: string;
  shop_state?: string;
  shop_logo?: string | null;
  name: string;
  slug: string;
  sku: string;
  short_description?: string;
  description: string;
  price: number | string;
  sale_price?: number | string | null;
  stock_quantity: number;
  material?: string | null;
  dimensions?: string | null;
  weight?: string | null;
  care_instructions?: string | null;
  status: string;
  moderation_status: string;
  is_featured: boolean | number;
  primary_image?: string | null;
  images?: ProductImage[];
  created_at: string;
}

export interface ArtisanShop {
  id: number;
  user_id: number;
  shop_name: string;
  shop_slug: string;
  description?: string;
  city?: string;
  state?: string;
  logo_path?: string | null;
  products?: Product[];
}

export interface CartItem {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  product_name: string;
  product_slug: string;
  sku: string;
  price: number | string;
  stock_quantity: number;
  seller_id: number;
  shop_name: string;
  shop_slug: string;
  primary_image?: string | null;
  created_at?: string;
}

export interface Cart {
  items: CartItem[];
  itemCount: number;
  totalQuantity: number;
  subtotal: number | string;
  shipping: number | string;
  total: number | string;
}

export interface Address {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  address_line_1: string;
  address_line_2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean | number;
}

export interface AddressPayload {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
}

export interface SellerGroup {
  sellerId: number;
  shopName: string;
  shopSlug: string;
  subtotal: string;
  items: Array<{
    productId: number;
    productName: string;
    productSlug: string;
    sku: string;
    unitPrice: string;
    quantity: number;
    subtotal: string;
    primaryImage?: string | null;
  }>;
}

export interface CheckoutPreview {
  canCheckout: boolean;
  warnings: string[];
  sellerGroups: SellerGroup[];
  itemCount: number;
  totalQuantity: number;
  subtotal: string;
  shippingAmount: string;
  totalAmount: string;
  currency: string;
  deliveryAddress: Address | null;
  supportedPaymentMethods: string[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  seller_id: number;
  product_name_snapshot: string;
  sku_snapshot: string;
  quantity: number;
  unit_price: number | string;
  subtotal: number | string;
  fulfillment_status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  product_image_snapshot?: string | null;
  shop_name?: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  subtotal: number | string;
  shipping_amount: number | string;
  total_amount: number | string;
  currency: string;
  payment_method: 'CASH_ON_DELIVERY' | 'DEMO_ONLINE';
  payment_status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  order_status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  delivery_address_snapshot: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string | null;
    landmark?: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  customer_notes?: string | null;
  created_at: string;
  items?: OrderItem[];
}

export interface OrderTimeline {
  id: number;
  order_id: number;
  status_from?: string;
  status_to: string;
  comment?: string;
  created_at: string;
}

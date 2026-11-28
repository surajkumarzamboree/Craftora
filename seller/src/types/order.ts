export type FulfillmentStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  seller_id: number;
  product_name_snapshot: string;
  sku_snapshot: string;
  unit_price: number | string;
  quantity: number;
  subtotal: number | string;
  fulfillment_status: FulfillmentStatus;
  shipped_at?: string | null;
  delivered_at?: string | null;
  created_at: string;
  product_image?: string | null;
}

export interface SellerOrder {
  id: number;
  order_id?: number;
  order_number: string;
  customer_id: number;
  customer_name?: string;
  customer_email?: string;
  total_amount: number | string;
  seller_subtotal?: number | string;
  payment_method: string;
  payment_status: PaymentStatus;
  shipping_address_line1: string;
  shipping_address_line2?: string | null;
  shipping_city: string;
  shipping_state: string;
  shipping_postal_code: string;
  shipping_country?: string;
  created_at: string;
  items?: OrderItem[];
  item_count?: number;
  fulfillment_status?: FulfillmentStatus;
}

export interface OrderTimeline {
  id: number;
  order_id: number;
  status_from?: string;
  status_to: string;
  comment?: string;
  created_by?: string;
  created_at: string;
}

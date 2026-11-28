export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'ADMIN' | 'SELLER' | 'CUSTOMER';
  status: 'ACTIVE' | 'SUSPENDED';
  created_at: string;
  updated_at?: string;
  last_login_at?: string;
}

export interface SellerProfile {
  id: number;
  user_id: number;
  shop_name: string;
  shop_slug: string;
  description?: string;
  business_address: string;
  city: string;
  state: string;
  postal_code: string;
  verification_status: VerificationStatus;
  rejection_reason?: string | null;
  logo_path?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AuthState {
  user: User | null;
  sellerProfile: SellerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface RegisterSellerPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  phone: string;
  shopName: string;
  shopDescription?: string;
  businessAddress: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

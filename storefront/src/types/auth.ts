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

export interface CustomerProfile {
  user: User;
  role: 'CUSTOMER';
}

export interface RegisterCustomerPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

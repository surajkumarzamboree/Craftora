'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, LoginPayload, RegisterCustomerPayload } from '@/types/auth';
import { apiClient } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginPayload) => Promise<void>;
  register: (data: RegisterCustomerPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await apiClient.get('/auth/me');
      const data = res.data?.data;
      if (data?.user) {
        if (data.user.role === 'CUSTOMER') {
          setUser(data.user);
        } else {
          // If session is for SELLER or ADMIN, keep user null for storefront
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = async (data: LoginPayload) => {
    const res = await apiClient.post('/auth/login', data);
    const authData = res.data?.data;
    if (authData?.user?.role !== 'CUSTOMER') {
      await apiClient.post('/auth/logout');
      throw new Error('Access denied: Only customer accounts may log in to the Storefront.');
    }
    setUser(authData.user);
  };

  const register = async (data: RegisterCustomerPayload) => {
    const res = await apiClient.post('/auth/register/customer', data);
    const authData = res.data?.data;
    setUser(authData.user);
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      setUser(null);
    }
  };

  const refreshUser = async () => {
    await fetchCurrentUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user && user.role === 'CUSTOMER',
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, SellerProfile, RegisterSellerPayload, LoginPayload } from '@/types/auth';
import { apiClient } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  sellerProfile: SellerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginPayload) => Promise<void>;
  register: (data: RegisterSellerPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await apiClient.get('/auth/me');
      const data = res.data?.data;
      if (data?.user) {
        if (data.user.role !== 'SELLER') {
          // Non-sellers cannot use the seller studio
          setUser(null);
          setSellerProfile(null);
        } else {
          setUser(data.user);
          setSellerProfile(data.sellerProfile || null);
        }
      } else {
        setUser(null);
        setSellerProfile(null);
      }
    } catch {
      setUser(null);
      setSellerProfile(null);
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
    if (authData?.user?.role !== 'SELLER') {
      await apiClient.post('/auth/logout');
      throw new Error('Access denied: Only seller accounts may access the Seller Studio.');
    }
    setUser(authData.user);
    setSellerProfile(authData.sellerProfile || null);
  };

  const register = async (data: RegisterSellerPayload) => {
    const res = await apiClient.post('/auth/register/seller', data);
    const authData = res.data?.data;
    setUser(authData.user);
    setSellerProfile(authData.sellerProfile || null);
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      setUser(null);
      setSellerProfile(null);
    }
  };

  const refreshProfile = async () => {
    await fetchCurrentUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        sellerProfile,
        isAuthenticated: !!user && user.role === 'SELLER',
        isLoading,
        login,
        register,
        logout,
        refreshProfile,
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

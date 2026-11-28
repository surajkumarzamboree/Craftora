'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Cart, CartItem } from '@/types/commerce';
import { apiClient } from '@/lib/api';
import { useAuth } from './authContext';
import { toast } from 'sonner';

interface CartContextType {
  cart: Cart | null;
  items: CartItem[];
  itemCount: number;
  totalQuantity: number;
  subtotal: number;
  isLoading: boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (productId: number, quantity?: number) => Promise<boolean>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    try {
      setIsLoading(true);
      const res = await apiClient.get('/cart');
      const data = res.data?.data;
      if (data) {
        setCart({
          items: data.items || [],
          itemCount: data.itemCount || (data.items ? data.items.length : 0),
          totalQuantity: data.totalQuantity || 0,
          subtotal: data.subtotal || 0,
          shipping: data.shipping || 0,
          total: data.total || data.subtotal || 0,
        });
      } else {
        setCart(null);
      }
    } catch {
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId: number, quantity = 1): Promise<boolean> => {
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to your shopping bag.');
      return false;
    }
    try {
      setIsLoading(true);
      await apiClient.post('/cart/items', { productId, quantity });
      toast.success('Added handcrafted item to your bag!');
      await fetchCart();
      setIsCartOpen(true);
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || 'Failed to add item to bag';
      toast.error(msg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (productId: number, quantity: number) => {
    if (!isAuthenticated) return;
    try {
      if (quantity <= 0) {
        await removeFromCart(productId);
        return;
      }
      setIsLoading(true);
      await apiClient.patch(`/cart/items/${productId}`, { quantity });
      await fetchCart();
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || 'Failed to update quantity';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromCart = async (productId: number) => {
    if (!isAuthenticated) return;
    try {
      setIsLoading(true);
      await apiClient.delete(`/cart/items/${productId}`);
      toast.success('Item removed from your bag.');
      await fetchCart();
    } catch (err: any) {
      toast.error('Failed to remove item');
    } finally {
      setIsLoading(false);
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) return;
    try {
      setIsLoading(true);
      await apiClient.delete('/cart');
      setCart(null);
    } catch {
      toast.error('Failed to clear cart');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart?.items || [],
        itemCount: cart?.itemCount || 0,
        totalQuantity: cart?.totalQuantity || 0,
        subtotal: Number(cart?.subtotal || 0),
        isLoading,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart: fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

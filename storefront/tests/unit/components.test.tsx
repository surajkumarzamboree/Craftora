import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ProductCard } from '@/components/ui/ProductCard';
import { AuthProvider } from '@/context/authContext';
import { CartProvider } from '@/context/cartContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

describe('Storefront UI Components', () => {
  it('renders button with label and variants', () => {
    render(<Button variant="primary">Add to Bag</Button>);
    expect(screen.getByRole('button', { name: /add to bag/i })).toBeDefined();
  });

  it('renders input with label and helper text', () => {
    render(
      <Input
        label="Postal Code"
        placeholder="560038"
        helperText="Enter 6-digit PIN"
      />
    );
    expect(screen.getByLabelText(/postal code/i)).toBeDefined();
    expect(screen.getByText(/enter 6-digit pin/i)).toBeDefined();
  });

  it('renders product card with artisan badge and price', () => {
    const mockProduct: any = {
      id: 1,
      name: 'Terracotta Hand-thrown Vase',
      slug: 'terracotta-hand-thrown-vase',
      price: 1850,
      stock_quantity: 12,
      category_name: 'Clay & Pottery',
      shop_name: 'Mitti Crafts',
      primary_image: '/uploads/vase.jpg',
    };

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <CartProvider>
            <ProductCard product={mockProduct} />
          </CartProvider>
        </AuthProvider>
      </QueryClientProvider>
    );

    expect(screen.getByText(/terracotta hand-thrown vase/i)).toBeDefined();
    expect(screen.getByText(/mitti crafts/i)).toBeDefined();
    expect(screen.getByText(/clay & pottery/i)).toBeDefined();
    expect(screen.getByText(/₹1,850/i)).toBeDefined();
  });
});

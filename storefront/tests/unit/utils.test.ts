import { describe, it, expect } from 'vitest';
import { formatINR, formatDate, resolveMediaUrl, cn } from '@/lib/utils';

describe('Storefront Utility Functions', () => {
  it('formats INR correctly with rupee symbol and Indian grouping', () => {
    expect(formatINR(1500)).toBe('₹1,500');
    expect(formatINR(24500)).toBe('₹24,500');
    expect(formatINR('3999')).toBe('₹3,999');
    expect(formatINR(0)).toBe('₹0');
  });

  it('formats dates consistently', () => {
    const formatted = formatDate('2026-11-26T10:00:00Z');
    expect(formatted).toBeDefined();
    expect(typeof formatted).toBe('string');
  });

  it('resolves media URLs accurately', () => {
    expect(resolveMediaUrl(null)).toBe('/placeholder-craft.jpg');
    expect(resolveMediaUrl(undefined)).toBe('/placeholder-craft.jpg');
    expect(resolveMediaUrl('https://example.com/artisan.jpg')).toBe('https://example.com/artisan.jpg');
    expect(resolveMediaUrl('/media/pottery.jpg')).toBe('http://localhost:8080/api/v1/media/pottery.jpg');
    expect(resolveMediaUrl('media/pottery.jpg')).toBe('http://localhost:8080/api/v1/media/pottery.jpg');
  });

  it('combines class names cleanly using cn', () => {
    expect(cn('bg-white', 'text-black')).toBe('bg-white text-black');
    expect(cn('p-4', false && 'hidden', 'text-sm')).toBe('p-4 text-sm');
  });
});

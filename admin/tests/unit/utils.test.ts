import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate, resolveMediaUrl } from '@/lib/utils';

describe('Frontend Utilities', () => {
  describe('formatCurrency', () => {
    it('formats numeric values in Indian Rupees with 2 decimal places', () => {
      const formatted = formatCurrency(1250);
      expect(formatted).toContain('1,250.00');
    });

    it('formats string decimal inputs accurately', () => {
      const formatted = formatCurrency('499.50');
      expect(formatted).toContain('499.50');
    });

    it('handles zero gracefully', () => {
      const formatted = formatCurrency(0);
      expect(formatted).toContain('0.00');
    });

    it('handles null or undefined by returning ₹0.00 fallback', () => {
      expect(formatCurrency(null)).toContain('0.00');
      expect(formatCurrency(undefined)).toContain('0.00');
      expect(formatCurrency('invalid')).toContain('0.00');
    });
  });

  describe('formatDate', () => {
    it('formats ISO datetime strings into readable format', () => {
      const formatted = formatDate('2026-11-25T14:30:00Z');
      expect(formatted).toContain('2026');
      expect(formatted).toContain('Nov');
    });

    it('returns placeholder dash for null or undefined dates', () => {
      expect(formatDate(null)).toBe('—');
      expect(formatDate(undefined)).toBe('—');
    });
  });

  describe('resolveMediaUrl', () => {
    it('returns null for empty or null paths', () => {
      expect(resolveMediaUrl(null)).toBeNull();
      expect(resolveMediaUrl(undefined)).toBeNull();
      expect(resolveMediaUrl('')).toBeNull();
    });

    it('preserves absolute URLs intact', () => {
      expect(resolveMediaUrl('http://cdn.example.com/photo.jpg')).toBe(
        'http://cdn.example.com/photo.jpg'
      );
      expect(resolveMediaUrl('https://example.com/img.png')).toBe(
        'https://example.com/img.png'
      );
    });

    it('prepends API media base URL for relative paths', () => {
      const resolved = resolveMediaUrl('categories/pottery.jpg');
      expect(resolved).toContain('/media/categories/pottery.jpg');
    });
  });
});

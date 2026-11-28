import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate, formatDateTime, getMediaUrl, cn } from '@/lib/utils';

describe('Seller Studio Utilities', () => {
  describe('formatCurrency', () => {
    it('formats numeric values in Indian Rupees (INR)', () => {
      const res = formatCurrency(1250);
      expect(res).toContain('1,250.00');
    });

    it('formats decimal string values', () => {
      const res = formatCurrency('499.75');
      expect(res).toContain('499.75');
    });

    it('handles zero cleanly', () => {
      const res = formatCurrency(0);
      expect(res).toContain('0.00');
    });

    it('handles null, undefined, and NaN gracefully', () => {
      expect(formatCurrency(null)).toBe('₹0.00');
      expect(formatCurrency(undefined)).toBe('₹0.00');
      expect(formatCurrency('abc')).toBe('₹0.00');
    });
  });

  describe('formatDate', () => {
    it('formats valid ISO date string', () => {
      const res = formatDate('2026-11-25T10:00:00Z');
      expect(res).toContain('2026');
      expect(res).toContain('Nov');
    });

    it('returns dash placeholder for falsy inputs', () => {
      expect(formatDate(null)).toBe('—');
      expect(formatDate(undefined)).toBe('—');
      expect(formatDate('')).toBe('—');
    });
  });

  describe('formatDateTime', () => {
    it('formats valid date and time', () => {
      const res = formatDateTime('2026-11-25T10:30:00Z');
      expect(res).toContain('2026');
    });

    it('returns dash for falsy inputs', () => {
      expect(formatDateTime(null)).toBe('—');
      expect(formatDateTime(undefined)).toBe('—');
    });
  });

  describe('getMediaUrl', () => {
    it('returns empty string for empty input', () => {
      expect(getMediaUrl(null)).toBe('');
      expect(getMediaUrl(undefined)).toBe('');
      expect(getMediaUrl('')).toBe('');
    });

    it('returns original URL if already absolute http', () => {
      const url = 'http://example.com/artisan.jpg';
      expect(getMediaUrl(url)).toBe(url);
    });

    it('prefixes local storage path with media endpoint', () => {
      const path = 'sellers/logos/artisan-1.webp';
      const res = getMediaUrl(path);
      expect(res).toContain('/api/v1/media/sellers/logos/artisan-1.webp');
    });
  });

  describe('cn (Classnames merger)', () => {
    it('merges tailwind class names properly', () => {
      const result = cn('px-2 py-1', 'px-4', { 'bg-red-500': true, 'bg-blue-500': false });
      expect(result).toBe('py-1 px-4 bg-red-500');
    });
  });
});

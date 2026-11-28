import { describe, it, expect } from 'vitest';
import {
  USER_STATUS_CONFIG,
  SELLER_VERIFICATION_CONFIG,
  PRODUCT_STATUS_CONFIG,
  ORDER_STATUS_CONFIG,
  PAYMENT_STATUS_CONFIG,
} from '@/constants/status';

describe('Status Presentation System', () => {
  it('maps all User statuses to accessible labels and badges', () => {
    expect(USER_STATUS_CONFIG.ACTIVE.label).toBe('Active');
    expect(USER_STATUS_CONFIG.ACTIVE.badgeVariant).toBe('success');
    expect(USER_STATUS_CONFIG.SUSPENDED.label).toBe('Suspended');
    expect(USER_STATUS_CONFIG.SUSPENDED.badgeVariant).toBe('error');
  });

  it('maps Seller verification states accurately', () => {
    expect(SELLER_VERIFICATION_CONFIG.PENDING.label).toBe('Pending Review');
    expect(SELLER_VERIFICATION_CONFIG.PENDING.badgeVariant).toBe('warning');
    expect(SELLER_VERIFICATION_CONFIG.APPROVED.label).toBe('Approved');
    expect(SELLER_VERIFICATION_CONFIG.APPROVED.badgeVariant).toBe('success');
    expect(SELLER_VERIFICATION_CONFIG.REJECTED.label).toBe('Rejected');
    expect(SELLER_VERIFICATION_CONFIG.REJECTED.badgeVariant).toBe('error');
  });

  it('maps Order fulfillment states accurately', () => {
    expect(ORDER_STATUS_CONFIG.PENDING.badgeVariant).toBe('warning');
    expect(ORDER_STATUS_CONFIG.PROCESSING.badgeVariant).toBe('info');
    expect(ORDER_STATUS_CONFIG.SHIPPED.badgeVariant).toBe('info');
    expect(ORDER_STATUS_CONFIG.DELIVERED.badgeVariant).toBe('success');
    expect(ORDER_STATUS_CONFIG.CANCELLED.badgeVariant).toBe('error');
  });

  it('maps Payment statuses accurately', () => {
    expect(PAYMENT_STATUS_CONFIG.PAID.badgeVariant).toBe('success');
    expect(PAYMENT_STATUS_CONFIG.PENDING.badgeVariant).toBe('warning');
    expect(PAYMENT_STATUS_CONFIG.FAILED.badgeVariant).toBe('error');
    expect(PAYMENT_STATUS_CONFIG.REFUNDED.badgeVariant).toBe('neutral');
  });
});

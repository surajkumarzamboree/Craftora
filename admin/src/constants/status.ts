export interface StatusConfig {
  label: string;
  color: string; // Tailwind class set
  badgeVariant: 'default' | 'success' | 'warning' | 'error' | 'info' | 'neutral';
}

export const USER_STATUS_CONFIG: Record<string, StatusConfig> = {
  ACTIVE: {
    label: 'Active',
    color: 'bg-state-success-soft text-state-success border-state-success/20',
    badgeVariant: 'success',
  },
  INACTIVE: {
    label: 'Inactive',
    color: 'bg-brand-surface-muted text-brand-text-secondary border-brand-neutral-border',
    badgeVariant: 'neutral',
  },
  SUSPENDED: {
    label: 'Suspended',
    color: 'bg-state-error-soft text-state-error border-state-error/20',
    badgeVariant: 'error',
  },
};

export const SELLER_VERIFICATION_CONFIG: Record<string, StatusConfig> = {
  PENDING: {
    label: 'Pending Review',
    color: 'bg-state-warning-soft text-state-warning border-state-warning/20',
    badgeVariant: 'warning',
  },
  APPROVED: {
    label: 'Approved',
    color: 'bg-state-success-soft text-state-success border-state-success/20',
    badgeVariant: 'success',
  },
  REJECTED: {
    label: 'Rejected',
    color: 'bg-state-error-soft text-state-error border-state-error/20',
    badgeVariant: 'error',
  },
  SUSPENDED: {
    label: 'Suspended',
    color: 'bg-state-error-soft text-state-error border-state-error/20',
    badgeVariant: 'error',
  },
};

export const PRODUCT_STATUS_CONFIG: Record<string, StatusConfig> = {
  DRAFT: {
    label: 'Draft',
    color: 'bg-brand-surface-muted text-brand-text-secondary border-brand-neutral-border',
    badgeVariant: 'neutral',
  },
  ACTIVE: {
    label: 'Active',
    color: 'bg-state-success-soft text-state-success border-state-success/20',
    badgeVariant: 'success',
  },
  INACTIVE: {
    label: 'Inactive',
    color: 'bg-brand-surface-muted text-brand-text-secondary border-brand-neutral-border',
    badgeVariant: 'neutral',
  },
};

export const PRODUCT_MODERATION_CONFIG: Record<string, StatusConfig> = {
  PENDING: {
    label: 'Pending Approval',
    color: 'bg-state-warning-soft text-state-warning border-state-warning/20',
    badgeVariant: 'warning',
  },
  APPROVED: {
    label: 'Approved',
    color: 'bg-state-success-soft text-state-success border-state-success/20',
    badgeVariant: 'success',
  },
  REJECTED: {
    label: 'Rejected',
    color: 'bg-state-error-soft text-state-error border-state-error/20',
    badgeVariant: 'error',
  },
};

export const ORDER_STATUS_CONFIG: Record<string, StatusConfig> = {
  PENDING: {
    label: 'Pending',
    color: 'bg-state-warning-soft text-state-warning border-state-warning/20',
    badgeVariant: 'warning',
  },
  PROCESSING: {
    label: 'Processing',
    color: 'bg-state-info-soft text-state-info border-state-info/20',
    badgeVariant: 'info',
  },
  PARTIALLY_SHIPPED: {
    label: 'Partially Shipped',
    color: 'bg-state-info-soft text-state-info border-state-info/20',
    badgeVariant: 'info',
  },
  SHIPPED: {
    label: 'Shipped',
    color: 'bg-state-info-soft text-state-info border-state-info/20',
    badgeVariant: 'info',
  },
  PARTIALLY_DELIVERED: {
    label: 'Partially Delivered',
    color: 'bg-state-success-soft text-state-success border-state-success/20',
    badgeVariant: 'success',
  },
  DELIVERED: {
    label: 'Delivered',
    color: 'bg-state-success-soft text-state-success border-state-success/20',
    badgeVariant: 'success',
  },
  PARTIALLY_CANCELLED: {
    label: 'Partially Cancelled',
    color: 'bg-state-error-soft text-state-error border-state-error/20',
    badgeVariant: 'error',
  },
  CANCELLED: {
    label: 'Cancelled',
    color: 'bg-state-error-soft text-state-error border-state-error/20',
    badgeVariant: 'error',
  },
};

export const PAYMENT_STATUS_CONFIG: Record<string, StatusConfig> = {
  PENDING: {
    label: 'Pending',
    color: 'bg-state-warning-soft text-state-warning border-state-warning/20',
    badgeVariant: 'warning',
  },
  PAID: {
    label: 'Paid',
    color: 'bg-state-success-soft text-state-success border-state-success/20',
    badgeVariant: 'success',
  },
  FAILED: {
    label: 'Failed',
    color: 'bg-state-error-soft text-state-error border-state-error/20',
    badgeVariant: 'error',
  },
  REFUNDED: {
    label: 'Refunded',
    color: 'bg-brand-surface-muted text-brand-text-secondary border-brand-neutral-border',
    badgeVariant: 'neutral',
  },
};

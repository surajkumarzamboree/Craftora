import React from 'react';
import { Badge } from '@/components/ui/badge';
import {
  USER_STATUS_CONFIG,
  SELLER_VERIFICATION_CONFIG,
  PRODUCT_STATUS_CONFIG,
  PRODUCT_MODERATION_CONFIG,
  ORDER_STATUS_CONFIG,
  PAYMENT_STATUS_CONFIG,
} from '@/constants/status';

interface StatusBadgeProps {
  type: 'user' | 'seller' | 'product_status' | 'product_moderation' | 'order' | 'payment';
  status: string;
  className?: string;
}

export function StatusBadge({ type, status, className }: StatusBadgeProps) {
  const normStatus = (status || '').toUpperCase();

  let config: {
    label: string;
    badgeVariant: 'default' | 'success' | 'warning' | 'error' | 'info' | 'neutral';
  } = {
    label: status,
    badgeVariant: 'neutral',
  };

  if (type === 'user' && USER_STATUS_CONFIG[normStatus]) {
    config = USER_STATUS_CONFIG[normStatus];
  } else if (type === 'seller' && SELLER_VERIFICATION_CONFIG[normStatus]) {
    config = SELLER_VERIFICATION_CONFIG[normStatus];
  } else if (type === 'product_status' && PRODUCT_STATUS_CONFIG[normStatus]) {
    config = PRODUCT_STATUS_CONFIG[normStatus];
  } else if (type === 'product_moderation' && PRODUCT_MODERATION_CONFIG[normStatus]) {
    config = PRODUCT_MODERATION_CONFIG[normStatus];
  } else if (type === 'order' && ORDER_STATUS_CONFIG[normStatus]) {
    config = ORDER_STATUS_CONFIG[normStatus];
  } else if (type === 'payment' && PAYMENT_STATUS_CONFIG[normStatus]) {
    config = PAYMENT_STATUS_CONFIG[normStatus];
  }

  return (
    <Badge variant={config.badgeVariant} className={className}>
      {config.label}
    </Badge>
  );
}

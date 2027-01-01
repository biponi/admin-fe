/**
 * StatusBadge Component
 * Displays status badges with proper styling and animations
 */

import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  RefreshCw,
  Package,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Undo2,
  PackageX,
  Truck,
  PauseCircle,
  Wallet,
  PieChart,
  CircleOff,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { scaleUp } from '../lib/animations';
import type { OrderStatus, DeliveryStatus } from '../types';

interface StatusBadgeProps {
  status: OrderStatus | DeliveryStatus | string;
  type?: 'order' | 'delivery' | 'payment' | 'fraud';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  provider?: string;
  className?: string;
}

const statusConfig: Record<
  string,
  {
    label: string;
    color: string;
    icon?: LucideIcon;
    pulse?: boolean;
  }
> = {
  // Order statuses
  pending: {
    label: 'Pending',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
  },
  processing: {
    label: 'Processing',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: RefreshCw,
    pulse: true,
  },
  shipped: {
    label: 'Shipped',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: Package,
  },
  completed: {
    label: 'Completed',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelled',
    color: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
  cancel: {
    label: 'Cancelled',
    color: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
  failed: {
    label: 'Failed',
    color: 'bg-muted text-muted-foreground border-border',
    icon: AlertTriangle,
  },
  return: {
    label: 'Returned',
    color: 'bg-orange-50 text-orange-700 border-orange-200',
    icon: Undo2,
  },

  // Delivery statuses
  not_shipped: {
    label: 'Not Shipped',
    color: 'bg-muted text-muted-foreground border-border',
    icon: PackageX,
  },
  in_transit: {
    label: 'In Transit',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Truck,
  },
  delivered: {
    label: 'Delivered',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
  hold: {
    label: 'On Hold',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: PauseCircle,
  },

  // Payment statuses
  paid: {
    label: 'Paid',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: Wallet,
  },
  partial: {
    label: 'Partial',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: PieChart,
  },
  unpaid: {
    label: 'Unpaid',
    color: 'bg-red-50 text-red-700 border-red-200',
    icon: CircleOff,
  },

  // Fraud risk levels
  green: {
    label: 'Low Risk',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: ShieldCheck,
  },
  yellow: {
    label: 'Medium Risk',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: ShieldAlert,
  },
  red: {
    label: 'High Risk',
    color: 'bg-red-50 text-red-700 border-red-200',
    icon: ShieldX,
  },
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

const iconSizeClasses = {
  sm: 'h-3 w-3',
  md: 'h-3.5 w-3.5',
  lg: 'h-4 w-4',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type = 'order',
  size = 'md',
  animated = true,
  provider,
  className,
}) => {
  const config = statusConfig[status.toLowerCase()] || {
    label: status,
    color: 'bg-muted text-muted-foreground border-border',
  };
  const Icon = config.icon;

  const badgeContent = (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold transition-colors',
        config.color,
        sizeClasses[size],
        className
      )}
    >
      {Icon && (
        <Icon
          className={cn(
            iconSizeClasses[size],
            'shrink-0',
            config.pulse && 'animate-pulse [animation-duration:2.5s]'
          )}
        />
      )}
      <span>{config.label}</span>
      {provider && status.toLowerCase() === 'shipped' && (
        <span className="opacity-75">({provider})</span>
      )}
    </span>
  );

  if (animated) {
    return (
      <motion.div
        variants={scaleUp}
        initial="hidden"
        animate="visible"
        className="inline-block"
      >
        {badgeContent}
      </motion.div>
    );
  }

  return badgeContent;
};

// Specialized status badge components
export const OrderStatusBadge: React.FC<Omit<StatusBadgeProps, 'type'>> = (props) => (
  <StatusBadge {...props} type="order" />
);

export const DeliveryStatusBadge: React.FC<Omit<StatusBadgeProps, 'type'>> = (props) => (
  <StatusBadge {...props} type="delivery" />
);

export const PaymentStatusBadge: React.FC<Omit<StatusBadgeProps, 'type'>> = (props) => (
  <StatusBadge {...props} type="payment" />
);

export const FraudRiskBadge: React.FC<Omit<StatusBadgeProps, 'type'>> = (props) => (
  <StatusBadge {...props} type="fraud" />
);

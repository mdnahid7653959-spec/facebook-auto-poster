import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  status?: string;
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  status,
  size = 'md',
  dot = true,
  className,
}) => {
  let resolvedVariant = variant;

  if (status) {
    const s = status.toUpperCase();
    if (s === 'READY' || s === 'POSTED' || s === 'SUCCESS') resolvedVariant = 'success';
    else if (s === 'PENDING' || s === 'WAITING_FOR_USER' || s === 'WARNING') resolvedVariant = 'warning';
    else if (s === 'IN_PROGRESS' || s === 'INFO') resolvedVariant = 'info';
    else if (s === 'FAILED' || s === 'DANGER' || s === 'ERROR') resolvedVariant = 'danger';
    else if (s === 'SKIPPED' || s === 'DISABLED') resolvedVariant = 'default';
  }

  const variantStyles = {
    default: 'bg-surface-raised text-ink-secondary border-hairline',
    success: 'bg-semantic-positive/10 text-semantic-positive border-semantic-positive/25',
    warning: 'bg-semantic-warning/10 text-semantic-warning border-semantic-warning/25',
    danger: 'bg-semantic-negative/10 text-semantic-negative border-semantic-negative/25',
    info: 'bg-accent/15 text-accent-text border-accent-soft/30',
    purple: 'bg-accent/15 text-accent-text border-accent-soft/30',
  };

  const sizeStyles = {
    sm: 'text-[11px] leading-4 px-2 py-0.5',
    md: 'text-xs leading-4 px-2.5 py-1',
  };

  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center gap-1.5 font-medium rounded-md border tabular-nums',
          variantStyles[resolvedVariant],
          sizeStyles[size],
          className
        )
      )}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80 flex-shrink-0" />}
      {children}
    </span>
  );
};

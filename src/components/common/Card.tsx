import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  headerAction,
  footer,
  children,
  className,
  bodyClassName,
  noPadding = false,
}) => {
  return (
    <div
      className={twMerge(
        clsx(
          'bg-surface-card border border-hairline rounded-xl overflow-hidden',
          className
        )
      )}
    >
      {(title || headerAction) && (
        <div className="px-5 py-4 border-b border-hairline flex items-center justify-between gap-4">
          <div className="min-w-0">
            {title && <h3 className="text-sm font-medium text-ink-primary leading-5">{title}</h3>}
            {subtitle && <p className="text-xs text-ink-muted mt-0.5 leading-4">{subtitle}</p>}
          </div>
          {headerAction && <div className="flex items-center gap-2 flex-shrink-0">{headerAction}</div>}
        </div>
      )}

      <div className={noPadding ? bodyClassName : twMerge(clsx('p-5', bodyClassName))}>{children}</div>

      {footer && (
        <div className="px-5 py-3 bg-surface-deep/60 border-t border-hairline">{footer}</div>
      )}
    </div>
  );
};

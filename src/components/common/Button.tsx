import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'outline' | 'danger' | 'success' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className,
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-lg transition-[color,background-color,border-color,opacity,transform] duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-surface-bg disabled:opacity-45 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const sizeStyles = {
    sm: 'h-8 text-xs px-3 gap-1.5',
    md: 'h-9 text-[13px] px-4 gap-2',
    lg: 'h-10 text-sm px-5 gap-2',
  };

  const variantStyles = {
    primary: 'bg-ink-primary hover:bg-white text-surface-bg shadow-highlight',
    accent: 'bg-accent hover:bg-accent-hover text-white shadow-highlight',
    secondary: 'bg-surface-raised hover:bg-surface-hover text-ink-primary border border-hairline',
    outline: 'border border-hairline-strong hover:bg-surface-raised text-ink-secondary hover:text-ink-primary bg-transparent',
    danger: 'bg-semantic-negative/15 hover:bg-semantic-negative/25 text-semantic-negative border border-semantic-negative/30',
    success: 'bg-semantic-positive/15 hover:bg-semantic-positive/25 text-semantic-positive border border-semantic-positive/30',
    ghost: 'text-ink-secondary hover:text-ink-primary hover:bg-surface-raised',
  };

  return (
    <button
      className={twMerge(clsx(baseStyles, sizeStyles[size], variantStyles[variant], className))}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin h-3.5 w-3.5 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z" />
        </svg>
      ) : icon ? (
        <span className="flex-shrink-0 flex items-center">{icon}</span>
      ) : null}
      <span>{children}</span>
    </button>
  );
};

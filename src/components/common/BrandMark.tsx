import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Flat geometric dispatch mark: stacked group card behind a forward queue frame.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 28, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="7" fill="#2563EB" />
      <rect x="6" y="7" width="11" height="10" rx="2" stroke="#EDEDED" strokeOpacity="0.45" strokeWidth="1.5" />
      <rect x="10" y="11" width="12" height="10" rx="2" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.6" />
      <path d="M13.5 16H18.5M18.5 16L16.5 14M18.5 16L16.5 18" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

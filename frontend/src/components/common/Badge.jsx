import React from 'react';
import clsx from 'clsx';

/**
 * Badge - Status badge component
 * @param {ReactNode} children - Badge content
 * @param {string} variant - Badge color variant
 * @param {string} size - Badge size (sm, md, lg)
 * @param {boolean} dot - Whether to show a dot indicator
 * @param {string} className - Additional CSS classes
 */
const Badge = ({ 
  children, 
  variant = 'primary',
  size = 'md',
  dot = false,
  className 
}) => {
  const variants = {
    primary: 'bg-primary-100 text-primary-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    error: 'bg-red-100 text-red-800', // alias for danger
    info: 'bg-blue-100 text-blue-800',
    gray: 'bg-gray-100 text-gray-800',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
    lg: 'px-3 py-1 text-sm',
  };

  const dotVariants = {
    primary: 'bg-primary-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    danger: 'bg-red-600',
    error: 'bg-red-600', // alias for danger
    info: 'bg-blue-600',
    gray: 'bg-gray-600',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full font-medium',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${dotVariants[variant]}`} />
      )}
      {children}
    </span>
  );
};

export default Badge;

import React from 'react';
import clsx from 'clsx';

/**
 * Card - Reusable card container
 * @param {ReactNode} children - Card content
 * @param {string} className - Additional CSS classes
 * @param {function} onClick - Click handler (makes card clickable)
 * @param {boolean} hover - Whether to show hover effect
 * @param {string} padding - Padding size (none, sm, md, lg)
 */
const Card = ({ 
  children, 
  className, 
  onClick, 
  hover = false,
  padding = 'md'
}) => {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={clsx(
        'bg-white rounded-lg shadow-md',
        paddingClasses[padding],
        hover && 'transition-shadow hover:shadow-lg',
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;

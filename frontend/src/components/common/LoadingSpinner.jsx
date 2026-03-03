import React from 'react';

/**
 * LoadingSpinner - Loading state indicator
 * @param {string} message - Loading message to display
 * @param {string} size - Spinner size (sm, md, lg)
 * @param {boolean} fullScreen - Whether to take full screen
 */
const LoadingSpinner = ({ 
  message = 'Loading...', 
  size = 'md',
  fullScreen = false 
}) => {
  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  };

  const containerClass = fullScreen 
    ? 'flex flex-col items-center justify-center min-h-screen'
    : 'flex flex-col items-center justify-center min-h-[400px]';

  return (
    <div className={containerClass}>
      <div className={`animate-spin rounded-full border-b-2 border-primary-600 ${sizeClasses[size]}`}></div>
      {message && <p className="mt-4 text-gray-600">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;

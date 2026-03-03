import React from 'react';
import { AlertCircle, XCircle } from 'lucide-react';

/**
 * ErrorMessage - Error display component
 * @param {string} message - Error message to display
 * @param {string} title - Error title
 * @param {function} onRetry - Optional retry handler
 * @param {function} onDismiss - Optional dismiss handler
 * @param {string} variant - Error variant (error, warning, info)
 */
const ErrorMessage = ({ 
  message, 
  title,
  onRetry,
  onDismiss,
  variant = 'error'
}) => {
  const variants = {
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: 'text-red-600',
      Icon: XCircle,
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-800',
      icon: 'text-yellow-600',
      Icon: AlertCircle,
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: 'text-blue-600',
      Icon: AlertCircle,
    },
  };

  const style = variants[variant];
  const Icon = style.Icon;

  return (
    <div className={`p-4 ${style.bg} border ${style.border} rounded-lg`}>
      <div className="flex items-start">
        <Icon className={`h-5 w-5 ${style.icon} mr-3 flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          {title && (
            <h3 className={`font-semibold ${style.text} mb-1`}>
              {title}
            </h3>
          )}
          <p className={`text-sm ${style.text}`}>{message}</p>
          {(onRetry || onDismiss) && (
            <div className="mt-3 flex gap-3">
              {onRetry && (
                <button
                  onClick={onRetry}
                  className={`text-sm font-medium ${style.text} hover:underline`}
                >
                  Try again
                </button>
              )}
              {onDismiss && (
                <button
                  onClick={onDismiss}
                  className={`text-sm font-medium ${style.text} hover:underline`}
                >
                  Dismiss
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;

import React from 'react';
import { Inbox } from 'lucide-react';

/**
 * EmptyState - Display when no data is available
 * @param {Component} icon - Icon component (from lucide-react)
 * @param {string} title - Empty state title
 * @param {string} description - Empty state description
 * @param {ReactNode} action - Action button or element
 */
const EmptyState = ({ 
  icon: Icon = Inbox, 
  title = 'No data found', 
  description, 
  action 
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center py-12 px-4">
      <Icon className="h-16 w-16 text-gray-400 mb-4" />
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      {description && (
        <p className="text-gray-600 mb-6 max-w-sm">{description}</p>
      )}
      {action && action}
    </div>
  );
};

export default EmptyState;

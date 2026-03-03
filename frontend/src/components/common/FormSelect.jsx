import React from 'react';

/**
 * FormSelect - Labeled select dropdown with validation
 * @param {string} label - Select label text
 * @param {string} name - Select name attribute
 * @param {string} value - Current value
 * @param {function} onChange - Change handler
 * @param {Array} options - Array of {value, label} objects
 * @param {string} error - Error message (if any)
 * @param {boolean} required - Whether field is required
 * @param {string} placeholder - Placeholder text for empty option
 * @param {boolean} disabled - Whether select is disabled
 */
const FormSelect = ({ 
  label, 
  name, 
  value, 
  onChange, 
  options = [],
  error, 
  required = false,
  placeholder = '',
  disabled = false,
  className = '',
  ...props 
}) => {
  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${
          error ? 'border-red-500' : 'border-gray-300'
        } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="">{placeholder}</option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default FormSelect;

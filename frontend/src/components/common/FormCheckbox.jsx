import React from 'react';

/**
 * FormCheckbox - Labeled checkbox with validation
 * @param {string} label - Checkbox label text
 * @param {string} name - Checkbox name attribute
 * @param {boolean} checked - Whether checkbox is checked
 * @param {function} onChange - Change handler
 * @param {string} error - Error message (if any)
 * @param {boolean} disabled - Whether checkbox is disabled
 */
const FormCheckbox = ({ 
  label, 
  name, 
  checked, 
  onChange, 
  error,
  disabled = false,
  className = '',
  ...props 
}) => {
  return (
    <div className="mb-4">
      <div className="flex items-start">
        <input
          id={name}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className={`h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 mt-1 ${
            disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
          } ${className}`}
          {...props}
        />
        {label && (
          <label 
            htmlFor={name} 
            className={`ml-3 text-sm text-gray-700 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            {label}
          </label>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600 ml-7">{error}</p>
      )}
    </div>
  );
};

export default FormCheckbox;

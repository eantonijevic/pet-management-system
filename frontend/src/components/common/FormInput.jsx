import React from 'react';

/**
 * FormInput - Labeled text input field with validation
 * @param {string} label - Input label text
 * @param {string} name - Input name attribute
 * @param {string} type - Input type (text, email, password, number, etc.)
 * @param {string} value - Current value
 * @param {function} onChange - Change handler
 * @param {string} error - Error message (if any)
 * @param {string} helpText - Helper text shown below input
 * @param {boolean} required - Whether field is required
 * @param {string} placeholder - Placeholder text
 * @param {boolean} disabled - Whether input is disabled
 */
const FormInput = ({ 
  label, 
  name, 
  type = 'text', 
  value, 
  onChange, 
  error,
  helpText, 
  required = false,
  placeholder = '',
  disabled = false,
  className = '',
  containerClassName = '',
  ...props 
}) => {
  return (
    <div className={containerClassName || "mb-4"}>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${
          error ? 'border-red-500' : 'border-gray-300'
        } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
      {!error && helpText && (
        <p className="mt-1 text-sm text-gray-500">{helpText}</p>
      )}
    </div>
  );
};

export default FormInput;

import React from 'react';

/**
 * FormRadio - Radio button group with validation
 * @param {string} label - Group label text
 * @param {string} name - Radio group name attribute
 * @param {string} value - Current selected value
 * @param {function} onChange - Change handler
 * @param {Array} options - Array of {value, label} objects
 * @param {string} error - Error message (if any)
 * @param {boolean} required - Whether field is required
 * @param {boolean} disabled - Whether radio group is disabled
 * @param {string} direction - Layout direction (vertical or horizontal)
 */
const FormRadio = ({ 
  label, 
  name, 
  value, 
  onChange, 
  options = [],
  error, 
  required = false,
  disabled = false,
  direction = 'vertical',
  className = '',
  ...props 
}) => {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className={`${direction === 'horizontal' ? 'flex gap-4' : 'space-y-2'}`}>
        {options.map((option) => (
          <div key={option.value} className="flex items-center">
            <input
              id={`${name}-${option.value}`}
              name={name}
              type="radio"
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              disabled={disabled}
              className={`h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500 ${
                disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
              }`}
              {...props}
            />
            <label 
              htmlFor={`${name}-${option.value}`}
              className={`ml-3 text-sm text-gray-700 ${
                disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
              }`}
            >
              {option.label}
            </label>
          </div>
        ))}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default FormRadio;

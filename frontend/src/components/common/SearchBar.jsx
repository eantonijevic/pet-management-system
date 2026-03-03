import React from 'react';
import { Search, X } from 'lucide-react';

/**
 * SearchBar - Search input with filters
 * @param {string} value - Current search value
 * @param {function} onChange - Change handler
 * @param {string} placeholder - Placeholder text
 * @param {function} onClear - Clear handler
 * @param {boolean} showClear - Whether to show clear button
 */
const SearchBar = ({ 
  value, 
  onChange, 
  placeholder = 'Search...',
  onClear,
  showClear = true
}) => {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChange({ target: { value: '' } });
    }
  };

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
      />
      {showClear && value && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;

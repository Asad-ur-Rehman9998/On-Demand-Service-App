import React from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const SearchBar = ({ value, onChange, placeholder = 'Search...', className = '' }) => (
  <div className={`flex w-full max-w-2xl mx-auto ${className}`}>
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="flex-1 px-5 py-3.5 bg-white border border-gray-200 rounded-l-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all"
    />
    <button
      type="button"
      className="px-5 bg-purple-600 text-white rounded-r-xl hover:bg-purple-700 transition-colors duration-200"
      aria-label="Search"
    >
      <MagnifyingGlassIcon className="w-5 h-5" />
    </button>
  </div>
);

export default SearchBar;

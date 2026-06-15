import React from 'react';

const Input = ({ label, className = '', ...props }) => (
  <div className="w-full">
    {label && (
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
    )}
    <input
      className={`w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all duration-200 ${className}`}
      {...props}
    />
  </div>
);

export default Input;

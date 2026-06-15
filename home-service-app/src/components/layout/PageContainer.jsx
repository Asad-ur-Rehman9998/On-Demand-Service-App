import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const PageContainer = ({ children, className = '', backTo, backLabel = 'Back' }) => {
  const navigate = useNavigate();

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${className}`}>
      {backTo && (
        <button
          type="button"
          onClick={() => navigate(backTo)}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-purple-600 mb-6 transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          {backLabel}
        </button>
      )}
      {children}
    </div>
  );
};

export default PageContainer;

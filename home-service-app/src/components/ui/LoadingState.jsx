import React from 'react';

const LoadingState = ({ message = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-4">
    <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
    <p className="text-gray-500 font-medium">{message}</p>
  </div>
);

export default LoadingState;

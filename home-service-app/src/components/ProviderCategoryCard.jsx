import React from 'react';
import { useNavigate } from 'react-router-dom';

const ProviderCategoryCard = ({ category }) => {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(`/provider/category/${category.name}`)}
      className="flex flex-col items-center p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-purple-200 hover:-translate-y-0.5 transition-all duration-200 w-full"
    >
      <span className="text-3xl">{category.icon}</span>
      <p className="mt-3 text-sm font-semibold text-gray-700">{category.name}</p>
    </button>
  );
};

export default ProviderCategoryCard;

import React from 'react';
import { Link } from 'react-router-dom';

const CategoryCard = ({ category }) => (
  <Link to={`/category/${category.name}`} className="group">
    <div className="flex flex-col items-center p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-purple-200 hover:-translate-y-0.5 transition-all duration-200">
      <span className="text-3xl sm:text-4xl group-hover:scale-110 transition-transform duration-200">{category.icon}</span>
      <p className="mt-3 text-sm font-semibold text-gray-700 group-hover:text-purple-700">{category.name}</p>
    </div>
  </Link>
);

export default CategoryCard;

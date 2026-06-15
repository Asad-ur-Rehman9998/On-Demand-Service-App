import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon } from '@heroicons/react/24/solid';

const AddNewServiceCard = () => {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate('/provider/services/add')}
      className="flex flex-col items-center justify-center w-full min-h-[280px] bg-purple-50/50 border-2 border-dashed border-purple-300 rounded-2xl cursor-pointer hover:bg-purple-50 hover:border-purple-500 transition-all duration-200 group"
    >
      <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center group-hover:bg-purple-200 transition-colors">
        <PlusIcon className="w-7 h-7 text-purple-600" />
      </div>
      <p className="mt-3 text-purple-700 font-semibold">Add New Service</p>
      <p className="text-xs text-purple-400 mt-1">Expand your offerings</p>
    </button>
  );
};

export default AddNewServiceCard;

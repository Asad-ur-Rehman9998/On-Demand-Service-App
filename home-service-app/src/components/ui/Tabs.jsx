import React from 'react';

const Tabs = ({ tabs, activeTab, onChange }) => (
  <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-1">
    {tabs.map((tab) => (
      <button
        key={tab}
        type="button"
        onClick={() => onChange(tab)}
        className={`px-5 py-2.5 text-sm font-semibold capitalize rounded-t-xl transition-all duration-200 ${
          activeTab === tab
            ? 'bg-purple-600 text-white shadow-sm'
            : 'text-gray-500 hover:text-purple-600 hover:bg-purple-50'
        }`}
      >
        {tab}
      </button>
    ))}
  </div>
);

export default Tabs;

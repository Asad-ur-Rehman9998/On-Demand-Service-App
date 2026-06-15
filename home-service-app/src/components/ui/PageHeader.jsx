import React from 'react';

const PageHeader = ({ title, subtitle, children, gradient = false }) => (
  <section
    className={`py-12 sm:py-16 px-4 sm:px-6 text-center ${
      gradient
        ? 'bg-gradient-to-br from-purple-600 via-purple-700 to-purple-800 text-white'
        : 'bg-white border-b border-gray-100'
    }`}
  >
    <div className="max-w-4xl mx-auto">
      <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight ${gradient ? 'text-white' : 'text-gray-900'}`}>
        {title}
      </h1>
      {subtitle && (
        <p className={`mt-4 text-base sm:text-lg max-w-2xl mx-auto ${gradient ? 'text-purple-100' : 'text-gray-600'}`}>
          {subtitle}
        </p>
      )}
      {children && <div className="mt-8">{children}</div>}
    </div>
  </section>
);

export default PageHeader;

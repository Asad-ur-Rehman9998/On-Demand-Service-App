import React, { useEffect, useState } from 'react';
import axios from 'axios';
import CustomerLayout from '../components/layout/CustomerLayout';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import ServiceCard from '../components/ServiceCard';
import { services as serviceCategories } from '../data';

const AllServices = () => {
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Cleaning');

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/services/')
      .then((res) => setServices(res.data))
      .catch((err) => console.error('Failed to fetch services', err));
  }, []);

  const filteredServices = services.filter(
    (service) => service.category?.toLowerCase() === selectedCategory.toLowerCase()
  );

  return (
    <CustomerLayout>
      <PageHeader
        title="All Services"
        subtitle="Browse services by category and book trusted providers"
      />

      <PageContainer>
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-72 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Categories</h3>
              <div className="space-y-2">
                {serviceCategories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-medium transition-all ${
                      selectedCategory === cat.name
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-gray-600 hover:bg-purple-50 hover:text-purple-700'
                    }`}
                  >
                    <span className="text-xl">{cat.icon}</span>
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{selectedCategory} Services</h2>
              <span className="text-sm text-gray-500">{filteredServices.length} available</span>
            </div>

            {filteredServices.length === 0 ? (
              <EmptyState
                title="No services in this category"
                description="Try selecting a different category or check back later."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredServices.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            )}
          </div>
        </div>
      </PageContainer>
    </CustomerLayout>
  );
};

export default AllServices;

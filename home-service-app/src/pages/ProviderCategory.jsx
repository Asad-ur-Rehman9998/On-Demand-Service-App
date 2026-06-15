import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ProviderLayout from '../components/layout/ProviderLayout';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import ProviderServiceCard from '../components/ProviderServiceCard';

const ProviderCategory = () => {
  const { name } = useParams();
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('firebaseIdToken');
    fetch('http://127.0.0.1:8000/api/provider/services/', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setServices)
      .catch((error) => console.error('Error:', error));
  }, []);

  useEffect(() => {
    const lowerName = name.toLowerCase();
    setFilteredServices(
      services.filter((service) => service.category?.toLowerCase().includes(lowerName))
    );
  }, [name, services]);

  return (
    <ProviderLayout showFooter={false}>
      <PageHeader title={`${name} Services`} subtitle="Your services in this category" />
      <PageContainer backTo="/provider" backLabel="Back to dashboard">
        {filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <ProviderServiceCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <EmptyState title="No services in this category" description="Add a new service to get started." />
        )}
      </PageContainer>
    </ProviderLayout>
  );
};

export default ProviderCategory;

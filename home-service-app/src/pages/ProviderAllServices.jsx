import React, { useEffect, useState } from 'react';
import ProviderLayout from '../components/layout/ProviderLayout';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/ui/PageHeader';
import LoadingState from '../components/ui/LoadingState';
import ProviderServiceCard from '../components/ProviderServiceCard';

const ProviderAllServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const token = localStorage.getItem('firebaseIdToken');
        const response = await fetch('http://127.0.0.1:8000/api/provider/services/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('Failed to fetch');
        setServices(await response.json());
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  return (
    <ProviderLayout>
      <PageHeader title="All Your Services" subtitle="View and manage every service you offer" />
      <PageContainer backTo="/provider" backLabel="Back to dashboard">
        {loading ? (
          <LoadingState message="Loading services..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <ProviderServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </PageContainer>
    </ProviderLayout>
  );
};

export default ProviderAllServices;

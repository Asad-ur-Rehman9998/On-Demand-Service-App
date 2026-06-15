import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import CustomerLayout from '../components/layout/CustomerLayout';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import ServiceCard from '../components/ServiceCard';

const Category = () => {
  const { name } = useParams();
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/services/')
      .then((res) => setServices(res.data))
      .catch((error) => console.error('Error fetching services:', error));
  }, []);

  useEffect(() => {
    const lowerName = name.toLowerCase();
    setFilteredServices(
      services.filter(
        (service) =>
          service.category?.toLowerCase() === lowerName ||
          service.name.toLowerCase().includes(lowerName) ||
          service.description?.toLowerCase().includes(lowerName)
      )
    );
  }, [name, services]);

  return (
    <CustomerLayout>
      <PageHeader title={`${name} Services`} subtitle={`Browse all ${name.toLowerCase()} services near you`} />
      <PageContainer backTo="/" backLabel="Back to home">
        {filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <EmptyState title="No services found" description={`No services available in the ${name} category yet.`} />
        )}
      </PageContainer>
    </CustomerLayout>
  );
};

export default Category;

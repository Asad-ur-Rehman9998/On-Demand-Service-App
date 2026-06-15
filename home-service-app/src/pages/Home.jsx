import React, { useEffect, useState } from 'react';
import axios from 'axios';
import CustomerLayout from '../components/layout/CustomerLayout';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/ui/PageHeader';
import SearchBar from '../components/ui/SearchBar';
import EmptyState from '../components/ui/EmptyState';
import { services as serviceCategories } from '../data';
import CategoryCard from '../components/CategoryCard';
import ServiceCard from '../components/ServiceCard';
import AboutUsSection from '../components/AboutUsSection';

const Home = () => {
  const [services, setServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredServices, setFilteredServices] = useState([]);

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/services/')
      .then((res) => {
        setServices(res.data);
        setFilteredServices(res.data);
      })
      .catch((error) => console.error('Error fetching services:', error));
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    setFilteredServices(
      services.filter(
        (s) =>
          s.name.toLowerCase().includes(term) ||
          s.description?.toLowerCase().includes(term) ||
          (s.category && s.category.toLowerCase().includes(term))
      )
    );
  }, [searchTerm, services]);

  return (
    <CustomerLayout>
      <PageHeader
        gradient
        title={<>Find Home <span className="text-purple-200">Services</span> Near You</>}
        subtitle="Explore trusted home service & repair providers in your area"
      >
        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search services, categories, or providers..."
          className="[&_input]:bg-white/95 [&_input]:border-white/30"
        />
      </PageHeader>

      <PageContainer>
        <section className="mb-14">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {serviceCategories.map((cat) => (
              <CategoryCard key={cat.name} category={cat} />
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Popular Services</h2>
            <span className="text-sm text-gray-500">{filteredServices.length} results</span>
          </div>
          {filteredServices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No services found"
              description="Try adjusting your search or browse all categories."
            />
          )}
        </section>
      </PageContainer>

      <AboutUsSection services={services} />
    </CustomerLayout>
  );
};

export default Home;

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { getAuthToken } from '../utils/authToken';
import ProviderLayout from '../components/layout/ProviderLayout';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/ui/PageHeader';
import SearchBar from '../components/ui/SearchBar';
import LoadingState from '../components/ui/LoadingState';
import ProviderServiceCard from '../components/ProviderServiceCard';
import AddNewServiceCard from '../components/AddNewServiceCard';
import ProviderCategoryCard from '../components/ProviderCategoryCard';
import { services as dummyCategories } from '../data';

const ProviderDashboard = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [providerServices, setProviderServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchServices = async () => {
    try {
      const token = await getAuthToken();
      if (!token) return;
      const response = await fetch('http://127.0.0.1:8000/api/provider/services/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch');
      setProviderServices(await response.json());
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) fetchServices();
      else setProviderServices([]);
    });
    return () => unsubscribe();
  }, []);

  const filteredServices = providerServices.filter((service) =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = [
    { label: 'Listed Services', value: providerServices.length },
    { label: 'Active Categories', value: new Set(providerServices.map((s) => s.category)).size },
    { label: 'Avg. Price', value: providerServices.length ? `Rs.${Math.round(providerServices.reduce((a, s) => a + Number(s.price), 0) / providerServices.length)}` : '—' },
  ];

  return (
    <ProviderLayout>
      <PageHeader
        gradient
        title="Provider Dashboard"
        subtitle="Manage your services, track bookings, and grow your business"
      >
        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search your services..."
          className="[&_input]:bg-white/95"
        />
      </PageHeader>

      <PageContainer>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold text-purple-700 mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Service Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {dummyCategories.map((category) => (
              <ProviderCategoryCard key={category.name} category={category} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-6">Your Listed Services</h2>
          {loading ? (
            <LoadingState message="Loading your services..." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <ProviderServiceCard key={service.id} service={service} />
              ))}
              <AddNewServiceCard />
            </div>
          )}
        </section>
      </PageContainer>
    </ProviderLayout>
  );
};

export default ProviderDashboard;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ProviderLayout from './layout/ProviderLayout';
import PageContainer from './layout/PageContainer';
import LoadingState from './ui/LoadingState';
import ServiceForm from './ServiceForm';

const ServiceFormWrapper = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [editingService, setEditingService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (serviceId) {
      const token = localStorage.getItem('firebaseIdToken');
      axios.get(`http://127.0.0.1:8000/api/services/${serviceId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((response) => { setEditingService(response.data); setLoading(false); })
        .catch(() => { setLoading(false); navigate('/provider/services'); });
    } else {
      setLoading(false);
    }
  }, [serviceId, navigate]);

  if (loading) {
    return (
      <ProviderLayout showFooter={false}>
        <LoadingState message="Loading service..." />
      </ProviderLayout>
    );
  }

  return (
    <ProviderLayout showFooter={false}>
      <PageContainer>
        <ServiceForm
          editingService={editingService}
          setEditingService={setEditingService}
          onSuccess={() => navigate('/provider/services')}
        />
      </PageContainer>
    </ProviderLayout>
  );
};

export default ServiceFormWrapper;

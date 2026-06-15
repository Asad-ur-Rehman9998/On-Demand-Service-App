import React from 'react';
import ProviderLayout from '../components/layout/ProviderLayout';
import PageContainer from '../components/layout/PageContainer';
import ServiceForm from '../components/ServiceForm';

const AddServicePage = () => (
  <ProviderLayout showFooter={false}>
    <PageContainer>
      <ServiceForm />
    </PageContainer>
  </ProviderLayout>
);

export default AddServicePage;

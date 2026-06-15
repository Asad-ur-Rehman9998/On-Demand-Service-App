import React from 'react';
import CustomerLayout from '../components/layout/CustomerLayout';
import AboutUsSection from '../components/AboutUsSection';
import PageHeader from '../components/ui/PageHeader';
import { useEffect, useState } from 'react';
import axios from 'axios';

const About = () => {
  const [services, setServices] = useState([]);

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/services/').then((res) => setServices(res.data));
  }, []);

  return (
    <CustomerLayout>
      <PageHeader title="About Us" subtitle="Learn more about our mission and the services we offer" />
      <AboutUsSection services={services} />
    </CustomerLayout>
  );
};

export default About;

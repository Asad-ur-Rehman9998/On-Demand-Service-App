import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import BookingModal from './BookingModal';
import { motion, AnimatePresence } from 'framer-motion';
import CustomerLayout from '../components/layout/CustomerLayout';
import PageContainer from '../components/layout/PageContainer';
import AppImage from '../components/AppImage';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import LoadingState from '../components/ui/LoadingState';
import {
  DEFAULT_PROFILE_IMAGE,
  DEFAULT_SERVICE_IMAGE,
  getProfileImageUrl,
  getServiceImageUrl,
} from '../utils/images';

const ServiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [similarServices, setSimilarServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef();

  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://127.0.0.1:8000/api/services/${id}/`);
        setService(res.data);
      } catch {
        setError('Failed to load service details');
      } finally {
        setLoading(false);
      }
    };
    fetchService();
  }, [id]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!service?.category) return;
    axios
      .get(`http://127.0.0.1:8000/api/services/?category=${service.category}`)
      .then((res) => setSimilarServices(res.data.filter((s) => s.id !== service.id)))
      .catch((err) => console.error('Failed to fetch similar services', err));
  }, [service]);

  if (loading) {
    return (
      <CustomerLayout showFooter={false}>
        <LoadingState message="Loading service details..." />
      </CustomerLayout>
    );
  }

  if (error || !service) {
    return (
      <CustomerLayout>
        <PageContainer>
          <div className="text-center py-20 text-red-600">{error || 'Service not found.'}</div>
        </PageContainer>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <PageContainer backTo="/services" backLabel="Back to services">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex justify-end mb-6 relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl px-4 py-2 shadow-sm hover:shadow-md transition-all"
            >
              <AppImage
                src={getProfileImageUrl(service.provider_image)}
                alt={service.provider_name}
                fallback={DEFAULT_PROFILE_IMAGE}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-500"
              />
              <span className="text-sm font-semibold text-gray-800">{service.provider_name}</span>
            </button>

            <AnimatePresence>
              {showProfileDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute top-full right-0 mt-2 w-72 bg-white border border-gray-100 rounded-2xl shadow-xl p-5 z-20"
                >
                  <h3 className="font-bold text-gray-900">{service.provider_name}</h3>
                  <div className="mt-3 space-y-2 text-sm text-gray-600">
                    <p><span className="font-medium text-gray-800">Email:</span> {service.provider_email || 'N/A'}</p>
                    <p><span className="font-medium text-gray-800">Phone:</span> {service.provider_phone || 'N/A'}</p>
                    <p><span className="font-medium text-gray-800">Bio:</span> {service.provider_bio || 'N/A'}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row gap-6">
                  <AppImage
                    src={getServiceImageUrl(service)}
                    alt={service.name}
                    fallback={DEFAULT_SERVICE_IMAGE}
                    className="w-full sm:w-36 h-36 rounded-2xl object-cover shadow-md"
                  />
                  <div className="flex-1">
                    <Badge>{service.category}</Badge>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-3">{service.name}</h1>
                    <p className="text-2xl font-bold text-purple-600 mt-2">Rs.{service.price}</p>
                    <p className="text-sm text-gray-500 mt-1">{service.duration_minutes} minutes</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 sm:p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-3">Description</h2>
                <p className="text-gray-600 leading-relaxed">{service.description || 'No description available.'}</p>
              </Card>

              <Card className="p-6 sm:p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Gallery</h2>
                {service.gallery_images?.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {service.gallery_images.map((imgObj, idx) => (
                      <AppImage
                        key={idx}
                        src={imgObj.image}
                        alt={`${service.name} gallery ${idx + 1}`}
                        fallback={DEFAULT_SERVICE_IMAGE}
                        className="w-full h-40 sm:h-48 rounded-xl object-cover hover:scale-105 transition-transform duration-300"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No gallery images available.</p>
                )}
              </Card>

              <Button size="lg" className="w-full sm:w-auto" onClick={() => setShowBookingModal(true)}>
                Book Appointment
              </Button>
            </div>

            <aside>
              <Card className="p-5 sticky top-24">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Similar Services</h2>
                {similarServices.length > 0 ? (
                  <div className="space-y-3">
                    {similarServices.map((sim) => (
                      <button
                        key={sim.id}
                        type="button"
                        onClick={() => navigate(`/services/${sim.id}`)}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-purple-50 transition-colors text-left"
                      >
                        <AppImage
                          src={getServiceImageUrl(sim)}
                          alt={sim.name}
                          fallback={DEFAULT_SERVICE_IMAGE}
                          className="w-14 h-14 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-800 text-sm truncate">{sim.name}</h3>
                          <p className="text-xs text-gray-500">{sim.provider_name}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No similar services found.</p>
                )}
              </Card>
            </aside>
          </div>
        </motion.div>
      </PageContainer>

      <BookingModal
        show={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        serviceName={service.name}
        serviceId={service.id}
      />
    </CustomerLayout>
  );
};

export default ServiceDetail;

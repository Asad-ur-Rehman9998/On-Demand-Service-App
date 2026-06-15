import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaMapMarkerAlt, FaClock, FaStar } from 'react-icons/fa';
import ProviderLayout from '../components/layout/ProviderLayout';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/ui/PageHeader';
import Tabs from '../components/ui/Tabs';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import AppImage from '../components/AppImage';
import LoadingState from '../components/ui/LoadingState';
import EmptyState from '../components/ui/EmptyState';
import { DEFAULT_SERVICE_IMAGE, getServiceImageUrl } from '../utils/images';

const ProviderBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [activeTab, setActiveTab] = useState('booked');

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem('firebaseIdToken');
        const res = await axios.get('http://127.0.0.1:8000/api/provider/bookings/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBookings(res.data);
      } catch (err) {
        setError('Failed to load bookings');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter((b) => b.status === activeTab);
  const statusVariant = { booked: 'purple', completed: 'green', cancelled: 'red' };

  const renderBookingCard = (booking) => (
    <article
      key={booking.id}
      onClick={() => setSelectedBooking(booking)}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="flex flex-col sm:flex-row">
        <div className="sm:w-40 h-44 sm:h-auto shrink-0">
          <AppImage
            src={getServiceImageUrl(booking.service_image)}
            alt={booking.service_name}
            fallback={DEFAULT_SERVICE_IMAGE}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-5 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-lg font-bold text-gray-900">{booking.service_name}</h2>
            <Badge variant={statusVariant[booking.status] || 'gray'}>{booking.status}</Badge>
          </div>
          <p className="text-sm text-purple-600 font-medium mt-1">{booking.customer_name}</p>
          <div className="mt-3 space-y-1.5 text-sm text-gray-500">
            <p className="flex items-center gap-2"><FaMapMarkerAlt className="text-purple-400" /> {booking.location || 'N/A'}</p>
            <p>{booking.date ? new Date(booking.date).toLocaleDateString() : 'N/A'} · <FaClock className="inline text-purple-400" /> {booking.time || 'N/A'}</p>
          </div>
          {booking.status === 'cancelled' && booking.cancellation_reason && (
            <p className="text-xs text-red-500 mt-2 italic">Reason: {booking.cancellation_reason}</p>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <ProviderLayout>
      <PageHeader title="Provider Bookings" subtitle="View and manage incoming customer appointments" />

      <PageContainer>
        {loading ? (
          <LoadingState message="Loading bookings..." />
        ) : error ? (
          <div className="text-center py-20 text-red-600">{error}</div>
        ) : (
          <>
            <Tabs tabs={['booked', 'completed', 'cancelled']} activeTab={activeTab} onChange={setActiveTab} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-8">
              {filteredBookings.length > 0 ? (
                filteredBookings.map(renderBookingCard)
              ) : (
                <div className="lg:col-span-2">
                  <EmptyState title={`No ${activeTab} bookings`} description="New bookings from customers will appear here." />
                </div>
              )}
            </div>
          </>
        )}
      </PageContainer>

      {selectedBooking && (
        <Modal title="Booking Details" onClose={() => setSelectedBooking(null)}>
          <div className="space-y-3 text-sm">
            <p><span className="font-semibold">Service:</span> {selectedBooking.service_name}</p>
            <p><span className="font-semibold">Customer:</span> {selectedBooking.customer_name}</p>
            <p><span className="font-semibold">Location:</span> {selectedBooking.location}</p>
            <p><span className="font-semibold">Date:</span> {new Date(selectedBooking.date).toLocaleDateString()}</p>
            <p><span className="font-semibold">Time:</span> {selectedBooking.time}</p>
            <p><span className="font-semibold">Status:</span> <span className="capitalize">{selectedBooking.status}</span></p>
            {selectedBooking.description && <p><span className="font-semibold">Description:</span> {selectedBooking.description}</p>}
            {selectedBooking.status === 'completed' && selectedBooking.feedback && (
              <div className="pt-4 border-t mt-4">
                <h3 className="font-semibold mb-2">Customer Feedback</h3>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <FaStar key={i} className={i < selectedBooking.feedback.rating ? 'text-yellow-400' : 'text-gray-200'} />
                  ))}
                </div>
                {selectedBooking.feedback.comment && (
                  <p className="mt-2 italic text-gray-600">"{selectedBooking.feedback.comment}"</p>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}
    </ProviderLayout>
  );
};

export default ProviderBookings;

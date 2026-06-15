import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaMapMarkerAlt, FaClock } from 'react-icons/fa';
import CustomerLayout from '../components/layout/CustomerLayout';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/ui/PageHeader';
import Tabs from '../components/ui/Tabs';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import AppImage from '../components/AppImage';
import LoadingState from '../components/ui/LoadingState';
import EmptyState from '../components/ui/EmptyState';
import { DEFAULT_SERVICE_IMAGE, getServiceImageUrl } from '../utils/images';

const CANCEL_REASONS = ['Change of plans', 'Found a better provider', 'Service not needed anymore', 'Other'];

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('booked');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [cancelOtherText, setCancelOtherText] = useState('');

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('firebaseIdToken');
      if (!token) throw new Error('Authentication token not found');
      const res = await axios.get('http://127.0.0.1:8000/api/bookings/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(res.data);
    } catch (err) {
      setError('Failed to load your bookings. Please try again.');
      toast.error('Error fetching bookings.');
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter((b) => b.status === activeTab);

  const submitFeedback = async () => {
    if (rating === 0) return toast.error('Please select a rating');
    try {
      const token = localStorage.getItem('firebaseIdToken');
      await axios.post(
        `http://127.0.0.1:8000/api/bookings/${selectedBooking.id}/feedback/`,
        { booking: selectedBooking.id, rating, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Thank you for your feedback!');
      setShowReviewDialog(false);
      setSelectedBooking(null);
      fetchBookings();
    } catch {
      toast.error('Failed to submit feedback.');
    }
  };

  const submitCancel = async () => {
    try {
      const token = localStorage.getItem('firebaseIdToken');
      await axios.post(
        `http://127.0.0.1:8000/api/bookings/${selectedBooking.id}/cancel/`,
        { reason: cancelReason === 'Other' ? cancelOtherText : cancelReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.info('Booking cancelled.');
      setShowCancelDialog(false);
      setSelectedBooking(null);
      fetchBookings();
    } catch {
      toast.error('Failed to cancel booking.');
    }
  };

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
          <p className="text-sm text-purple-600 font-medium mt-1">{booking.provider_name}</p>
          <div className="mt-3 space-y-1.5 text-sm text-gray-500">
            <p className="flex items-center gap-2"><FaMapMarkerAlt className="text-purple-400" /> {booking.location}</p>
            <p>{new Date(booking.service_date).toLocaleDateString()} · <FaClock className="inline text-purple-400" /> {booking.service_time}</p>
          </div>
        </div>
      </div>
    </article>
  );

  return (
    <CustomerLayout>
      <PageHeader title="My Bookings" subtitle="Track, manage, and review your service appointments" />

      <PageContainer>
        {loading ? (
          <LoadingState message="Loading your bookings..." />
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
                  <EmptyState
                    title={`No ${activeTab} bookings`}
                    description="Browse services and book your first appointment."
                    action={<Button onClick={() => navigate('/services')}>Browse Services</Button>}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </PageContainer>

      {selectedBooking && !showReviewDialog && !showCancelDialog && (
        <Modal
          title="Booking Details"
          onClose={() => setSelectedBooking(null)}
          footer={
            selectedBooking.status === 'booked' ? (
              <>
                <Button variant="danger" size="sm" onClick={() => setShowCancelDialog(true)}>Cancel Booking</Button>
                <Button variant="success" size="sm" onClick={() => { setRating(0); setComment(''); setShowReviewDialog(true); }}>Mark Completed</Button>
              </>
            ) : null
          }
        >
          <div className="space-y-3 text-sm">
            <p><span className="font-semibold text-gray-800">Service:</span> {selectedBooking.service_name}</p>
            <p><span className="font-semibold text-gray-800">Provider:</span> {selectedBooking.provider_name}</p>
            <p><span className="font-semibold text-gray-800">Location:</span> {selectedBooking.location}</p>
            <p><span className="font-semibold text-gray-800">Date:</span> {new Date(selectedBooking.service_date).toLocaleDateString()}</p>
            <p><span className="font-semibold text-gray-800">Time:</span> {selectedBooking.service_time}</p>
            <p><span className="font-semibold text-gray-800">Contact:</span> {selectedBooking.contact || 'N/A'}</p>
            {selectedBooking.description && <p><span className="font-semibold text-gray-800">Notes:</span> {selectedBooking.description}</p>}
            {selectedBooking.status === 'cancelled' && selectedBooking.cancellation_reason && (
              <p className="text-red-600"><span className="font-semibold">Reason:</span> {selectedBooking.cancellation_reason}</p>
            )}
          </div>
        </Modal>
      )}

      {showReviewDialog && (
        <Modal title="Leave a Review" onClose={() => setShowReviewDialog(false)} footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setShowReviewDialog(false)}>Cancel</Button>
            <Button size="sm" onClick={submitFeedback}>Submit</Button>
          </>
        }>
          <div className="flex gap-1 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setRating(star)}>
                <svg className={`w-8 h-8 ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
              </button>
            ))}
          </div>
          <textarea
            placeholder="Write your feedback (optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-xl resize-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 outline-none"
            rows={4}
          />
        </Modal>
      )}

      {showCancelDialog && (
        <Modal title="Cancel Booking" onClose={() => setShowCancelDialog(false)} footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setShowCancelDialog(false)}>Back</Button>
            <Button variant="danger" size="sm" onClick={submitCancel}>Confirm Cancel</Button>
          </>
        }>
          <select
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-xl mb-3 focus:ring-2 focus:ring-purple-500/30 outline-none"
          >
            {CANCEL_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          {cancelReason === 'Other' && (
            <textarea
              placeholder="Please specify"
              value={cancelOtherText}
              onChange={(e) => setCancelOtherText(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl resize-none focus:ring-2 focus:ring-purple-500/30 outline-none"
              rows={3}
            />
          )}
        </Modal>
      )}
    </CustomerLayout>
  );
};

export default MyBookings;

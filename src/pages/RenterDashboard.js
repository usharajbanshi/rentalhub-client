import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import { FiCalendar, FiMapPin, FiStar, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { FaHome } from 'react-icons/fa';
import toast from 'react-hot-toast';

const StatusBadge = ({ status }) => {
  const styles = {
    pending:   'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-blue-100 text-blue-700',
  };
  const icons = {
    pending:   <FiClock className="inline mr-1" />,
    confirmed: <FiCheckCircle className="inline mr-1" />,
    cancelled: <FiXCircle className="inline mr-1" />,
    completed: <FiStar className="inline mr-1" />,
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${styles[status]}`}>
      {icons[status]}{status}
    </span>
  );
};

const RenterDashboard = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState({});
  const [showReviewModal, setShowReviewModal] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/reservations');
      setReservations(data.reservations);
    } catch (err) {
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await API.put(`/reservations/${id}/cancel`);
      toast.success('Reservation cancelled!');
      fetchReservations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };
  const handleEsewaPayment = async (reservationId) => {
  try {
    const { data } = await API.post('/payments/esewa/initiate', { reservationId });
    const { formData, gatewayUrl } = data;

    // Create and submit form to eSewa
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = gatewayUrl;

    Object.entries(formData).forEach(([key, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = value;
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
  } catch (err) {
    toast.error(err.response?.data?.message || 'Payment initiation failed!');
  }
};
  const handleReview = async (reservation) => {
    try {
      await API.post('/reviews', {
        listing: reservation.listing._id,
        reservation: reservation._id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      toast.success('Review submitted! ⭐');
      setShowReviewModal(null);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  const stats = {
    total: reservations.length,
    confirmed: reservations.filter(r => r.status === 'confirmed').length,
    completed: reservations.filter(r => r.status === 'completed').length,
    pending: reservations.filter(r => r.status === 'pending').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="gradient-bg text-white py-10 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-1">Welcome back, {user?.name}! 👋</h1>
          <p className="text-indigo-200">Manage your rentals and bookings here</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Bookings', value: stats.total, color: 'bg-indigo-500' },
            { label: 'Pending', value: stats.pending, color: 'bg-yellow-500' },
            { label: 'Confirmed', value: stats.confirmed, color: 'bg-green-500' },
            { label: 'Completed', value: stats.completed, color: 'bg-blue-500' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm p-6 text-center">
              <div className={`w-10 h-10 ${stat.color} rounded-xl mx-auto mb-3 flex items-center justify-center`}>
                <span className="text-white font-bold text-lg">{stat.value}</span>
              </div>
              <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Reservations */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">My Reservations</h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            </div>
          ) : reservations.length === 0 ? (
            <div className="text-center py-16">
              <FaHome className="text-gray-300 text-6xl mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-4">No reservations yet!</p>
              <a href="/" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition">
                Browse Listings
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {reservations.map(res => (
                <div key={res._id} className="border border-gray-100 rounded-2xl p-5 hover:shadow-md transition">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                    {/* Listing Info */}
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FaHome className="text-white text-2xl" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800 text-lg">
                          {res.listing?.title || 'Listing'}
                        </h3>
                        <div className="flex items-center gap-1 text-gray-500 text-sm mt-1">
                          <FiMapPin className="text-indigo-500" />
                          <span>{res.listing?.location}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                          <FiCalendar className="text-indigo-500" />
                          <span>
                            {new Date(res.startDate).toLocaleDateString()} →{' '}
                            {new Date(res.endDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Price & Status */}
                    <div className="flex flex-col items-end gap-3">
                      <StatusBadge status={res.status} />
                      <p className="text-2xl font-bold text-indigo-600">
                        Rs. {res.totalPrice}
                      </p>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {res.status === 'pending' && (
                          <button
                            onClick={() => handleCancel(res._id)}
                            className="text-red-500 border border-red-200 px-4 py-1.5 rounded-lg text-sm hover:bg-red-50 transition"
                          >
                            Cancel
                          </button>
                        )}
                        {res.status === 'completed' && (
                          <button
                            onClick={() => setShowReviewModal(res)}
                            className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-indigo-700 transition"
                          >
                            ⭐ Review
                          </button>
                        )}
                      </div>
                      {res.status === 'pending' && (
                        <>
                            <button
                            onClick={() => handleCancel(res._id)}
                            className="text-red-500 border border-red-200 px-4 py-1.5 rounded-lg text-sm hover:bg-red-50 transition"
                            >
                            Cancel
                            </button>
                            <button
                            onClick={() => handleEsewaPayment(res._id)}
                            className="bg-green-500 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-green-600 transition"
                            >
                            💳 Pay with eSewa
                            </button>
                        </>
                        )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-gray-800 mb-2">Leave a Review</h3>
            <p className="text-gray-500 text-sm mb-6">{showReviewModal.listing?.title}</p>

            {/* Star Rating */}
            <div className="flex gap-2 mb-4">
              {[1,2,3,4,5].map(star => (
                <button
                  key={star}
                  onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                  className={`text-3xl transition ${star <= reviewForm.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                >
                  ⭐
                </button>
              ))}
            </div>

            {/* Comment */}
            <textarea
              rows={4}
              placeholder="Share your experience..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:border-indigo-500 resize-none mb-4"
            />

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowReviewModal(null)}
                className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReview(showReviewModal)}
                className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RenterDashboard;
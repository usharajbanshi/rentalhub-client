import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  FiMapPin, FiCalendar, FiUser,
  FiPhone, FiMail, FiArrowLeft,
  FiCheckCircle, FiChevronLeft,
  FiChevronRight, FiX, FiMaximize
} from 'react-icons/fi';
import { FaHome } from 'react-icons/fa';
import MapView from '../components/MapView';

const ListingDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState({ startDate: '', endDate: '' });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [totalPrice, setTotalPrice] = useState(0);
  const [days, setDays] = useState(0);

  // Image gallery states
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    fetchListing();
    fetchReviews();
  }, [id]);

  useEffect(() => {
    if (booking.startDate && booking.endDate && listing) {
      const start = new Date(booking.startDate);
      const end = new Date(booking.endDate);
      const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      if (diff > 0) {
        setDays(diff);
        setTotalPrice(diff * listing.pricePerDay);
      } else {
        setDays(0);
        setTotalPrice(0);
      }
    }
  }, [booking, listing]);

  const fetchListing = async () => {
    try {
      const { data } = await API.get(`/listings/${id}`);
      setListing(data.listing);
    } catch (err) {
      toast.error('Listing not found!');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const { data } = await API.get(`/reviews/listing/${id}`);
      setReviews(data.reviews);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to book!');
      navigate('/login');
      return;
    }
    if (user.role !== 'renter') {
      toast.error('Only renters can make bookings!');
      return;
    }
    try {
      setBookingLoading(true);
      await API.post('/reservations', {
        listing: id,
        startDate: booking.startDate,
        endDate: booking.endDate,
        message: '',
      });
      toast.success('Booking successful! 🎉');
      navigate('/dashboard/renter');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed!');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleStartChat = async () => {
    if (!user) {
      toast.error('Please login to chat!');
      navigate('/login');
      return;
    }
    try {
      await API.post('/chat/conversations', {
        receiverId: listing.owner._id,
        listingId: listing._id,
      });
      navigate('/chat');
    } catch (err) {
      toast.error('Failed to start chat');
    }
  };

  const handlePrevImage = () => {
    setActiveImage(prev =>
      prev === 0 ? listing.images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setActiveImage(prev =>
      prev === listing.images.length - 1 ? 0 : prev + 1
    );
  };

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => setLightboxOpen(false);

  const lightboxPrev = () => {
    setLightboxIndex(prev =>
      prev === 0 ? listing.images.length - 1 : prev - 1
    );
  };

  const lightboxNext = () => {
    setLightboxIndex(prev =>
      prev === listing.images.length - 1 ? 0 : prev + 1
    );
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  if (!listing) return null;

  const today = new Date().toISOString().split('T')[0];
  const images = listing.images?.length > 0 ? listing.images : [];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Image Gallery Hero */}
      <div className="bg-gray-900 relative">

        {/* Back Button */}
        <div className="absolute top-4 left-4 z-10">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 bg-white bg-opacity-90 text-gray-700 px-4 py-2 rounded-xl shadow hover:shadow-md transition"
          >
            <FiArrowLeft /> Back
          </button>
        </div>

        {/* Category Badge */}
        <div className="absolute top-4 right-4 z-10">
          <span className="bg-white bg-opacity-90 text-indigo-600 text-sm font-semibold px-4 py-2 rounded-full shadow">
            {listing.category?.icon} {listing.category?.name}
          </span>
        </div>

        {images.length === 0 ? (
          /* No images placeholder */
          <div className="h-96 flex items-center justify-center">
            <FaHome className="text-gray-600 text-9xl opacity-30" />
          </div>
        ) : images.length === 1 ? (
          /* Single image */
          <div className="h-96 relative cursor-pointer" onClick={() => openLightbox(0)}>
            <img
              src={images[0]}
              alt={listing.title}
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition">
              <div className="bg-black bg-opacity-50 text-white px-4 py-2 rounded-xl flex items-center gap-2">
                <FiMaximize /> View Full Image
              </div>
            </div>
          </div>
        ) : (
          /* Multiple images gallery */
          <div className="relative">
            {/* Main Image */}
            <div className="h-96 relative overflow-hidden cursor-pointer" onClick={() => openLightbox(activeImage)}>
              <img
                src={images[activeImage]}
                alt={listing.title}
                className="w-full h-full object-cover opacity-90 transition-all duration-500"
              />
              {/* Expand icon */}
              <div className="absolute top-4 right-16 bg-black bg-opacity-50 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1">
                <FiMaximize size={14} /> Click to expand
              </div>

              {/* Prev/Next buttons */}
              <button
                onClick={(e) => { e.stopPropagation(); handlePrevImage(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-90 text-gray-800 w-10 h-10 rounded-full flex items-center justify-center shadow hover:bg-opacity-100 transition"
              >
                <FiChevronLeft size={20} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleNextImage(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-90 text-gray-800 w-10 h-10 rounded-full flex items-center justify-center shadow hover:bg-opacity-100 transition"
              >
                <FiChevronRight size={20} />
              </button>

              {/* Image counter */}
              <div className="absolute bottom-4 right-4 bg-black bg-opacity-60 text-white text-sm px-3 py-1 rounded-full">
                {activeImage + 1} / {images.length}
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex gap-2 p-3 bg-gray-800 overflow-x-auto">
              {images.map((img, i) => (
                <div
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden cursor-pointer transition border-2 ${
                    activeImage === i
                      ? 'border-indigo-400 opacity-100'
                      : 'border-transparent opacity-60 hover:opacity-80'
                  }`}
                >
                  <img
                    src={img}
                    alt={`View ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white bg-white bg-opacity-20 hover:bg-opacity-30 w-10 h-10 rounded-full flex items-center justify-center transition z-10"
          >
            <FiX size={20} />
          </button>

          {/* Image counter */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white text-sm bg-white bg-opacity-20 px-4 py-1.5 rounded-full">
            {lightboxIndex + 1} / {images.length}
          </div>

          {/* Prev button */}
          {images.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); lightboxPrev(); }}
              className="absolute left-4 text-white bg-white bg-opacity-20 hover:bg-opacity-30 w-12 h-12 rounded-full flex items-center justify-center transition"
            >
              <FiChevronLeft size={24} />
            </button>
          )}

          {/* Main lightbox image */}
          <img
            src={images[lightboxIndex]}
            alt={listing.title}
            className="max-h-screen max-w-5xl w-full object-contain px-16"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Next button */}
          {images.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); lightboxNext(); }}
              className="absolute right-4 text-white bg-white bg-opacity-20 hover:bg-opacity-30 w-12 h-12 rounded-full flex items-center justify-center transition"
            >
              <FiChevronRight size={24} />
            </button>
          )}

          {/* Thumbnail strip in lightbox */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto max-w-lg px-4">
            {images.map((img, i) => (
              <div
                key={i}
                onClick={(e) => { e.stopPropagation(); setLightboxIndex(i); }}
                className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden cursor-pointer border-2 transition ${
                  lightboxIndex === i ? 'border-indigo-400' : 'border-transparent opacity-60'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left — Listing Info */}
          <div className="lg:col-span-2 space-y-6">

            {/* Title & Rating */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-3xl font-extrabold text-gray-800 mb-2">{listing.title}</h1>
                  <div className="flex items-center gap-2 text-gray-500">
                    <FiMapPin className="text-indigo-500" />
                    <span>{listing.location}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-3xl font-bold text-indigo-600">Rs. {listing.pricePerDay}</p>
                  <p className="text-gray-400 text-sm">per day</p>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1,2,3,4,5].map(star => (
                    <span key={star} className={star <= Math.round(listing.averageRating) ? 'text-yellow-400' : 'text-gray-200'}>
                      ⭐
                    </span>
                  ))}
                </div>
                <span className="font-semibold text-gray-700">
                  {listing.averageRating || 'No ratings yet'}
                </span>
                <span className="text-gray-400 text-sm">({listing.totalReviews} reviews)</span>
              </div>
            </div>

            {/* All Images Grid */}
            {images.length > 1 && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  📸 All Photos ({images.length})
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {images.map((img, i) => (
                    <div
                      key={i}
                      onClick={() => openLightbox(i)}
                      className="relative h-36 rounded-xl overflow-hidden cursor-pointer group"
                    >
                      <img
                        src={img}
                        alt={`Photo ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition duration-300 flex items-center justify-center">
                        <FiMaximize className="text-white opacity-0 group-hover:opacity-100 transition" size={24} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-3">About this listing</h2>
              <p className="text-gray-600 leading-relaxed">{listing.description}</p>
            </div>

            {/* Amenities */}
            {listing.amenities?.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {listing.amenities.map((amenity, i) => (
                    <div key={i} className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-3 rounded-xl text-sm font-medium">
                      <FiCheckCircle className="text-indigo-500 flex-shrink-0" />
                      {amenity}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Owner Info */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Owner Details</h2>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 font-bold text-2xl">
                    {listing.owner?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-lg">{listing.owner?.name}</p>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                    <FiMail className="text-indigo-400" />
                    <span>{listing.owner?.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                    <FiPhone className="text-indigo-400" />
                    <span>{listing.owner?.phone}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📍 Location on Map</h2>
              <MapView listings={[listing]} height="300px" />
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No reviews yet. Be the first to review!</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map(review => (
                    <div key={review._id} className="border-b border-gray-100 pb-4 last:border-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                          <span className="text-indigo-600 font-bold">
                            {review.reviewer?.name?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{review.reviewer?.name}</p>
                          <div className="flex">
                            {[1,2,3,4,5].map(star => (
                              <span key={star} className={`text-sm ${star <= review.rating ? 'text-yellow-400' : 'text-gray-200'}`}>⭐</span>
                            ))}
                          </div>
                        </div>
                        <span className="text-gray-400 text-xs ml-auto">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm ml-13 pl-14">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right — Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">

              {/* Booking Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-2">Book this listing</h2>
                <p className="text-gray-400 text-sm mb-6">Select your dates to reserve</p>

                <form onSubmit={handleBooking} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">
                      <FiCalendar className="inline mr-1 text-indigo-500" />
                      Check-in Date
                    </label>
                    <input
                      type="date"
                      min={today}
                      value={booking.startDate}
                      onChange={e => setBooking({ ...booking, startDate: e.target.value })}
                      required
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">
                      <FiCalendar className="inline mr-1 text-indigo-500" />
                      Check-out Date
                    </label>
                    <input
                      type="date"
                      min={booking.startDate || today}
                      value={booking.endDate}
                      onChange={e => setBooking({ ...booking, endDate: e.target.value })}
                      required
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Price Breakdown */}
                  {days > 0 && (
                    <div className="bg-indigo-50 rounded-xl p-4 space-y-2">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Rs. {listing.pricePerDay} × {days} days</span>
                        <span>Rs. {totalPrice}</span>
                      </div>
                      <div className="border-t border-indigo-200 pt-2 flex justify-between font-bold text-indigo-700">
                        <span>Total</span>
                        <span>Rs. {totalPrice}</span>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={bookingLoading || listing.status !== 'active'}
                    className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition disabled:opacity-60 disabled:cursor-not-allowed text-lg"
                  >
                    {bookingLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Booking...
                      </span>
                    ) : user?.role === 'renter' ? 'Book Now 🚀' : 'Login to Book'}
                  </button>

                  {!user && (
                    <p className="text-center text-sm text-gray-400">
                      <a href="/login" className="text-indigo-600 font-semibold">Login</a> or{' '}
                      <a href="/register" className="text-indigo-600 font-semibold">Sign up</a> to book
                    </p>
                  )}
                </form>
              </div>

              {/* Chat with Owner */}
              {user && user.role === 'renter' && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="font-bold text-gray-800 mb-2">💬 Have questions?</h3>
                  <p className="text-gray-400 text-sm mb-4">Chat directly with the owner</p>
                  <button
                    onClick={handleStartChat}
                    className="w-full border-2 border-indigo-600 text-indigo-600 py-3 rounded-xl font-bold hover:bg-indigo-50 transition"
                  >
                    💬 Chat with Owner
                  </button>
                </div>
              )}

              {/* Share listing */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="font-bold text-gray-800 mb-3">📤 Share this listing</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      toast.success('Link copied! 📋');
                    }}
                    className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-xl text-sm font-medium hover:bg-gray-200 transition"
                  >
                    📋 Copy Link
                  </button>
                  
                    href={`https://wa.me/?text=Check out this listing: ${window.location.href}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 bg-green-500 text-white py-2 rounded-xl text-sm font-medium hover:bg-green-600 transition text-center"
                  
                    📱 WhatsApp
  
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetail;
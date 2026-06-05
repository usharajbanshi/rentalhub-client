import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import {
  FiPlus, FiMapPin, FiEdit, FiTrash2,
  FiCheckCircle, FiXCircle, FiClock, FiStar
} from 'react-icons/fi';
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

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editListing, setEditListing] = useState(null);
  const [form, setForm] = useState({
    title: '', description: '', pricePerDay: '',
    location: '', category: '', amenities: '',
    lat: '',lng:''
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [listingsRes, reservationsRes, categoriesRes] = await Promise.all([
        API.get('/listings/my'),
        API.get('/reservations/owner'),
        API.get('/categories'),
      ]);
      setListings(listingsRes.data.listings);
      setReservations(reservationsRes.data.reservations);
      setCategories(categoriesRes.data.categories);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
  ...form,
  amenities: form.amenities.split(',').map(a => a.trim()).filter(Boolean),
  pricePerDay: Number(form.pricePerDay),
  coordinates: {
    lat: Number(form.lat) || 27.7172,
    lng: Number(form.lng) || 85.3240,
  }
};
      if (editListing) {
        await API.put(`/listings/${editListing._id}`, payload);
        toast.success('Listing updated! ✅');
      } else {
        await API.post('/listings', payload);
        toast.success('Listing created! 🎉');
      }
      setShowModal(false);
      setEditListing(null);
      setForm({ title: '', description: '', pricePerDay: '', location: '', category: '', amenities: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save listing');
    }
  };

  const handleEdit = (listing) => {
    setEditListing(listing);
    setForm({
      title: listing.title,
      description: listing.description,
      pricePerDay: listing.pricePerDay,
      location: listing.location,
      category: listing.category._id,
      amenities: listing.amenities.join(', '),
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await API.delete(`/listings/${id}`);
      toast.success('Listing deleted!');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };
  const handleImageUpload = async (listingId, files) => {
  try {
    const formData = new FormData();
    Array.from(files).forEach(file => formData.append('images', file));
    await API.post(`/listings/${listingId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    toast.success('Images uploaded! 📸');
    fetchAll();
  } catch (err) {
    toast.error('Failed to upload images');
  }
};

  const handleConfirm = async (id) => {
    try {
      await API.put(`/reservations/${id}/confirm`);
      toast.success('Reservation confirmed! ✅');
      fetchAll();
    } catch (err) {
      toast.error('Failed to confirm');
    }
  };

  const handleComplete = async (id) => {
    try {
      await API.put(`/reservations/${id}/complete`);
      toast.success('Marked as completed! 🎉');
      fetchAll();
    } catch (err) {
      toast.error('Failed to complete');
    }
  };

  const stats = {
    totalListings: listings.length,
    totalReservations: reservations.length,
    pending: reservations.filter(r => r.status === 'pending').length,
    revenue: reservations
      .filter(r => r.status === 'completed')
      .reduce((sum, r) => sum + r.totalPrice, 0),
  };
  

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="gradient-bg text-white py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-1">Owner Dashboard 🏠</h1>
            <p className="text-indigo-200">Welcome back, {user?.name}!</p>
          </div>
          <button
            onClick={() => { setEditListing(null); setForm({ title: '', description: '', pricePerDay: '', location: '', category: '', amenities: '' }); setShowModal(true); }}
            className="flex items-center gap-2 bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition"
          >
            <FiPlus /> Add New Listing
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'My Listings', value: stats.totalListings, color: 'bg-indigo-500' },
            { label: 'Total Bookings', value: stats.totalReservations, color: 'bg-purple-500' },
            { label: 'Pending', value: stats.pending, color: 'bg-yellow-500' },
            { label: 'Revenue (Rs.)', value: stats.revenue.toLocaleString(), color: 'bg-green-500' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm p-6 text-center">
              <div className={`w-10 h-10 ${stat.color} rounded-xl mx-auto mb-3 flex items-center justify-center`}>
                <span className="text-white font-bold text-sm">{stat.value}</span>
              </div>
              <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {['listings', 'reservations'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm capitalize transition ${
                tab === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-500 hover:bg-gray-100'
              }`}
            >
              {t === 'listings' ? '🏠 My Listings' : '📋 Reservations'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
          </div>
        ) : tab === 'listings' ? (

          /* Listings Tab */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.length === 0 ? (
              <div className="col-span-3 text-center py-16">
                <FaHome className="text-gray-300 text-6xl mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No listings yet!</p>
                <button
                  onClick={() => setShowModal(true)}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
                >
                  Add Your First Listing
                </button>
              </div>
            ) : listings.map(listing => (
              <div key={listing._id} className="bg-white rounded-2xl shadow-sm overflow-hidden card-hover">
                <div className="h-40 bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
                  <FaHome className="text-white text-5xl opacity-50" />
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-gray-800 text-lg mb-1 truncate">{listing.title}</h3>
                  <div className="flex items-center gap-1 text-gray-500 text-sm mb-2">
                    <FiMapPin className="text-indigo-500" />
                    <span>{listing.location}</span>
                  </div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-indigo-600 font-bold text-xl">Rs. {listing.pricePerDay}<span className="text-gray-400 text-sm font-normal">/day</span></span>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${listing.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                      {listing.status}
                    </span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                     <label className="flex-1 flex items-center justify-center gap-1 border border-purple-200 text-purple-600 py-2 rounded-xl text-sm hover:bg-purple-50 transition cursor-pointer">
                         <input
                                 type="file"
                                 accept="image/*"
                                multipleclassName="hidden" onChange={(e) => handleImageUpload(listing._id, e.target.files)}
                         />
                         📸 Upload
                    </label>
                     <button  onClick={() => handleEdit(listing)}
                        className="flex-1 flex items-center justify-center gap-1 border border-indigo-200 text-indigo-600 py-2 rounded-xl text-sm hover:bg-indigo-50 transition"
                     >
                    <FiEdit /> Edit
                    </button>
                    <button  onClick={() => handleDelete(listing._id)}
                     className="flex-1 flex items-center justify-center gap-1 border border-red-200 text-red-500 py-2 rounded-xl text-sm hover:bg-red-50 transition"
                     >
                  <FiTrash2 /> Delete
                    </button>
                    </div>
                </div>
              </div>
            ))}
          </div>
          

        ) : (
            

          /* Reservations Tab */
          <div className="space-y-4">
            {reservations.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl">
                <p className="text-gray-500 text-lg">No reservations yet!</p>
              </div>
            ) : reservations.map(res => (
              <div key={res._id} className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">{res.listing?.title}</h3>
                    <p className="text-gray-500 text-sm mt-1">
                      👤 {res.renter?.name} · 📞 {res.renter?.phone}
                    </p>
                    <p className="text-gray-500 text-sm mt-1">
                      📅 {new Date(res.startDate).toLocaleDateString()} → {new Date(res.endDate).toLocaleDateString()}
                    </p>
                    {res.message && (
                      <p className="text-gray-400 text-sm mt-1 italic">"{res.message}"</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <StatusBadge status={res.status} />
                    <p className="text-2xl font-bold text-indigo-600">Rs. {res.totalPrice}</p>
                    <div className="flex gap-2">
                      {res.status === 'pending' && (
                        <button
                          onClick={() => handleConfirm(res._id)}
                          className="bg-green-500 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-green-600 transition"
                        >
                          ✅ Confirm
                        </button>
                      )}
                      {res.status === 'confirmed' && (
                        <button
                          onClick={() => handleComplete(res._id)}
                          className="bg-blue-500 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-blue-600 transition"
                        >
                          🎉 Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Listing Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              {editListing ? '✏️ Edit Listing' : '🏠 Add New Listing'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Listing Title"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
              <textarea
                placeholder="Description"
                rows={3}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500 resize-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Price per day (Rs.)"
                  value={form.pricePerDay}
                  onChange={e => setForm({ ...form, pricePerDay: e.target.value })}
                  required
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Location"
                  value={form.location}
                  onChange={e => setForm({ ...form, location: e.target.value })}
                  required
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>
               <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      step="any"
                      placeholder="Latitude (e.g. 27.7172)"
                      value={form.lat}
                      onChange={e => setForm({ ...form, lat: e.target.value })}
                      className="border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                    <input
                      type="number"
                      step="any"
                      placeholder="Longitude (e.g. 85.3240)"
                      value={form.lng}
                      onChange={e => setForm({ ...form, lng: e.target.value })}
                      className="border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.icon} {cat.name}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Amenities (WiFi, Parking, Water)"
                value={form.amenities}
                onChange={e => setForm({ ...form, amenities: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
                >
                  {editListing ? 'Update Listing' : 'Create Listing 🚀'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
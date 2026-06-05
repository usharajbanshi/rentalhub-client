import { useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';
import {
  FiUsers, FiHome, FiCalendar, FiTrash2,
  FiCheckCircle, FiXCircle, FiStar, FiTrendingUp
} from 'react-icons/fi';
import { FaHome } from 'react-icons/fa';

const tabs = ['overview', 'users', 'listings', 'reservations'];

const StatusBadge = ({ status }) => {
  const styles = {
    pending:   'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-blue-100 text-blue-700',
    active:    'bg-green-100 text-green-700',
    inactive:  'bg-gray-100 text-gray-500',
    renter:    'bg-indigo-100 text-indigo-700',
    owner:     'bg-purple-100 text-purple-700',
    admin:     'bg-red-100 text-red-700',
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${styles[status] || 'bg-gray-100 text-gray-500'}`}>
      {status}
    </span>
  );
};

const AdminDashboard = () => {
  const [tab, setTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState({ name: '', description: '', icon: '' });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [usersRes, listingsRes, reservationsRes, categoriesRes] = await Promise.all([
        API.get('/auth/users'),
        API.get('/listings/all'),
        API.get('/reservations/all'),
        API.get('/categories'),
      ]);
      setUsers(usersRes.data.users);
      setListings(listingsRes.data.listings);
      setReservations(reservationsRes.data.reservations);
      setCategories(categoriesRes.data.categories);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await API.delete(`/auth/users/${id}`);
      toast.success('User deleted!');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await API.delete(`/listings/${id}`);
      toast.success('Listing deleted!');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete listing');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await API.post('/categories', newCategory);
      toast.success('Category added! ✅');
      setNewCategory({ name: '', description: '', icon: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add category');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await API.delete(`/categories/${id}`);
      toast.success('Category deleted!');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete category');
    }
  };

  const stats = {
    totalUsers: users.length,
    totalListings: listings.length,
    totalReservations: reservations.length,
    totalRevenue: reservations
      .filter(r => r.status === 'completed')
      .reduce((sum, r) => sum + r.totalPrice, 0),
    owners: users.filter(u => u.role === 'owner').length,
    renters: users.filter(u => u.role === 'renter').length,
    activeListings: listings.filter(l => l.status === 'active').length,
    pendingReservations: reservations.filter(r => r.status === 'pending').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="gradient-bg text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold mb-1">⚙️ Admin Dashboard</h1>
          <p className="text-indigo-200">Full platform control and management</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: <FiUsers />, color: 'bg-indigo-500' },
            { label: 'Total Listings', value: stats.totalListings, icon: <FiHome />, color: 'bg-purple-500' },
            { label: 'Reservations', value: stats.totalReservations, icon: <FiCalendar />, color: 'bg-yellow-500' },
            { label: 'Revenue (Rs.)', value: stats.totalRevenue.toLocaleString(), icon: <FiTrendingUp />, color: 'bg-green-500' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm p-6">
              <div className={`w-10 h-10 ${stat.color} rounded-xl mb-3 flex items-center justify-center text-white`}>
                {stat.icon}
              </div>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              <p className="text-gray-500 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Mini Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Owners', value: stats.owners, color: 'text-purple-600 bg-purple-50' },
            { label: 'Renters', value: stats.renters, color: 'text-indigo-600 bg-indigo-50' },
            { label: 'Active Listings', value: stats.activeListings, color: 'text-green-600 bg-green-50' },
            { label: 'Pending Bookings', value: stats.pendingReservations, color: 'text-yellow-600 bg-yellow-50' },
          ].map((stat, i) => (
            <div key={i} className={`rounded-2xl p-4 text-center ${stat.color}`}>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2.5 rounded-xl font-semibold text-sm capitalize transition ${
                tab === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-500 hover:bg-gray-100'
              }`}
            >
              {t === 'overview' ? '📊 Overview' :
               t === 'users' ? '👥 Users' :
               t === 'listings' ? '🏠 Listings' : '📋 Reservations'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
          </div>
        ) : (

          <>
            {/* Overview Tab */}
            {tab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Recent Reservations */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="font-bold text-gray-800 text-lg mb-4">Recent Reservations</h3>
                  <div className="space-y-3">
                    {reservations.slice(0, 5).map(res => (
                      <div key={res._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                        <div>
                          <p className="font-medium text-gray-700 text-sm">{res.listing?.title}</p>
                          <p className="text-gray-400 text-xs">{res.renter?.name}</p>
                        </div>
                        <div className="text-right">
                          <StatusBadge status={res.status} />
                          <p className="text-indigo-600 font-semibold text-sm mt-1">Rs. {res.totalPrice}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Categories Management */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="font-bold text-gray-800 text-lg mb-4">Manage Categories</h3>

                  {/* Add Category Form */}
                  <form onSubmit={handleAddCategory} className="space-y-3 mb-4">
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Name"
                        value={newCategory.name}
                        onChange={e => setNewCategory({ ...newCategory, name: e.target.value })}
                        required
                        className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        placeholder="Icon (emoji)"
                        value={newCategory.icon}
                        onChange={e => setNewCategory({ ...newCategory, icon: e.target.value })}
                        className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        className="bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
                      >
                        + Add
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Description"
                      value={newCategory.description}
                      onChange={e => setNewCategory({ ...newCategory, description: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    />
                  </form>

                  {/* Category List */}
                  <div className="space-y-2">
                    {categories.map(cat => (
                      <div key={cat._id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                        <span className="font-medium text-gray-700">{cat.icon} {cat.name}</span>
                        <button
                          onClick={() => handleDeleteCategory(cat._id)}
                          className="text-red-400 hover:text-red-600 transition"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {tab === 'users' && (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="font-bold text-gray-800 text-lg">All Users ({users.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        {['Name', 'Email', 'Phone', 'Role', 'Joined', 'Action'].map(h => (
                          <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {users.map(user => (
                        <tr key={user._id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-sm">
                                {user.name?.charAt(0).toUpperCase()}
                              </div>
                              <span className="font-medium text-gray-800">{user.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-500 text-sm">{user.email}</td>
                          <td className="px-6 py-4 text-gray-500 text-sm">{user.phone}</td>
                          <td className="px-6 py-4"><StatusBadge status={user.role} /></td>
                          <td className="px-6 py-4 text-gray-400 text-sm">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleDeleteUser(user._id)}
                              className="text-red-400 hover:text-red-600 transition"
                            >
                              <FiTrash2 />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Listings Tab */}
            {tab === 'listings' && (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="font-bold text-gray-800 text-lg">All Listings ({listings.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        {['Title', 'Owner', 'Category', 'Price/Day', 'Status', 'Rating', 'Action'].map(h => (
                          <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {listings.map(listing => (
                        <tr key={listing._id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-lg flex items-center justify-center">
                                <FaHome className="text-white text-xs" />
                              </div>
                              <span className="font-medium text-gray-800 truncate max-w-32">{listing.title}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-500 text-sm">{listing.owner?.name}</td>
                          <td className="px-6 py-4 text-gray-500 text-sm">{listing.category?.icon} {listing.category?.name}</td>
                          <td className="px-6 py-4 text-indigo-600 font-semibold">Rs. {listing.pricePerDay}</td>
                          <td className="px-6 py-4"><StatusBadge status={listing.status} /></td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1">
                              <FiStar className="text-yellow-400" />
                              <span className="text-sm text-gray-600">{listing.averageRating || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleDeleteListing(listing._id)}
                              className="text-red-400 hover:text-red-600 transition"
                            >
                              <FiTrash2 />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Reservations Tab */}
            {tab === 'reservations' && (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="font-bold text-gray-800 text-lg">All Reservations ({reservations.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        {['Listing', 'Renter', 'Dates', 'Total', 'Status'].map(h => (
                          <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {reservations.map(res => (
                        <tr key={res._id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4 font-medium text-gray-800 text-sm">{res.listing?.title}</td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-gray-700 text-sm font-medium">{res.renter?.name}</p>
                              <p className="text-gray-400 text-xs">{res.renter?.email}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-500 text-sm">
                            {new Date(res.startDate).toLocaleDateString()} →{' '}
                            {new Date(res.endDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-indigo-600 font-bold">Rs. {res.totalPrice}</td>
                          <td className="px-6 py-4"><StatusBadge status={res.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
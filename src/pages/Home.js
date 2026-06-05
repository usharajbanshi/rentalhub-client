import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import {
  FiSearch, FiMapPin, FiStar, FiArrowRight,
  FiFilter, FiX, FiChevronLeft, FiChevronRight
} from 'react-icons/fi';
import { FaHome, FaCar, FaTools } from 'react-icons/fa';
import MapView from '../components/MapView';

const ListingCard = ({ listing }) => (
  <div className="card-hover bg-white rounded-2xl shadow-md overflow-hidden">
    <div className="h-48 bg-gradient-to-br from-indigo-400 to-purple-500 relative">
      {listing.images?.length > 0 ? (
        <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <FaHome className="text-white text-5xl opacity-50" />
        </div>
      )}
      <div className="absolute top-3 left-3 bg-white text-indigo-600 text-xs font-semibold px-3 py-1 rounded-full">
        {listing.category?.icon} {listing.category?.name}
      </div>
    </div>
    <div className="p-5">
      <h3 className="font-bold text-gray-800 text-lg mb-1 truncate">{listing.title}</h3>
      <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
        <FiMapPin className="text-indigo-500" />
        <span>{listing.location}</span>
      </div>
      <div className="flex items-center gap-1 mb-4">
        <FiStar className="text-yellow-400 fill-yellow-400" />
        <span className="text-sm font-medium text-gray-700">
          {listing.averageRating > 0 ? listing.averageRating : 'New'}
        </span>
        <span className="text-sm text-gray-400">
          {listing.totalReviews > 0 && `(${listing.totalReviews} reviews)`}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold text-indigo-600">Rs. {listing.pricePerDay}</span>
          <span className="text-gray-400 text-sm">/day</span>
        </div>
        <Link
          to={`/listings/${listing._id}`}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition text-sm font-medium flex items-center gap-1"
        >
          View <FiArrowRight />
        </Link>
      </div>
    </div>
  </div>
);

const Home = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [viewMode, setViewMode] = useState('grid');

  const [filters, setFilters] = useState({
    search: '',
    category: '',
    location: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
    amenities: '',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchListings();
  }, [currentPage]);

  const fetchListings = async (customFilters = null) => {
    try {
      setLoading(true);
      const params = { ...(customFilters || filters), page: currentPage, limit: 9 };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await API.get('/listings', { params });
      setListings(data.listings);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await API.get('/categories');
      setCategories(data.categories);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchListings();
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    const cleared = {
      search: '', category: '', location: '',
      minPrice: '', maxPrice: '', sort: 'newest', amenities: ''
    };
    setFilters(cleared);
    setCurrentPage(1);
    fetchListings(cleared);
  };

  const handleCategoryClick = (catId) => {
    const newFilters = { ...filters, category: catId };
    setFilters(newFilters);
    setCurrentPage(1);
    fetchListings(newFilters);
  };

  const activeFiltersCount = Object.entries(filters)
    .filter(([k, v]) => v && k !== 'sort').length;

  return (
    <div>
      {/* Hero Section */}
      <div className="gradient-bg text-white py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-extrabold mb-4 leading-tight">
            Find Your Perfect <br />
            <span className="text-yellow-300">Rental in Nepal</span>
          </h1>
          <p className="text-indigo-100 text-lg mb-10">
            Browse thousands of properties, vehicles, and equipment available for rent.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="bg-white rounded-2xl p-3 flex flex-col md:flex-row gap-3 shadow-2xl">
            <div className="flex items-center gap-2 flex-1 px-3">
              <FiSearch className="text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Search listings..."
                value={filters.search}
                onChange={e => handleFilterChange('search', e.target.value)}
                className="w-full outline-none text-gray-700 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 px-3 border-l border-gray-200">
              <FiMapPin className="text-gray-400" />
              <input
                type="text"
                placeholder="Location..."
                value={filters.location}
                onChange={e => handleFilterChange('location', e.target.value)}
                className="outline-none text-gray-700 text-sm w-32"
              />
            </div>
            <select
              value={filters.category}
              onChange={e => handleFilterChange('category', e.target.value)}
              className="px-4 py-2 text-gray-600 text-sm outline-none border-l border-gray-200"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition font-semibold"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">

        {/* Categories */}
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Browse by Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: <FaHome className="text-4xl text-indigo-600" />, name: 'Property', desc: 'Rooms, apartments & houses', color: 'from-indigo-50 to-indigo-100' },
            { icon: <FaCar className="text-4xl text-purple-600" />, name: 'Vehicle', desc: 'Cars, bikes & scooters', color: 'from-purple-50 to-purple-100' },
            { icon: <FaTools className="text-4xl text-pink-600" />, name: 'Equipment', desc: 'Tools, cameras & gear', color: 'from-pink-50 to-pink-100' },
          ].map((cat, i) => (
            <div
              key={i}
              onClick={() => {
                const found = categories.find(c => c.name.toLowerCase() === cat.name.toLowerCase());
                if (found) handleCategoryClick(found._id);
              }}
              className={`bg-gradient-to-br ${cat.color} rounded-2xl p-8 text-center cursor-pointer card-hover`}
            >
              <div className="flex justify-center mb-4">{cat.icon}</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{cat.name}</h3>
              <p className="text-gray-500 text-sm">{cat.desc}</p>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition ${
                  showFilters ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600'
                }`}
              >
                <FiFilter />
                Filters
                {activeFiltersCount > 0 && (
                  <span className="bg-white text-indigo-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
              {activeFiltersCount > 0 && (
                <button
                  onClick={handleClearFilters}
                  className="flex items-center gap-1 text-red-500 text-sm hover:text-red-600 transition"
                >
                  <FiX /> Clear filters
                </button>
              )}
              <span className="text-gray-400 text-sm">{total} listings found</span>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Sort */}
              <div className="flex items-center gap-2">
                <span className="text-gray-500 text-sm">Sort by:</span>
                <select
                  value={filters.sort}
                  onChange={e => {
                    handleFilterChange('sort', e.target.value);
                    fetchListings({ ...filters, sort: e.target.value });
                  }}
                  className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>

              {/* View Toggle */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    viewMode === 'grid'
                      ? 'bg-white shadow text-indigo-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  ⊞ Grid
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    viewMode === 'map'
                      ? 'bg-white shadow text-indigo-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  🗺️ Map
                </button>
              </div>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500 block mb-1">Min Price (Rs.)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={filters.minPrice}
                  onChange={e => handleFilterChange('minPrice', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 block mb-1">Max Price (Rs.)</label>
                <input
                  type="number"
                  placeholder="10000"
                  value={filters.maxPrice}
                  onChange={e => handleFilterChange('maxPrice', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 block mb-1">Amenities</label>
                <input
                  type="text"
                  placeholder="WiFi, Parking..."
                  value={filters.amenities}
                  onChange={e => handleFilterChange('amenities', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => { setCurrentPage(1); fetchListings(); }}
                  className="w-full bg-indigo-600 text-white py-2 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Listings Grid or Map */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20">
            <FaHome className="text-gray-300 text-6xl mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-4">No listings found!</p>
            <button
              onClick={handleClearFilters}
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
            >
              Clear Filters
            </button>
          </div>
        ) : viewMode === 'map' ? (
          <MapView listings={listings} height="600px" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {listings.map(listing => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}

        {/* Pagination — only show in grid mode */}
        {viewMode === 'grid' && totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-12">
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <FiChevronLeft /> Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-10 h-10 rounded-xl font-semibold text-sm transition ${
                  currentPage === page
                    ? 'bg-indigo-600 text-white'
                    : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Next <FiChevronRight />
            </button>
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="gradient-bg text-white py-16 px-4 text-center">
        <h2 className="text-3xl font-bold mb-4">Have something to rent out?</h2>
        <p className="text-indigo-100 mb-8">List your property, vehicle or equipment and start earning today!</p>
        <Link
          to="/register"
          className="bg-white text-indigo-600 px-8 py-3 rounded-xl font-bold hover:bg-indigo-50 transition inline-flex items-center gap-2"
        >
          Get Started <FiArrowRight />
        </Link>
      </div>
    </div>
  );
};

export default Home;
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiHome, FiLogOut, FiUser, FiMenu, FiX } from 'react-icons/fi';
import { useState } from 'react';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully!');
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <FiHome className="text-white text-lg" />
            </div>
            <span className="text-xl font-bold text-indigo-600">RentalHub</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-indigo-600 font-medium transition">
              Browse
            </Link>
            {user ? (
              <>
                <Link
                  to={
                    user.role === 'owner' ? '/dashboard/owner' :
                     user.role === 'admin' ? '/dashboard/admin' :
                    '/dashboard/renter'
                    }
                  className="text-gray-600 hover:text-indigo-600 font-medium transition"
                >
                  Dashboard
                </Link>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-full">
                    <FiUser className="text-indigo-600" />
                    <span className="text-indigo-600 font-medium text-sm">{user.name}</span>
                    <span className="text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full capitalize">{user.role}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1 text-red-500 hover:text-red-600 font-medium transition"
                  >
                    <FiLogOut />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium transition">
                  Login
                </Link>
                <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition font-medium">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/chat"
            className="text-gray-600 hover:text-indigo-600 font-medium transition flex items-center gap-1"
          >
            💬 Chat
          </Link> 

          {/* Mobile menu button */}
          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 flex flex-col gap-4">
            <Link to="/" className="text-gray-600 font-medium" onClick={() => setMenuOpen(false)}>Browse</Link>
            {user ? (
              <>
                <Link
                  to={user.role === 'owner' ? '/dashboard/owner' : '/dashboard/renter'}
                  className="text-gray-600 font-medium"
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <button onClick={handleLogout} className="text-red-500 font-medium text-left">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 font-medium" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-center font-medium" onClick={() => setMenuOpen(false)}>Sign Up</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
import { FiHome, FiMail, FiPhone } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <FiHome className="text-white" />
            </div>
            <span className="text-xl font-bold text-white">RentalHub</span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Nepal's trusted platform for renting properties, vehicles, and equipment. Find your perfect rental today.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-white font-semibold mb-4">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-indigo-400 transition">Browse Listings</Link></li>
            <li><Link to="/register" className="hover:text-indigo-400 transition">Register</Link></li>
            <li><Link to="/login" className="hover:text-indigo-400 transition">Login</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-semibold mb-4">Contact Us</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><FiMail className="text-indigo-400" /> support@rentalhub.com.np</li>
            <li className="flex items-center gap-2"><FiPhone className="text-indigo-400" /> +977 9800000000</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 text-center py-4 text-sm text-gray-500">
        © 2026 RentalHub. All rights reserved. Built with ❤️ in Nepal 🇳🇵
      </div>
    </footer>
  );
};

export default Footer;
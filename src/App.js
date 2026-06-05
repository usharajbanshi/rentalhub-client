import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import PrivateRoute from './components/PrivateRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ListingDetail from './pages/ListingDetail';
import RenterDashboard from './pages/RenterDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Chat from './pages/Chat';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailure from './pages/PaymentFailure';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Toaster position="top-right" />
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/listings/:id" element={<ListingDetail />} />
            <Route path="/chat" element={
              <PrivateRoute><Chat /></PrivateRoute>
            } />
            <Route path="/dashboard/renter" element={
              <PrivateRoute role="renter"><RenterDashboard /></PrivateRoute>
            } />
            <Route path="/dashboard/owner" element={
              <PrivateRoute role="owner"><OwnerDashboard /></PrivateRoute>
            } />
            <Route path="/dashboard/admin" element={
              <PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>
            } />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/failure" element={<PaymentFailure />} />
          </Routes>
          <Footer />
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
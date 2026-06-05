import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    try {
      const data = searchParams.get('data');
      if (!data) {
        toast.error('Invalid payment response!');
        navigate('/');
        return;
      }
      const response = await API.post('/payments/esewa/verify', { data });
      if (response.data.success) {
        setSuccess(true);
        toast.success('Payment successful! 🎉');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment verification failed!');
    } finally {
      setVerifying(false);
    }
  };

  if (verifying) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-500 text-lg">Verifying your payment...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center">
        {success ? (
          <>
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-5xl">✅</span>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-800 mb-3">Payment Successful!</h1>
            <p className="text-gray-500 mb-8">Your booking has been confirmed. Thank you for using RentalHub!</p>
            <button
              onClick={() => navigate('/dashboard/renter')}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition"
            >
              View My Bookings
            </button>
          </>
        ) : (
          <>
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-5xl">❌</span>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-800 mb-3">Payment Failed!</h1>
            <p className="text-gray-500 mb-8">Something went wrong with your payment. Please try again.</p>
            <button
              onClick={() => navigate('/')}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition"
            >
              Go Back Home
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccess;
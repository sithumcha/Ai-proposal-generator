import { useEffect, useContext } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../services/api';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const { fetchUser } = useContext(AuthContext);

  useEffect(() => {
    const verify = async () => {
      const sessionId = searchParams.get('session_id');
      if (sessionId) {
        try {
          await api.post('/payment/verify-session', { session_id: sessionId });
        } catch (e) {
          console.error('Session verification failed', e);
        }
      }
      fetchUser();
    };
    
    verify();
  }, [searchParams]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-white/10 rounded-3xl p-10 max-w-lg w-full text-center shadow-2xl relative overflow-hidden flex flex-col items-center">
        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
        </div>
        
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Payment Successful!</h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-8">
          Thank you for your purchase. Your credits have been added to your account.
          It might take a few seconds to reflect in your dashboard.
        </p>
      </div>

      <Link
        to="/dashboard"
        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium mt-8 transition-colors"
      >
        Go to Dashboard <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
};

export default PaymentSuccess;

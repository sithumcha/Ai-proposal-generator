import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { Helmet } from 'react-helmet-async';
import { AuthContext } from '../context/AuthContext';
import { Check, Star, Zap, CreditCard, Activity } from 'lucide-react';

const Pricing = () => {
  const { user } = useContext(AuthContext);
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const { data } = await api.get('/plans');
        setPlans(data);
      } catch (err) {
        setError('Failed to load pricing plans. Please refresh the page.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const getIcon = (type) => {
    switch(type) {
      case 'Star': return <Star className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />;
      case 'Zap': return <Zap className="w-6 h-6 text-amber-500 dark:text-amber-400" />;
      case 'Activity': return <Activity className="w-6 h-6 text-emerald-500 dark:text-emerald-400" />;
      case 'CreditCard': 
      default:
        return <CreditCard className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />;
    }
  };



  const handleCheckout = async (credits, amount, type) => {
    const isSubscription = type === 'subscription';
    setIsCheckoutLoading(true);
    setError('');
    try {
      const res = await api.post('/payment/create-checkout-session', { credits, amount, isSubscription });
      if (res.data.url) {
        window.location.href = res.data.url;
      }
    } catch (err) {
      setError('Failed to initiate checkout. Please try again.');
      setIsCheckoutLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 relative z-10">
      <Helmet>
        <title>Pricing | ProposeAI</title>
      </Helmet>
      
      <div className="text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Add More Credits</h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          You currently have <span className="text-indigo-600 dark:text-indigo-400 font-bold">{user?.credits}</span> credits. 
          Purchase more to continue generating highly converting proposals.
        </p>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-center text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {isLoading ? (
          <>
            <div className="h-96 rounded-3xl bg-gray-200 dark:bg-white/5 animate-pulse"></div>
            <div className="h-96 rounded-3xl bg-gray-200 dark:bg-white/5 animate-pulse"></div>
          </>
        ) : plans.length === 0 ? (
          <div className="col-span-1 md:col-span-2 text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No pricing plans available at the moment.</p>
          </div>
        ) : plans.map((plan) => (
          <div 
            key={plan.name} 
            className={`relative rounded-3xl p-8 flex flex-col backdrop-blur-xl transition-transform hover:-translate-y-1 hover:shadow-2xl ${
              plan.popular 
                ? 'bg-indigo-50/80 dark:bg-indigo-600/10 border-2 border-indigo-500 shadow-xl shadow-indigo-500/20' 
                : 'bg-white/70 dark:bg-gray-900/60 border border-gray-200/50 dark:border-white/10'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                Most Popular
              </div>
            )}
            
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-3 rounded-xl ${plan.popular ? 'bg-indigo-100 dark:bg-indigo-500/20' : 'bg-gray-100 dark:bg-white/5'}`}>
                {getIcon(plan.iconType)}
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{plan.name}</h3>
            </div>
            
            <div className="mb-6 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-gray-900 dark:text-white">{plan.price}</span>
              <span className="text-sm text-gray-600 dark:text-gray-400">/one-time</span>
            </div>

            <ul className="space-y-4 mb-8 flex-1">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                  <span className="text-gray-600 dark:text-gray-400">{feature}</span>
                </li>
              ))}
            </ul>

            {plan.type === 'subscription' && user?.isPro ? (
              <button
                disabled
                className="w-full py-4 rounded-xl font-bold text-lg transition-colors flex justify-center items-center gap-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 opacity-80 cursor-default"
              >
                <Check className="w-5 h-5" />
                Current Plan
              </button>
            ) : (
              <button
                onClick={() => handleCheckout(plan.credits, plan.amountCents, plan.type)}
                disabled={isCheckoutLoading}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-colors flex justify-center items-center gap-2 ${
                  plan.popular 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_20px_rgba(79,70,229,0.3)]'
                  : 'bg-gray-200 dark:bg-white/10 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-white/20'
                } disabled:opacity-50`}
              >
                {isCheckoutLoading ? (
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    {plan.type === 'subscription' ? 'Subscribe Now' : `Buy ${plan.credits} Credits`}
                  </>
                )}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Pricing;

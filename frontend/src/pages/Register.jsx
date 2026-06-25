import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-hot-toast';
import { Sparkles, Mail, Lock, User as UserIcon, ArrowRight, Ticket } from 'lucide-react';
import { motion } from 'framer-motion';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Pre-fill referral code if present in URL (?ref=CODE)
  useEffect(() => {
    const refParam = searchParams.get('ref');
    if (refParam) {
      setReferralCode(refParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await register(name, email, password, referralCode);
      toast.success('Account created successfully!');
      // After registration, send them directly to profile setup
      navigate('/dashboard/profile');
    } catch (err) {
      const errText = err.response?.data?.message || 'Registration failed';
      setError(errText);
      toast.error(errText);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-[#030712] px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-cyan-500/30">
      <Helmet>
        <title>Create Account | ProposeAI</title>
        <meta name="description" content="Sign up for ProposeAI to automate your freelancing workflow." />
      </Helmet>
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[10%] w-[40%] h-[40%] bg-cyan-600/30 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen animate-blob" />
        <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] bg-indigo-600/30 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen animate-blob" style={{ animationDelay: '2s' }} />
      </div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md space-y-8 bg-white/70 dark:bg-gray-900/60 p-10 rounded-3xl border border-gray-200/50 dark:border-white/10 shadow-2xl backdrop-blur-2xl relative z-10"
      >
        <div>
          <div className="flex justify-center">
            <div className="rounded-full bg-cyan-500/10 p-3 ring-1 ring-cyan-500/20">
              <Sparkles className="h-8 w-8 text-cyan-400" />
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Create an account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-cyan-400 hover:text-cyan-300 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
        
        {error && (
          <div className="rounded-md bg-red-500/10 p-4 border border-red-500/20">
            <div className="text-sm text-red-400">{error}</div>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <UserIcon className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 dark:border-white/10 bg-transparent dark:bg-white/5 py-2.5 pl-10 pr-3 text-gray-900 dark:text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 sm:text-sm transition-colors"
                  placeholder="John Doe"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email address</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 dark:border-white/10 bg-transparent dark:bg-white/5 py-2.5 pl-10 pr-3 text-gray-900 dark:text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 sm:text-sm transition-colors"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  className="block w-full rounded-lg border border-gray-300 dark:border-white/10 bg-transparent dark:bg-white/5 py-2.5 pl-10 pr-3 text-gray-900 dark:text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 sm:text-sm transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Referral Code (Optional)</label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Ticket className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 dark:border-white/10 bg-transparent dark:bg-white/5 py-2.5 pl-10 pr-3 text-gray-900 dark:text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 sm:text-sm transition-colors"
                  placeholder="Enter code"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="relative w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 px-6 py-4 text-sm font-bold text-white shadow-[0_10px_30px_-10px_rgba(6,182,212,0.6)] hover:shadow-[0_20px_40px_-15px_rgba(6,182,212,0.8)] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5 active:translate-y-0 overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
            {isLoading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white relative z-10"></div>
            ) : (
              <span className="flex items-center gap-2 relative z-10">
                Create Account
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </span>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default Register;

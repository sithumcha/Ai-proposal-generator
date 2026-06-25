import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import { Suspense, lazy } from 'react';
import { FullPageLoader } from './components/SkeletonLoader';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy loading pages
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const DashboardLayout = lazy(() => import('./pages/DashboardLayout'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProfileSetup = lazy(() => import('./pages/ProfileSetup'));
const History = lazy(() => import('./pages/History'));
const Pricing = lazy(() => import('./pages/Pricing'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'));
const AccountSettings = lazy(() => import('./pages/AccountSettings'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function App() {
  return (
    <HelmetProvider>
      <Router>
        <ThemeProvider>
          <AuthProvider>
            <div className="min-h-screen bg-gray-50 dark:bg-[#030712] font-sans text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-300 selection:bg-indigo-500/30">
              <Toaster position="bottom-right" toastOptions={{ duration: 4000 }} />
              <Suspense fallback={<FullPageLoader />}>
                <Routes>
                  <Route path="/" element={<><Navbar /><LandingPage /></>} />
                  <Route path="/login" element={<><Navbar /><Login /></>} />
                  <Route path="/register" element={<><Navbar /><Register /></>} />
                  <Route path="/forgot-password" element={<><Navbar /><ForgotPassword /></>} />
                  <Route path="/reset-password/:token" element={<><Navbar /><ResetPassword /></>} />
                  
                  <Route path="/dashboard" element={
                    <ProtectedRoute>
                      <div className="flex flex-col min-h-screen">
                        <Navbar />
                        <DashboardLayout />
                      </div>
                    </ProtectedRoute>
                  }>
                    <Route index element={<Dashboard />} />
                    <Route path="profile" element={<ProfileSetup />} />
                    <Route path="history" element={<History />} />
                    <Route path="pricing" element={<Pricing />} />
                    <Route path="payment-success" element={<PaymentSuccess />} />
                    <Route path="account" element={<AccountSettings />} />
                    <Route path="admin" element={<AdminDashboard />} />
                  </Route>
                </Routes>
              </Suspense>
            </div>
          </AuthProvider>
        </ThemeProvider>
      </Router>
    </HelmetProvider>
  );
}

export default App;

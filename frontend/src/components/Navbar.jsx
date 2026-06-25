import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { Sparkles, LogOut, Sun, Moon, User as UserIcon, LayoutDashboard, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'si' : 'en');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200/50 dark:border-white/10 bg-white/70 dark:bg-gray-950/70 backdrop-blur-xl transition-all duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-indigo-500" />
          <Link to="/" className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Propose<span className="text-indigo-500">AI</span>
          </Link>
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold tracking-wide text-gray-600 bg-gray-100/80 hover:bg-gray-200 dark:text-gray-300 dark:bg-gray-800/80 dark:hover:bg-gray-700 transition-all uppercase shadow-sm border border-gray-200/50 dark:border-white/5"
          >
            <Globe className="h-3.5 w-3.5" />
            {i18n.language === 'en' ? 'EN' : 'සිං'}
          </button>
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          {user ? (
            <>
              <div className="flex items-center gap-3">
                {user.isPro ? (
                  <span className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-50 dark:bg-amber-500/20 px-3 py-1 text-sm font-bold text-amber-600 dark:text-amber-400 shadow-[0_0_15px_-3px_rgba(251,191,36,0.3)]">
                    <Sparkles className="h-3.5 w-3.5" /> PRO
                  </span>
                ) : (
                  <span className="flex items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-50 dark:bg-indigo-600/20 px-3 py-1 text-sm font-medium text-indigo-700 dark:text-indigo-400">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500"></span>
                    {user.credits} Credits
                  </span>
                )}
                {!user.isPro && (
                  <Link to="/dashboard/pricing" className="text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 px-3 py-1 bg-emerald-50 dark:bg-emerald-500/10 rounded-full border border-emerald-500/20 transition-colors">
                    Upgrade
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/dashboard/admin" className="text-sm font-medium text-purple-700 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 px-3 py-1 bg-purple-50 dark:bg-purple-500/10 rounded-full border border-purple-500/20 transition-colors hidden sm:block">
                    Admin
                  </Link>
                )}
                <Link to="/dashboard" className="flex items-center gap-2 rounded-lg p-2 text-sm font-medium text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors" title={t('navbar.dashboard')}>
                  <LayoutDashboard className="h-5 w-5" />
                  <span className="hidden sm:block">{t('navbar.dashboard')}</span>
                </Link>
                <Link to="/dashboard/account" className="flex items-center gap-2 rounded-lg p-1 text-sm font-medium text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors">
                  {user.avatar ? (
                    <img src={`http://localhost:5000${user.avatar}`} alt="Avatar" className="h-7 w-7 rounded-full object-cover border border-gray-200 dark:border-gray-700" onError={(e) => { e.target.src = ''; e.target.onerror = null; }} />
                  ) : (
                    <div className="p-1"><UserIcon className="h-5 w-5" /></div>
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg p-2 text-sm font-medium text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                {t('navbar.login')}
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
              >
                {t('navbar.signup')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

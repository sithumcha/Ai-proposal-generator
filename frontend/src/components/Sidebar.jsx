import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, UserCircle, History } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Profile Setup', path: '/dashboard/profile', icon: UserCircle },
    { name: 'History', path: '/dashboard/history', icon: History },
  ];

  return (
    <aside className="w-64 border-r border-gray-200/50 dark:border-white/5 bg-white/70 dark:bg-[#030712]/80 backdrop-blur-xl hidden md:block shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)] relative z-20">
      <div className="flex h-full flex-col px-3 py-6">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-300 relative overflow-hidden group ${
                  isActive
                    ? 'bg-indigo-50/80 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/80 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-100 hover:shadow-sm'
                }`}
              >
                {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-r-full" />}
                <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-500' : 'text-gray-500'}`} />
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

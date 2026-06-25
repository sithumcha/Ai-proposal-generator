import { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Check, Clock } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } catch (err) {
      toast.error('Failed to fetch notifications');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      toast.error('Failed to mark as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch (err) {
      toast.error('Failed to mark all as read');
    }
  };

  if (isLoading) return <div className="text-center py-8">Loading notifications...</div>;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 rounded-2xl shadow-sm overflow-hidden mt-8">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-indigo-500" /> Notifications
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount} New
            </span>
          )}
        </h3>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>
      
      <div className="divide-y divide-gray-200 dark:divide-white/5 max-h-[600px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
            <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-700" />
            <p>No notifications yet.</p>
          </div>
        ) : (
          notifications.map(notification => (
            <div 
              key={notification._id} 
              className={`px-6 py-5 flex items-start gap-4 transition-colors ${notification.isRead ? 'bg-white dark:bg-gray-900' : 'bg-indigo-50/50 dark:bg-indigo-900/10'}`}
            >
              <div className={`mt-1 p-2 rounded-full flex-shrink-0 ${notification.isRead ? 'bg-gray-100 dark:bg-white/5 text-gray-500' : 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400'}`}>
                {notification.type === 'payment' ? <Clock className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
              </div>
              <div className="flex-1">
                <h4 className={`text-sm font-bold ${notification.isRead ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-white'}`}>
                  {notification.title}
                </h4>
                <p className={`text-sm mt-1 ${notification.isRead ? 'text-gray-500 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                  {notification.message}
                </p>
                <span className="text-xs text-gray-400 mt-2 block">
                  {new Date(notification.createdAt).toLocaleString()}
                </span>
              </div>
              {!notification.isRead && (
                <button 
                  onClick={() => markAsRead(notification._id)}
                  className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
                  title="Mark as read"
                >
                  <Check className="w-5 h-5" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminNotifications;

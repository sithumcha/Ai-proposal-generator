import { createContext, useState, useEffect } from 'react';
import api from '../services/api';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loggedInUser = localStorage.getItem('user');
    if (loggedInUser) {
      setUser(JSON.parse(loggedInUser));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!user) return;
    
    const baseUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
    const socket = io(baseUrl);
    
    socket.emit('join', user.id || user._id);
    
    socket.on('notification', (data) => {
      if (data.type === 'credits_added') {
        toast.success(data.message, { duration: 5000, icon: '🎁' });
        updateCredits(data.credits);
      } else if (data.type === 'plan_updated') {
        toast.success(data.message, { duration: 5000, icon: '⭐' });
        fetchUser(); // Refetch user to get updated subscription status
      }
    });
    
    return () => socket.disconnect();
  }, [user?.id, user?._id]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setUser(res.data);
    localStorage.setItem('user', JSON.stringify(res.data));
    return res.data;
  };

  const register = async (name, email, password, referralCode) => {
    const res = await api.post('/auth/register', { name, email, password, referralCode });
    setUser(res.data);
    localStorage.setItem('user', JSON.stringify(res.data));
    return res.data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const fetchUser = async () => {
    try {
      const res = await api.get('/auth/me');
      // Update local storage and state but preserve the token
      const updatedUser = { ...user, ...res.data };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      console.error('Failed to fetch user', err);
    }
  };

  const updateCredits = (newCredits) => {
    const updatedUser = { ...user, credits: newCredits };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateCredits, fetchUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

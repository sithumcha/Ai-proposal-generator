import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-hot-toast';
import { User, Mail, Lock, Shield, Sparkles, UserCircle, Copy, Check } from 'lucide-react';
import api from '../services/api';

const AccountSettings = () => {
  const { user, fetchUser } = useContext(AuthContext);
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [copied, setCopied] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || null);
  const [isUploading, setIsUploading] = useState(false);

  const referralLink = `${window.location.origin}/register?ref=${user?.referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success('Referral link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await api.put('/auth/account', { name, password });
      await fetchUser(); // Refresh user state
      setMessage({ type: 'success', text: 'Account updated successfully!' });
      toast.success('Account updated successfully!');
      setPassword(''); // Clear password field
    } catch (error) {
      const errText = error.response?.data?.message || 'Failed to update account';
      setMessage({ type: 'error', text: errText });
      toast.error(errText);
    } finally {
      setIsLoading(false);
    }
  };

  const uploadAvatar = async () => {
    if (!avatarFile) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('avatar', avatarFile);
    try {
      const res = await api.post('/upload/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(res.data.message);
      await fetchUser();
      setAvatarFile(null); // Clear file input state so button disappears
    } catch (err) {
      toast.error('Failed to upload avatar');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 relative z-10">
      <Helmet>
        <title>Account Settings | ProposeAI</title>
      </Helmet>
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Account Settings</h1>
        <p className="text-gray-500 dark:text-gray-400">Manage your personal details and security preferences.</p>
      </div>

      <div className="bg-white/70 dark:bg-gray-900/60 rounded-3xl border border-gray-200/50 dark:border-white/10 shadow-2xl backdrop-blur-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-60 h-60 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none"></div>
        {/* Status Banner */}
        <div className="bg-indigo-50/50 dark:bg-indigo-900/20 px-6 py-5 flex items-center justify-between border-b border-gray-200/50 dark:border-white/5 backdrop-blur-sm relative z-10">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Account Status</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Role: <span className="uppercase font-bold">{user?.role}</span></p>
            </div>
          </div>
          {user?.isPro ? (
            <span className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-500">
              <Sparkles className="h-3 w-3" /> PRO SUBSCRIBER
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 px-3 py-1 text-xs font-medium text-gray-600 dark:text-gray-300">
              Free Plan ({user?.credits} Credits)
            </span>
          )}
        </div>

        <div className="p-6">
          <form onSubmit={handleUpdate} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  value={user?.email}
                  disabled
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-white/10 rounded-xl bg-gray-50 dark:bg-white/5 text-gray-500 dark:text-gray-400 sm:text-sm cursor-not-allowed"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Email addresses cannot be changed.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Avatar</label>
              <div className="flex items-center gap-6">
                <div className="h-20 w-20 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 border-2 border-indigo-100 dark:border-indigo-500/20 flex-shrink-0 flex items-center justify-center">
                  {avatarPreview || user?.avatar ? (
                    <img 
                      src={avatarPreview || `http://localhost:5000${user.avatar}`} 
                      alt="Avatar" 
                      className="h-full w-full object-cover" 
                      onError={(e) => { e.target.src = ''; e.target.onerror = null; }}
                    />
                  ) : (
                    <UserCircle className="h-12 w-12 text-gray-400" />
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setAvatarFile(file);
                        setAvatarPreview(URL.createObjectURL(file));
                      }
                    }}
                    className="block w-full text-sm text-gray-500 dark:text-gray-400
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-xl file:border-0
                      file:text-sm file:font-semibold
                      file:bg-indigo-50 file:text-indigo-600
                      hover:file:bg-indigo-100
                      dark:file:bg-indigo-500/10 dark:file:text-indigo-400
                      dark:hover:file:bg-indigo-500/20 transition-colors cursor-pointer"
                  />
                  {avatarFile && (
                    <button
                      type="button"
                      onClick={uploadAvatar}
                      disabled={isUploading}
                      className="mt-3 px-4 py-1.5 text-sm font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 disabled:opacity-50 transition-colors"
                    >
                      {isUploading ? 'Uploading...' : 'Upload Avatar'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-white/10 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-white/10 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-white/10">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Referral Section */}
      <div className="bg-white/70 dark:bg-gray-900/60 rounded-3xl border border-gray-200/50 dark:border-white/10 p-6 sm:p-8 mt-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 bg-purple-500/10 blur-[80px] rounded-full pointer-events-none"></div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2 relative z-10">
          <div className="bg-indigo-500/10 p-2 rounded-xl ring-1 ring-indigo-500/20">
            <UserCircle className="w-6 h-6 text-indigo-500" />
          </div>
          Refer a Friend
        </h2>
        <div className="bg-indigo-50/50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 rounded-2xl p-6 text-center sm:text-left sm:flex sm:items-center sm:justify-between relative z-10 backdrop-blur-sm">
          <div>
            <h3 className="text-gray-900 dark:text-white font-semibold mb-1">Get 50 Free Credits!</h3>
            <p className="text-sm text-gray-500 dark:text-indigo-200/70 max-w-sm">Share your unique link with friends. When they sign up, you both get 50 Credits added to your accounts instantly.</p>
          </div>
          <div className="mt-4 sm:mt-0 flex flex-col items-center sm:items-end">
            <div className="flex items-center gap-2 bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 mb-2 w-full max-w-[280px]">
              <span className="text-sm text-gray-600 dark:text-gray-400 truncate flex-1">{referralLink}</span>
              <button 
                onClick={copyToClipboard}
                className="text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors p-1"
                title="Copy Link"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-gray-500">Your code: <span className="font-mono text-gray-700 dark:text-gray-300">{user?.referralCode}</span></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;

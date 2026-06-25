import { useState, useEffect } from 'react';
import api from '../services/api';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-hot-toast';
import { Save, AlertCircle, CheckCircle2, UploadCloud, FileText, Plus, Trash2, UserCircle } from 'lucide-react';
import { ProfileSkeleton } from '../components/SkeletonLoader';

const ProfileSetup = () => {
  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState('new');
  
  const [formData, setFormData] = useState({
    profileName: '',
    skills: '',
    experienceLevel: 'Entry-level',
    bio: '',
    portfolioLinks: ''
  });
  
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [isUploadingCV, setIsUploadingCV] = useState(false);
  const [uploadedCVName, setUploadedCVName] = useState('');

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setIsFetching(true);
    try {
      const res = await api.get('/profile');
      if (res.data && res.data.length > 0) {
        setProfiles(res.data);
        const firstProfile = res.data[0];
        setSelectedProfileId(firstProfile._id);
        populateForm(firstProfile);
      } else {
        resetForm();
      }
    } catch (err) {
      toast.error('Error fetching profiles');
    } finally {
      setIsFetching(false);
    }
  };

  const populateForm = (profile) => {
    setFormData({
      profileName: profile.profileName || '',
      skills: profile.skills ? profile.skills.join(', ') : '',
      experienceLevel: profile.experienceLevel || 'Entry-level',
      bio: profile.bio || '',
      portfolioLinks: profile.portfolioLinks ? profile.portfolioLinks.join(', ') : ''
    });
  };

  const resetForm = () => {
    setSelectedProfileId('new');
    setFormData({
      profileName: '',
      skills: '',
      experienceLevel: 'Entry-level',
      bio: '',
      portfolioLinks: ''
    });
    setStatus({ type: '', message: '' });
    setUploadedCVName('');
  };

  const handleProfileSelect = (e) => {
    const id = e.target.value;
    setSelectedProfileId(id);
    if (id === 'new') {
      resetForm();
    } else {
      const profile = profiles.find(p => p._id === id);
      if (profile) populateForm(profile);
    }
    setStatus({ type: '', message: '' });
    setUploadedCVName('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setStatus({ type: 'error', message: 'Please upload a PDF file.' });
      return;
    }

    const uploadData = new FormData();
    uploadData.append('resume', file);

    setIsUploadingCV(true);
    setStatus({ type: '', message: '' });

    try {
      const res = await api.post('/ai/parse-resume', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const { skills, experienceLevel, bio } = res.data;
      
      setFormData((prev) => ({
        ...prev,
        skills: skills ? skills.join(', ') : prev.skills,
        experienceLevel: experienceLevel || prev.experienceLevel,
        bio: bio || prev.bio,
      }));
      
      setUploadedCVName(file.name);
      toast.success('CV parsed successfully! Please review and save.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to parse CV. Please try again.');
    } finally {
      setIsUploadingCV(false);
      e.target.value = null;
    }
  };

  const handleDelete = async () => {
    if (selectedProfileId === 'new') return;
    if (!confirm('Are you sure you want to delete this profile?')) return;
    
    try {
      await api.delete(`/profile/${selectedProfileId}`);
      toast.success('Profile deleted.');
      fetchProfiles();
    } catch (err) {
      toast.error('Failed to delete profile.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: '', message: '' });

    const payload = {
      profileName: formData.profileName || 'Default Profile',
      skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
      experienceLevel: formData.experienceLevel,
      bio: formData.bio,
      portfolioLinks: formData.portfolioLinks.split(',').map(s => s.trim()).filter(Boolean)
    };

    try {
      if (selectedProfileId === 'new') {
        const res = await api.post('/profile', payload);
        toast.success('Profile created successfully!');
        fetchProfiles();
      } else {
        await api.put(`/profile/${selectedProfileId}`, payload);
        toast.success('Profile updated successfully!');
        fetchProfiles();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 relative z-10">
      <Helmet>
        <title>Profile Setup | ProposeAI</title>
        <meta name="description" content="Set up your freelancer profiles to generate accurate proposals." />
      </Helmet>
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <div className="bg-indigo-500/10 p-2 rounded-xl ring-1 ring-indigo-500/20">
              <UserCircle className="h-6 w-6 text-indigo-500" />
            </div>
            Profile Setup
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Configure your professional details to generate highly tailored proposals.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <select
            value={selectedProfileId}
            onChange={handleProfileSelect}
            className="rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-gray-900 px-4 py-2 text-gray-900 dark:text-white focus:border-indigo-500 focus:outline-none sm:text-sm"
          >
            {profiles.map(p => (
              <option key={p._id} value={p._id}>{p.profileName}</option>
            ))}
            <option value="new">+ Create New Profile</option>
          </select>
          {selectedProfileId !== 'new' && (
            <button onClick={handleDelete} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg border border-transparent hover:border-red-500/20 transition-colors">
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {isFetching ? (
        <ProfileSkeleton />
      ) : (
      <form onSubmit={handleSubmit} className="bg-white/70 dark:bg-gray-900/60 border border-gray-200/50 dark:border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-80 h-80 bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none"></div>
        {/* CV Upload Section */}
        <div className="bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/20 rounded-xl p-6 flex flex-col items-center justify-center text-center">
          {uploadedCVName ? (
            <div className="flex flex-col items-center">
              <div className="bg-green-100 dark:bg-green-500/10 p-3 rounded-full mb-3">
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              </div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-1">CV Uploaded</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-4 max-w-sm font-medium">{uploadedCVName}</p>
              
              <button
                type="button"
                onClick={() => setUploadedCVName('')}
                className="bg-red-500/10 hover:bg-red-500/20 transition-colors text-red-500 text-sm font-medium py-2 px-4 rounded-lg flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Remove CV
              </button>
            </div>
          ) : (
            <>
              <div className="bg-indigo-100 dark:bg-indigo-500/10 p-3 rounded-full mb-3">
                <UploadCloud className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-1">Auto-fill with your CV</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-4 max-w-sm">Upload your PDF resume and let AI extract your skills, experience, and write a bio for you.</p>
              
              <label className="relative cursor-pointer bg-indigo-600 hover:bg-indigo-500 transition-colors text-white text-sm font-medium py-2 px-4 rounded-lg flex items-center gap-2 overflow-hidden disabled:opacity-50">
                {isUploadingCV ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white"></div>
                    Analyzing CV...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Upload PDF Resume
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleCVUpload}
                      disabled={isUploadingCV}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </>
                )}
              </label>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Name</label>
            <input
              type="text"
              name="profileName"
              value={formData.profileName}
              onChange={handleChange}
              required
              placeholder="e.g. Frontend Developer, Graphic Designer"
              className="block w-full rounded-lg border border-gray-300 dark:border-white/10 bg-transparent dark:bg-white/5 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-colors"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Skills (comma separated)</label>
            <input
              type="text"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="React, Node.js, Graphic Design, Copywriting"
              className="block w-full rounded-lg border border-gray-300 dark:border-white/10 bg-transparent dark:bg-white/5 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-colors"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Experience Level</label>
            <select
              name="experienceLevel"
              value={formData.experienceLevel}
              onChange={handleChange}
              className="block w-full rounded-lg border border-gray-300 dark:border-white/10 bg-transparent dark:bg-white/5 px-4 py-2.5 text-gray-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-colors dark:[&>option]:bg-gray-900"
            >
              <option value="Entry-level">Entry-level</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bio / Professional Summary</label>
            <textarea
              name="bio"
              rows={4}
              value={formData.bio}
              onChange={handleChange}
              placeholder="I am a full-stack developer with 3 years of experience building scalable web applications..."
              className="block w-full rounded-lg border border-gray-300 dark:border-white/10 bg-transparent dark:bg-white/5 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-colors resize-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Portfolio Links (comma separated)</label>
            <input
              type="text"
              name="portfolioLinks"
              value={formData.portfolioLinks}
              onChange={handleChange}
              placeholder="github.com/johndoe, behance.net/johndoe"
              className="block w-full rounded-lg border border-gray-300 dark:border-white/10 bg-transparent dark:bg-white/5 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-colors"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white"></div>
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Profile
          </button>
        </div>
      </form>
      )}
    </div>
  );
};

export default ProfileSetup;

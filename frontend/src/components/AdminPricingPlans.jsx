import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Check, X, Star, Zap, CreditCard, Activity } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const AdminPricingPlans = () => {
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);

  // form state
  const [formData, setFormData] = useState({
    name: '', type: 'credits', credits: 50, price: '$5.00', amountCents: 500, iconType: 'Star', features: '', popular: false, isActive: true
  });

  const fetchPlans = async () => {
    try {
      const { data } = await api.get('/plans/admin');
      setPlans(data);
    } catch (err) {
      toast.error('Failed to fetch plans');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const openModal = (plan = null) => {
    if (plan) {
      setCurrentPlan(plan);
      setFormData({
        name: plan.name, type: plan.type, credits: plan.credits || '', price: plan.price, amountCents: plan.amountCents, iconType: plan.iconType, features: plan.features.join(', '), popular: plan.popular, isActive: plan.isActive
      });
    } else {
      setCurrentPlan(null);
      setFormData({ name: '', type: 'credits', credits: 50, price: '$5.00', amountCents: 500, iconType: 'Star', features: '', popular: false, isActive: true });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        features: formData.features.split(',').map(f => f.trim()).filter(f => f),
        credits: formData.type === 'subscription' ? null : Number(formData.credits)
      };

      if (currentPlan) {
        await api.put(`/plans/admin/${currentPlan._id}`, payload);
        toast.success('Plan updated');
      } else {
        await api.post('/plans/admin', payload);
        toast.success('Plan created');
      }
      setIsModalOpen(false);
      fetchPlans();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving plan');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this plan?')) {
      try {
        await api.delete(`/plans/admin/${id}`);
        toast.success('Plan deleted');
        fetchPlans();
      } catch (err) {
        toast.error('Failed to delete plan');
      }
    }
  };

  if (isLoading) return <div className="text-center py-8">Loading plans...</div>;

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 rounded-2xl shadow-sm overflow-hidden mt-8">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Pricing Plans</h3>
        <button onClick={() => openModal()} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> Add Plan
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
          <thead className="text-xs uppercase bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400 border-b border-gray-200 dark:border-white/10">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Price</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Credits</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-white/5">
            {plans.map(plan => (
              <tr key={plan._id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                  {plan.name} {plan.popular && <span className="ml-2 bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full">Popular</span>}
                </td>
                <td className="px-6 py-4">{plan.price}</td>
                <td className="px-6 py-4 uppercase text-xs">{plan.type}</td>
                <td className="px-6 py-4">{plan.credits || '∞'}</td>
                <td className="px-6 py-4">
                  {plan.isActive ? <span className="text-emerald-500">Active</span> : <span className="text-red-500">Inactive</span>}
                </td>
                <td className="px-6 py-4 flex justify-end gap-2">
                  <button onClick={() => openModal(plan)} className="text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 p-2 rounded-lg">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(plan._id)} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 p-2 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {plans.length === 0 && (
              <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">No plans found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{currentPlan ? 'Edit Plan' : 'Create New Plan'}</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 p-2 rounded-lg"><X className="w-5 h-5"/></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Plan Name</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white">
                    <option value="credits">Credits (One-time)</option>
                    <option value="subscription">Subscription (Monthly)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Credits</label>
                  <input type="number" disabled={formData.type === 'subscription'} value={formData.type === 'subscription' ? '' : formData.credits} onChange={e => setFormData({...formData, credits: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white disabled:opacity-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Display Price</label>
                  <input type="text" required placeholder="$5.00" value={formData.price} onChange={e => {
                    const newPrice = e.target.value;
                    const match = newPrice.match(/[\d.]+/);
                    const newCents = match ? Math.round(parseFloat(match[0]) * 100) : 0;
                    setFormData({...formData, price: newPrice, amountCents: newCents});
                  }} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount (Cents)</label>
                  <input type="number" required placeholder="500" value={formData.amountCents} onChange={e => setFormData({...formData, amountCents: Number(e.target.value)})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Icon Type</label>
                  <select value={formData.iconType} onChange={e => setFormData({...formData, iconType: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white">
                    <option value="Star">Star</option>
                    <option value="Zap">Zap (Lightning)</option>
                    <option value="CreditCard">Credit Card</option>
                    <option value="Activity">Activity</option>
                  </select>
                </div>
                <div className="flex gap-4 items-center mt-6">
                  <label className="flex items-center gap-2 cursor-pointer text-gray-900 dark:text-white">
                    <input type="checkbox" checked={formData.popular} onChange={e => setFormData({...formData, popular: e.target.checked})} className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500" />
                    Popular
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-gray-900 dark:text-white">
                    <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500" />
                    Active
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Features (comma separated)</label>
                <textarea rows="3" required value={formData.features} onChange={e => setFormData({...formData, features: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white" placeholder="Feature 1, Feature 2, Feature 3" />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-white/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md transition-colors">Save Plan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPricingPlans;

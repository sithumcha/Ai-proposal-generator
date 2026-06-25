import { useState, useEffect } from 'react';
import api from '../services/api';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-hot-toast';
import { History as HistoryIcon, Clock, Copy, Check, Download, Trash2, FolderSearch, Star, StarHalf } from 'lucide-react';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';
import { CardSkeleton } from '../components/SkeletonLoader';

const History = () => {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'favorites'

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/ai/history');
        setHistory(res.data);
      } catch (err) {
        setError('Failed to load history');
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportPDF = (content, filename) => {
    const doc = new jsPDF();
    const splitText = doc.splitTextToSize(content, 180);
    doc.text(splitText, 15, 15);
    doc.save(`${filename}.pdf`);
  };

  const handleExportWord = async (content, filename) => {
    const paragraphs = content.split('\n').map(line => new Paragraph({ children: [new TextRun(line)] }));
    const doc = new Document({ sections: [{ children: paragraphs }] });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${filename}.docx`);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this history item?')) {
      try {
        await api.delete(`/ai/history/${id}`);
        setHistory(history.filter(item => item._id !== id));
        toast.success('History item deleted');
      } catch (err) {
        toast.error('Failed to delete history item');
      }
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      const res = await api.put(`/ai/history/${id}/favorite`);
      setHistory(history.map(item => item._id === id ? { ...item, isFavorite: res.data.isFavorite } : item));
      if (res.data.isFavorite) {
        toast.success('Added to Favorites');
      } else {
        toast.success('Removed from Favorites');
      }
    } catch (err) {
      toast.error('Failed to update favorite status');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6 relative z-10">
      <Helmet>
        <title>History | ProposeAI</title>
        <meta name="description" content="View your past generated proposals and documents." />
      </Helmet>
      
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <div className="bg-indigo-500/10 p-2 rounded-xl ring-1 ring-indigo-500/20">
            <HistoryIcon className="h-6 w-6 text-indigo-500" />
          </div>
          Generation History
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Review and copy your past generated proposals and resume points.</p>
      </div>

      <div className="flex space-x-2 border-b border-gray-200 dark:border-white/10 pb-px">
        <button 
          onClick={() => setActiveTab('all')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'all' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
        >
          <HistoryIcon className="w-4 h-4" /> All Generations
        </button>
        <button 
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'favorites' ? 'border-amber-500 text-amber-600 dark:text-amber-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
        >
          <Star className="w-4 h-4" /> Favorites
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 backdrop-blur-md">
          <p className="text-sm text-red-400 font-medium">{error}</p>
        </div>
      ) : history.filter(item => activeTab === 'all' || item.isFavorite).length === 0 ? (
        <div className="bg-white/50 dark:bg-gray-900/30 border border-gray-200/50 dark:border-white/10 rounded-3xl p-16 text-center shadow-xl backdrop-blur-xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative inline-flex items-center justify-center w-24 h-24 mb-6 rounded-full bg-gradient-to-tr from-indigo-500/20 to-cyan-500/20 ring-1 ring-indigo-500/30 shadow-[0_0_40px_-10px_rgba(99,102,241,0.5)]">
            {activeTab === 'favorites' ? <Star className="h-10 w-10 text-amber-500 dark:text-amber-400" /> : <FolderSearch className="h-10 w-10 text-indigo-500 dark:text-indigo-400" />}
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 relative z-10">No {activeTab === 'favorites' ? 'favorites' : 'history'} yet</h3>
          <p className="text-gray-500 relative z-10">{activeTab === 'favorites' ? "Star your best proposals to save them here." : "Generate your first proposal to see it here."}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {history.filter(item => activeTab === 'all' || item.isFavorite).map((item) => (
            <div key={item._id} className="bg-white/70 dark:bg-gray-900/40 backdrop-blur-xl border border-gray-200/50 dark:border-white/10 rounded-3xl overflow-hidden shadow-lg transition-all hover:shadow-[0_20px_40px_-15px_rgba(99,102,241,0.15)] hover:border-indigo-500/30">
              <div className="px-6 py-4 border-b border-gray-200/50 dark:border-white/5 bg-white/40 dark:bg-black/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    item.type === 'Upwork/Fiverr Proposal' ? 'bg-indigo-500/10 text-indigo-400 ring-1 ring-inset ring-indigo-500/20' : 'bg-cyan-500/10 text-cyan-400 ring-1 ring-inset ring-cyan-500/20'
                  }`}>
                    {item.type}
                  </span>
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="mr-1 h-3.5 w-3.5" />
                    {formatDate(item.createdAt)}
                  </div>
                </div>
                <div className="flex gap-2 items-center">
                  <button
                    onClick={() => handleToggleFavorite(item._id)}
                    className={`flex items-center justify-center transition-colors px-2 py-1.5 rounded-lg ${item.isFavorite ? 'text-amber-500 bg-amber-500/10' : 'text-gray-400 hover:text-amber-400 bg-white/5 hover:bg-amber-500/10'}`}
                    title={item.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                  >
                    <Star className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => handleExportPDF(item.generatedContent, 'History_Proposal')}
                    className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors bg-gray-200 dark:bg-white/5 hover:bg-gray-300 dark:hover:bg-white/10 px-2 py-1.5 rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF
                  </button>
                  <button
                    onClick={() => handleExportWord(item.generatedContent, 'History_Proposal')}
                    className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors bg-gray-200 dark:bg-white/5 hover:bg-gray-300 dark:hover:bg-white/10 px-2 py-1.5 rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" /> Word
                  </button>
                  <button
                    onClick={() => copyToClipboard(item.generatedContent, item._id)}
                    className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors bg-gray-200 dark:bg-white/5 hover:bg-gray-300 dark:hover:bg-white/10 px-3 py-1.5 rounded-lg"
                  >
                    {copiedId === item._id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    {copiedId === item._id ? <span className="text-emerald-400">Copied</span> : 'Copy'}
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="flex items-center justify-center text-gray-400 hover:text-red-400 transition-colors bg-white/5 hover:bg-red-500/10 px-2 py-1.5 rounded-lg"
                    title="Delete History"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Job Description</h4>
                  <div className="bg-gray-50 dark:bg-black/20 rounded-lg p-4 text-sm text-gray-700 dark:text-gray-400 line-clamp-6">
                    {item.jobDescription}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Generated Result</h4>
                  <div className="bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/10 rounded-lg p-4 text-sm text-gray-800 dark:text-gray-300 line-clamp-6">
                    <div className="whitespace-pre-wrap">{item.generatedContent}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;

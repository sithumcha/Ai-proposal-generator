import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Sparkles, Copy, Check, FileText, Briefcase, AlertTriangle, UserCircle, MessageSquare, Download, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';
import AnalyticsWidget from '../components/AnalyticsWidget';
import { useTranslation } from 'react-i18next';

const Dashboard = () => {
  const { user, updateCredits } = useContext(AuthContext);
  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [type, setType] = useState('Upwork/Fiverr Proposal');
  const [tone, setTone] = useState('Default');
  const [framework, setFramework] = useState('None');
  const [companyName, setCompanyName] = useState('');
  const [customInstructions, setCustomInstructions] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [copied, setCopied] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [refineInstruction, setRefineInstruction] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [error, setError] = useState('');
  const [showAnalytics, setShowAnalytics] = useState(false);
  const { t } = useTranslation();

  const tones = ['Default', 'Professional', 'Casual', 'Persuasive', 'Enthusiastic', 'Direct'];

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const res = await api.get('/profile');
        setProfiles(res.data);
        if (res.data.length > 0) {
          setSelectedProfileId(res.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to load profiles');
      }
    };
    fetchProfiles();
  }, []);

  const handleGenerate = async () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description.');
      return;
    }

    if (!selectedProfileId) {
      setError('Please create and select a profile first.');
      return;
    }

    if (!user.isPro && user.credits <= 0) {
      setError('Insufficient credits. Please upgrade to Premium.');
      return;
    }

    setError('');
    setIsGenerating(true);
    setGeneratedContent('');
    setCopied(false);
    setSelectedText('');

    try {
      const token = user?.token || JSON.parse(localStorage.getItem('user'))?.token;
      // Get base URL from axios instance or env
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${baseUrl}/ai/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          jobDescription, 
          type, 
          profileId: selectedProfileId,
          tone,
          framework,
          companyName,
          customInstructions
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to generate content');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      
      let finalCredits = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            let parsedData = null;
            try {
              parsedData = JSON.parse(line.substring(6));
            } catch (e) {
              // JSON parse error on partial chunks is normal in SSE if chunking is split
            }
            
            if (parsedData) {
              if (parsedData.error) {
                throw new Error(parsedData.error);
              }
              if (parsedData.done) {
                finalCredits = parsedData.creditsRemaining;
                continue;
              }
              if (parsedData.text) {
                setGeneratedContent(prev => prev + parsedData.text);
              }
            }
          }
        }
      }

      if (finalCredits !== null) {
        updateCredits(finalCredits);
      }
      toast.success('Successfully generated!');
    } catch (err) {
      toast.error(err.message || 'Failed to generate content');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async () => {
    if (!selectedText || !refineInstruction) return;
    
    setIsRefining(true);
    const generationPromise = api.post('/ai/refine', {
      fullContent: generatedContent,
      selectedText,
      instruction: refineInstruction
    });

    toast.promise(generationPromise, {
      loading: 'Refining selected text...',
      success: 'Text refined successfully!',
      error: 'Failed to refine text.',
    });

    try {
      const res = await generationPromise;
      setGeneratedContent(res.data.updatedContent);
      updateCredits(res.data.creditsRemaining);
      setSelectedText('');
      setRefineInstruction('');
    } catch (err) {
      if (err.response?.status === 403) {
        toast.error('Insufficient credits. Please upgrade to PRO.');
      } else {
        toast.error('Refinement failed. Please try again.');
      }
    } finally {
      setIsRefining(false);
    }
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    const text = selection.toString().trim();
    if (text.length > 0) {
      setSelectedText(text);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContent);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const splitText = doc.splitTextToSize(generatedContent, 180);
    doc.text(splitText, 15, 15);
    doc.save('Proposal.pdf');
  };

  const handleExportWord = async () => {
    const paragraphs = generatedContent.split('\n').map(line => new Paragraph({ children: [new TextRun(line)] }));
    const doc = new Document({ sections: [{ children: paragraphs }] });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, 'Proposal.docx');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 h-full min-h-[80vh]">
      {/* Left Column: Input */}
      <div className="flex flex-col space-y-6">
        <div>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-indigo-400" />
              {t('dashboard.title')}
            </h1>
            <button 
              onClick={() => setShowAnalytics(true)}
              className="flex items-center gap-2 text-sm font-medium text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20 transition-colors"
            >
              <Activity className="w-4 h-4" /> My Stats
            </button>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            {t('dashboard.desc')} <Link to="/dashboard/profile" className="text-indigo-400 hover:underline">profile</Link> is set up.
          </p>
        </div>

        <AnalyticsWidget isOpen={showAnalytics} onClose={() => setShowAnalytics(false)} />

        {error && (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        <div className="bg-white/70 dark:bg-gray-900/60 border border-gray-200/50 dark:border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-2xl flex flex-col flex-1 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <UserCircle className="w-4 h-4 text-gray-500 dark:text-gray-400" /> Select Profile
              </label>
              <select
                value={selectedProfileId}
                onChange={(e) => setSelectedProfileId(e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {profiles.length === 0 && <option value="" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">No profiles found</option>}
                {profiles.map(p => (
                  <option key={p._id} value={p._id} className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">{p.profileName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-gray-500 dark:text-gray-400" /> Output Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {tones.map(t => (
                  <option key={t} value={t} className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Generation Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 mb-4"
            >
              <option value="Upwork/Fiverr Proposal" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Upwork/Fiverr Proposal</option>
              <option value="Cover Letter" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Formal Cover Letter</option>
              <option value="LinkedIn Outreach" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">LinkedIn Outreach Message</option>
              <option value="Tailored Resume Bullet Points" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Tailored Resume Bullet Points</option>
              <option value="Interview Prep" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Interview Prep (5 Q&A)</option>
            </select>
            
            {type === 'Upwork/Fiverr Proposal' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Copywriting Framework</label>
                <select
                  value={framework}
                  onChange={(e) => setFramework(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="None" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Standard / None</option>
                  <option value="AIDA" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">AIDA (Attention, Interest, Desire, Action)</option>
                  <option value="PAS" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">PAS (Problem, Agitate, Solution)</option>
                </select>
              </div>
            )}

            {type === 'Cover Letter' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Company Name (Optional)</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., Google, Microsoft, Tech Corp"
                  className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-black/20 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('dashboard.job_desc')}</label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description or requirements here..."
              className="flex-1 block w-full rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-black/20 px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-colors resize-none min-h-[150px]"
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Additional Instructions (Optional)</label>
            <textarea
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="e.g., Make sure to mention I can start immediately, or include my website link at the end."
              className="block w-full rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-black/20 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-colors resize-none h-20"
            />
          </div>

          <div className="mt-6">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || (!user?.isPro && user?.credits <= 0) || profiles.length === 0}
              className="relative w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 text-sm font-bold text-white shadow-[0_10px_30px_-10px_rgba(99,102,241,0.6)] hover:shadow-[0_20px_40px_-15px_rgba(99,102,241,0.8)] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5 active:translate-y-0 overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
              {isGenerating ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white"></div>
                  Generating Magic...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  {t('dashboard.generate_btn')}
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-white/20 text-xs font-medium tracking-wide border border-white/10 shadow-inner">
                    {user?.isPro ? 'PRO' : (user?.credits > 0 ? '1 Credit' : 'No Credits')}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Output */}
      <div className="flex flex-col h-full">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Generated Output</h2>
          {generatedContent && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportPDF}
                className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors bg-gray-200 dark:bg-white/5 hover:bg-gray-300 dark:hover:bg-white/10 px-3 py-1.5 rounded-lg"
              >
                <Download className="w-3.5 h-3.5" /> PDF
              </button>
              <button
                onClick={handleExportWord}
                className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors bg-gray-200 dark:bg-white/5 hover:bg-gray-300 dark:hover:bg-white/10 px-3 py-1.5 rounded-lg"
              >
                <Download className="w-3.5 h-3.5" /> Word
              </button>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          )}
        </div>

        <div className={`flex-1 rounded-3xl border ${generatedContent ? 'border-indigo-500/30 bg-indigo-50/80 dark:bg-indigo-950/30 shadow-[0_20px_60px_-15px_rgba(99,102,241,0.2)] backdrop-blur-xl' : 'border-gray-200/50 dark:border-white/5 bg-white/50 dark:bg-gray-900/30 backdrop-blur-md'} p-6 relative overflow-hidden flex flex-col transition-all duration-500`}>
          {!generatedContent && !isGenerating && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
              <Sparkles className="w-12 h-12 mb-4 opacity-20" />
              <p>Your generated content will appear here</p>
            </div>
          )}

          {isGenerating && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-indigo-500/20 rounded-full"></div>
                <div className="w-20 h-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
                <Sparkles className="w-6 h-6 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <p className="mt-6 text-indigo-300 font-medium animate-pulse">Crafting the perfect response...</p>
            </div>
          )}

          {generatedContent && (
            <div 
              onMouseUp={handleTextSelection}
              className="prose prose-invert max-w-none overflow-y-auto whitespace-pre-wrap text-gray-800 dark:text-gray-300 leading-relaxed custom-scrollbar pr-4 pb-4 selection:bg-indigo-500/30 selection:text-white"
            >
              {generatedContent}
            </div>
          )}

          {/* Floating Refine Toolbar */}
          {selectedText && generatedContent && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-gray-900/95 backdrop-blur-xl border border-gray-700 rounded-2xl p-2 shadow-2xl z-20 flex items-center gap-2 w-[90%] max-w-md animate-in slide-in-from-top-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="e.g., Make it more professional..."
                  value={refineInstruction}
                  onChange={(e) => setRefineInstruction(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRefine();
                  }}
                  className="w-full bg-black/50 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button
                onClick={handleRefine}
                disabled={isRefining || !refineInstruction}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors flex items-center gap-1"
              >
                {isRefining ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : <Sparkles className="w-4 h-4" />}
                Refine
              </button>
              <button
                onClick={() => {
                  setSelectedText('');
                  setRefineInstruction('');
                }}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

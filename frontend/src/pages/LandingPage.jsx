import { useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Sparkles, Zap, Shield, Target, ChevronRight, CheckCircle2, FileText, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const LandingPage = () => {
  const { user } = useContext(AuthContext);
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const { data } = await api.get('/plans');
        setPlans(data);
      } catch (error) {
        console.error('Failed to fetch plans');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPlans();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#030712] text-gray-900 dark:text-white selection:bg-indigo-500/30 overflow-x-hidden transition-colors">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/30 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen animate-blob" />
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-purple-600/30 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen animate-blob" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-[-20%] left-[20%] w-[40%] h-[40%] bg-cyan-600/30 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen animate-blob" style={{ animationDelay: '4s' }} />
      </div>

      <div className="relative z-10">
        {/* Hero Section */}
        <div className="relative pt-24 pb-32 sm:pt-32 sm:pb-40">
          <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center">
            <motion.div initial="hidden" animate="visible" variants={fadeIn} className="max-w-3xl mx-auto">
              <div className="mb-8 flex justify-center">
                <span className="relative inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-sm font-medium text-indigo-300">
                  <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
                  Gemini 2.5 Flash Engine Integrated
                </span>
              </div>
              <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-7xl mb-8 leading-[1.1] drop-shadow-sm">
                {t('landing.hero_title_1')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 dark:from-indigo-400 dark:via-purple-400 dark:to-cyan-400">{t('landing.hero_title_2')}</span>
              </h1>
              <p className="text-lg leading-8 text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
                {t('landing.hero_desc')}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to={user ? "/dashboard" : "/register"}
                  className="relative w-full sm:w-auto rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-4 text-base font-bold shadow-[0_10px_40px_-10px_rgba(99,102,241,0.6)] hover:shadow-[0_20px_60px_-15px_rgba(99,102,241,0.8)] transition-all hover:-translate-y-1 flex items-center justify-center gap-2 group overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/20 to-indigo-500/0 dark:from-white/0 dark:via-white/20 dark:to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
                  <span className="relative z-10">{user ? "Open Dashboard" : t('landing.cta_start')}</span> 
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform relative z-10" />
                </Link>
                {!user && <p className="text-sm text-gray-500 font-medium">No credit card required. 10 Free Credits.</p>}
              </div>
            </motion.div>
          </div>
        </div>

        {/* How it Works Section */}
        <div id="how-it-works" className="py-24 bg-white dark:bg-gray-900/40 border-y border-gray-200 dark:border-white/5 transition-colors">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeIn} className="text-center mb-16">
              <h2 className="text-indigo-400 font-semibold tracking-wide uppercase text-sm mb-2">Workflow</h2>
              <p className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">From job post to proposal in 3 steps</p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              <div className="hidden md:block absolute top-1/2 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-indigo-500/0 via-indigo-500/50 to-indigo-500/0 -z-10" />
              
              {[
                { step: '01', title: 'Create your Profile', desc: 'Add your skills, bio, and portfolio links once. You can create multiple profiles for different niches.' },
                { step: '02', title: 'Paste Job Details', desc: 'Paste the Upwork or Fiverr job description and select your desired tone and framework (like AIDA or PAS).' },
                { step: '03', title: 'Generate & Win', desc: 'Our AI instantly crafts a highly persuasive proposal. Copy, paste, send, and watch the interviews roll in.' }
              ].map((s, i) => (
                <motion.div key={i} variants={fadeIn} className="bg-white/60 dark:bg-gray-950/60 backdrop-blur-xl p-8 rounded-3xl border border-gray-200/50 dark:border-white/10 relative group hover:border-indigo-500/50 transition-all hover:shadow-[0_20px_40px_-15px_rgba(99,102,241,0.2)] hover:-translate-y-2">
                  <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl rounded-b-none pointer-events-none"></div>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                    {s.step}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 relative z-10">{s.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed relative z-10">{s.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} className="mx-auto max-w-2xl lg:text-center mb-16">
              <h2 className="text-base font-semibold leading-7 text-indigo-400">Everything you need</h2>
              <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                Built for serious freelancers
              </p>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-12 lg:max-w-none lg:grid-cols-3 mx-auto">
              {[
                { icon: Zap, title: 'Lightning Fast', desc: 'Generate proposals, cover letters, and LinkedIn outreach messages in under 3 seconds.' },
                { icon: Target, title: 'Framework Driven', desc: 'Use proven copywriting frameworks like AIDA and PAS to maximize your conversion rates.' },
                { icon: FileText, title: 'Multiple Output Types', desc: 'Not just proposals. Generate tailored Resume Bullet Points and Interview Prep Q&A.' },
              ].map((f, i) => (
                <motion.div key={i} variants={fadeIn} className="flex flex-col group">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 border border-indigo-500/20 mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-indigo-500/5">
                    <f.icon className="h-7 w-7 text-indigo-600 dark:text-indigo-400 group-hover:text-cyan-500 transition-colors" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">{f.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed flex-1">{f.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Pricing Section */}
        <div id="pricing" className="py-24 sm:py-32 bg-white dark:bg-gray-900/40 border-y border-gray-200 dark:border-white/5 relative overflow-hidden transition-colors">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
          
          <div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} className="mx-auto max-w-2xl lg:text-center mb-16">
              <h2 className="text-base font-semibold leading-7 text-indigo-400">Pricing</h2>
              <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                Start free, scale as you win jobs
              </p>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch mt-8 pt-4">
              {/* Free */}
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} className="bg-gray-50 dark:bg-gray-950 rounded-3xl p-8 border border-gray-200 dark:border-white/10 flex flex-col h-full shadow-lg dark:shadow-none mt-4 md:mt-0">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Free Starter</h3>
                <p className="mt-4 text-gray-600 dark:text-gray-400 text-sm">Perfect for trying out the AI magic.</p>
                <p className="mt-6 flex items-baseline gap-x-1">
                  <span className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">$0</span>
                </p>
                <ul className="mt-8 space-y-4 text-sm leading-6 text-gray-700 dark:text-gray-300 flex-1">
                  <li className="flex gap-x-3 items-center"><CheckCircle2 className="h-5 w-5 text-indigo-500 dark:text-indigo-400" /> 10 Free AI Generations</li>
                  <li className="flex gap-x-3 items-center"><CheckCircle2 className="h-5 w-5 text-indigo-500 dark:text-indigo-400" /> All Generation Types</li>
                  <li className="flex gap-x-3 items-center"><CheckCircle2 className="h-5 w-5 text-indigo-500 dark:text-indigo-400" /> 1 Profile</li>
                </ul>
                <Link to={user ? "/dashboard" : "/register"} className="mt-8 block rounded-xl bg-gray-200 dark:bg-white/5 border border-gray-300 dark:border-white/10 px-3 py-3.5 text-center text-sm font-semibold text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-white/10 transition-colors">
                  {user ? "Go to Dashboard" : "Get Started Free"}
                </Link>
              </motion.div>


              {/* Dynamic Plans */}
              {isLoading ? (
                <>
                  <div className="h-[480px] rounded-3xl bg-gray-200 dark:bg-white/5 animate-pulse"></div>
                  <div className="h-[480px] rounded-3xl bg-gray-200 dark:bg-white/5 animate-pulse"></div>
                </>
              ) : (
                plans.map(plan => (
                  <motion.div 
                    key={plan._id}
                    initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} 
                    className={plan.popular 
                      ? "bg-gradient-to-b from-indigo-600 to-indigo-800 rounded-3xl p-8 border border-indigo-400 shadow-[0_20px_80px_-15px_rgba(79,70,229,0.7)] md:scale-105 flex flex-col relative z-10 h-full min-h-[480px] group mt-8 md:mt-0"
                      : "bg-gray-50 dark:bg-gray-950 rounded-3xl p-8 border border-gray-200 dark:border-white/10 flex flex-col h-full shadow-lg dark:shadow-none mt-4 md:mt-0"
                    }
                  >
                    {plan.popular && <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay rounded-3xl overflow-hidden pointer-events-none"></div>}
                    {plan.popular && (
                      <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-amber-500/40 z-20 whitespace-nowrap">
                        Most Popular
                      </div>
                    )}
                    <h3 className={`text-xl font-semibold ${plan.popular ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{plan.name}</h3>
                    <p className={`mt-4 text-sm ${plan.popular ? 'text-indigo-200' : 'text-gray-600 dark:text-gray-400'}`}>
                      {plan.type === 'subscription' ? 'For serious freelancers scaling their business.' : 'For occasional users who don\'t want a sub.'}
                    </p>
                    <p className="mt-6 flex items-baseline gap-x-1">
                      <span className={`text-${plan.popular ? '5xl' : '4xl'} font-bold tracking-tight ${plan.popular ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{plan.price}</span>
                      {plan.type === 'subscription' && <span className={`text-sm font-semibold leading-6 ${plan.popular ? 'text-indigo-200' : 'text-gray-500 dark:text-gray-400'}`}>/month</span>}
                      {plan.type === 'credits' && <span className={`text-sm font-semibold leading-6 ${plan.popular ? 'text-gray-500' : 'text-gray-500 dark:text-gray-400'}`}>/one-time</span>}
                    </p>
                    <ul className={`mt-8 space-y-4 text-sm leading-6 flex-1 font-medium ${plan.popular ? 'text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex gap-x-3 items-center">
                          {plan.popular ? <Check className="h-5 w-5 text-amber-300 drop-shadow" /> : <CheckCircle2 className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />}
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Link to={user ? "/dashboard/pricing" : "/register"} className={`mt-8 block rounded-xl px-3 py-${plan.popular ? '4' : '3.5'} text-center text-sm font-${plan.popular ? 'bold' : 'semibold'} transition-colors ${
                      plan.popular
                        ? 'bg-white text-indigo-600 hover:bg-gray-50 shadow-xl'
                        : 'bg-gray-200 dark:bg-white/5 border border-gray-300 dark:border-white/10 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-white/10'
                    }`}>
                      {plan.type === 'subscription' ? 'Upgrade to PRO' : 'Buy Pack'}
                    </Link>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-gray-200 dark:border-white/5 py-12 text-center bg-gray-100 dark:bg-black transition-colors">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <span className="text-lg font-bold text-gray-900 dark:text-white">ProposeAI</span>
          </div>
          <p className="text-gray-500 text-sm">© {new Date().getFullYear()} ProposeAI. All rights reserved.</p>
          <div className="mt-6 flex justify-center gap-6">
            <a href="#" className="text-gray-500 hover:text-white transition-colors">Terms</a>
            <a href="#" className="text-gray-500 hover:text-white transition-colors">Privacy</a>
            <a href="#" className="text-gray-500 hover:text-white transition-colors">Contact</a>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LandingPage;

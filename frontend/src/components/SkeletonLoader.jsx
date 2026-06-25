import { Sparkles } from 'lucide-react';

export const FullPageLoader = () => (
  <div className="fixed inset-0 bg-gray-50/80 dark:bg-gray-950/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center transition-colors">
    <div className="relative">
      <div className="w-20 h-20 border-4 border-indigo-500/20 rounded-full"></div>
      <div className="w-20 h-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
      <Sparkles className="w-6 h-6 text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
    </div>
    <h2 className="mt-6 text-xl font-bold text-gray-900 dark:text-white animate-pulse font-outfit">Loading ProposeAI...</h2>
  </div>
);

export const CardSkeleton = () => (
  <div className="bg-white/50 dark:bg-gray-900/30 backdrop-blur-md rounded-3xl p-6 border border-gray-200/50 dark:border-white/5 shadow-sm animate-pulse flex flex-col gap-4">
    <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded-lg w-1/3"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-lg w-full"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-lg w-5/6"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-lg w-4/6"></div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="bg-white/50 dark:bg-gray-900/30 backdrop-blur-md rounded-3xl p-6 border border-gray-200/50 dark:border-white/5 shadow-sm animate-pulse flex flex-col gap-4">
    <div className="flex justify-between items-center">
      <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded-lg w-1/4"></div>
      <div className="h-8 w-20 bg-gray-200 dark:bg-gray-800 rounded-xl"></div>
    </div>
    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-lg w-3/4"></div>
    <div className="flex gap-2 mt-2">
      <div className="h-6 w-16 bg-indigo-200/50 dark:bg-indigo-900/30 rounded-full"></div>
      <div className="h-6 w-20 bg-indigo-200/50 dark:bg-indigo-900/30 rounded-full"></div>
      <div className="h-6 w-14 bg-indigo-200/50 dark:bg-indigo-900/30 rounded-full"></div>
    </div>
  </div>
);

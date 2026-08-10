import React from 'react';

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading details...' }) => {
  return (
    <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );
};

export const JobCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 animate-pulse space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
        <div className="space-y-2 flex-1">
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div>
        </div>
      </div>
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
      <div className="h-12 bg-slate-100 dark:bg-slate-700/50 rounded-lg"></div>
    </div>
  );
};

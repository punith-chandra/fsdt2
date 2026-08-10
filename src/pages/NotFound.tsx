import React from 'react';
import { Home, Search } from 'lucide-react';

export const NotFound: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-4">
      <div className="w-16 h-16 rounded-3xl bg-blue-100 text-blue-600 flex items-center justify-center">
        <Search className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">404 - Page Not Found</h1>
      <p className="text-xs text-slate-500 max-w-sm">
        The requested job page or path could not be located on JobPortal.
      </p>
      <button
        onClick={() => onNavigate('home')}
        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2"
      >
        <Home className="w-4 h-4" /> Return to Home
      </button>
    </div>
  );
};

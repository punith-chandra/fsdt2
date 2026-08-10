import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserCheck, Building2, ShieldCheck, LogOut } from 'lucide-react';

export const QuickRoleLogin: React.FC = () => {
  const { user, quickLogin, logout } = useAuth();

  const handleQuickLogin = async (email: string) => {
    try {
      await quickLogin(email, 'password123');
    } catch (err) {
      console.error('Quick login failed:', err);
    }
  };

  return (
    <div className="bg-slate-900 text-slate-200 py-2 px-4 border-b border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2 shadow-inner">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-blue-400 uppercase tracking-wider text-[10px]">Demo Quick Login:</span>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => handleQuickLogin('seeker@jobportal.com')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded transition-all font-medium ${
              user?.role === 'seeker'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Job Seeker (Alex)
          </button>

          <button
            onClick={() => handleQuickLogin('employer@jobportal.com')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded transition-all font-medium ${
              user?.role === 'employer'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Employer (TechCorp)
          </button>

          <button
            onClick={() => handleQuickLogin('admin@jobportal.com')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded transition-all font-medium ${
              user?.role === 'admin'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin
          </button>
        </div>
      </div>

      {user ? (
        <div className="flex items-center gap-2 text-[11px]">
          <span>
            Logged in as <strong className="text-white">{user.name}</strong> ({user.role})
          </span>
          <button
            onClick={logout}
            className="text-slate-400 hover:text-red-400 flex items-center gap-1 ml-1 transition"
            title="Logout"
          >
            <LogOut className="w-3 h-3" />
            Exit
          </button>
        </div>
      ) : (
        <span className="text-slate-400 italic text-[11px]">Click a role above to explore features</span>
      )}
    </div>
  );
};

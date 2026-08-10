import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Application, SavedJob, Job } from '../../types';
import { ProfileCompletionCard } from '../../components/ProfileCompletionCard';
import { JobCard } from '../../components/JobCard';
import {
  Briefcase,
  Bookmark,
  CheckCircle2,
  Clock,
  User,
  Building,
  FileText,
  Trash2,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

interface SeekerDashboardProps {
  onNavigate: (page: string, params?: any) => void;
  onViewJobDetails: (jobId: string) => void;
}

export const SeekerDashboard: React.FC<SeekerDashboardProps> = ({
  onNavigate,
  onViewJobDetails,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'applied' | 'saved'>('applied');
  const [applications, setApplications] = useState<(Application & { job?: Job })[]>([]);
  const [savedJobs, setSavedJobs] = useState<(SavedJob & { job?: Job })[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [appsRes, savedRes] = await Promise.all([
        api.getMyApplications(),
        api.getSavedJobs(),
      ]);
      setApplications(appsRes.applications);
      setSavedJobs(savedRes.savedJobs);
    } catch (err) {
      console.error('Failed to load seeker dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleWithdraw = async (appId: string) => {
    if (!confirm('Are you sure you want to withdraw this job application?')) return;
    try {
      await api.withdrawApplication(appId);
      setApplications((prev) => prev.filter((a) => a.id !== appId));
    } catch (err: any) {
      alert(err.message || 'Failed to withdraw application');
    }
  };

  const statusColorMap: Record<string, string> = {
    Applied: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200',
    'Under Review': 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200',
    Shortlisted: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-purple-200',
    Selected: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200',
    Rejected: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border-rose-200',
  };

  if (!user) {
    return (
      <div className="py-20 text-center space-y-3">
        <p className="text-xs text-slate-500">Please log in to view your seeker dashboard.</p>
        <button onClick={() => onNavigate('login')} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold">
          Sign In
        </button>
      </div>
    );
  }

  const shortlistedCount = applications.filter((a) => a.status === 'Shortlisted').length;
  const selectedCount = applications.filter((a) => a.status === 'Selected').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Header */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
            alt={user.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500/30"
          />
          <div>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              Job Seeker Portal
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Welcome back, {user.name}!
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {user.seekerProfile?.headline || 'Update your profile to stand out to hiring managers.'}
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('seeker-profile')}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-2"
        >
          <User className="w-4 h-4" />
          Edit My Profile
        </button>
      </div>

      {/* Main Grid: Dashboard Content & Profile Completion Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Tabs Area */}
        <div className="lg:col-span-8 space-y-6">
          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-slate-400 text-[11px] block font-semibold">Total Applied</span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{applications.length}</span>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-slate-400 text-[11px] block font-semibold">Shortlisted / Selected</span>
              <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {shortlistedCount + selectedCount}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-slate-400 text-[11px] block font-semibold">Saved Bookmarks</span>
              <span className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{savedJobs.length}</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 dark:border-slate-700 gap-6">
            <button
              onClick={() => setActiveTab('applied')}
              className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition ${
                activeTab === 'applied'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Applied Jobs ({applications.length})
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition ${
                activeTab === 'saved'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              Saved Jobs ({savedJobs.length})
            </button>
          </div>

          {/* Tab Content */}
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading your applications...</div>
          ) : activeTab === 'applied' ? (
            applications.length === 0 ? (
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-10 text-center border border-slate-200 dark:border-slate-700 space-y-3">
                <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">No applications yet</h3>
                <p className="text-xs text-slate-500">Explore open job listings and submit your application!</p>
                <button
                  onClick={() => onNavigate('jobs')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold"
                >
                  Find Jobs Now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                            statusColorMap[app.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {app.status}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Applied {new Date(app.appliedAt).toLocaleDateString()}
                        </span>
                      </div>

                      <h3
                        onClick={() => onViewJobDetails(app.jobId)}
                        className="text-base font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                      >
                        {app.jobTitle || app.job?.title || 'Job Listing'}
                      </h3>

                      <p className="text-xs text-slate-500 font-medium">
                        {app.companyName || app.job?.companyName}
                      </p>

                      {app.coverNote && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 mt-2">
                          "{app.coverNote}"
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => onViewJobDetails(app.jobId)}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-200 transition flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View Job
                      </button>
                      <button
                        onClick={() => handleWithdraw(app.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 transition"
                        title="Withdraw Application"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : savedJobs.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-10 text-center border border-slate-200 dark:border-slate-700 space-y-3">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">No saved bookmarks</h3>
              <p className="text-xs text-slate-500">Bookmark interesting jobs to review and apply later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedJobs.map(
                (savedItem) =>
                  savedItem.job && (
                    <JobCard
                      key={savedItem.id}
                      job={savedItem.job}
                      isSavedInitial={true}
                      onViewDetails={(j) => onViewJobDetails(j.id)}
                      onToggleSave={() => fetchDashboardData()}
                    />
                  )
              )}
            </div>
          )}
        </div>

        {/* Sidebar: Profile Completion */}
        <div className="lg:col-span-4 space-y-6">
          <ProfileCompletionCard
            user={user}
            onNavigateProfile={() => onNavigate('seeker-profile')}
          />
        </div>
      </div>
    </div>
  );
};

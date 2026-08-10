import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Job, Application, EmployerStats, EmployerProfile } from '../../types';
import {
  Building2,
  PlusCircle,
  Users,
  Briefcase,
  CheckCircle2,
  Trash2,
  Edit,
  ExternalLink,
  Eye,
  Sparkles,
} from 'lucide-react';

interface EmployerDashboardProps {
  onNavigate: (page: string, params?: any) => void;
  onViewJobDetails: (jobId: string) => void;
}

export const EmployerDashboard: React.FC<EmployerDashboardProps> = ({
  onNavigate,
  onViewJobDetails,
}) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<EmployerStats & { selectedCount: number }>({
    totalJobs: 0,
    activeJobs: 0,
    totalApplicants: 0,
    shortlistedCount: 0,
    selectedCount: 0,
  });

  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [recentApplicants, setRecentApplicants] = useState<Application[]>([]);
  const [companyProfile, setCompanyProfile] = useState<EmployerProfile | undefined>();
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.getEmployerDashboard();
      setStats(res.stats);
      setMyJobs(res.jobs);
      setRecentApplicants(res.recentApplicants);
      setCompanyProfile(res.employerProfile);
    } catch (err) {
      console.error('Failed to load employer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job listing? All associated applications will also be removed.')) return;
    try {
      await api.deleteJob(jobId);
      fetchDashboardData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete job listing.');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={
              companyProfile?.logo ||
              user.avatar ||
              `https://api.dicebear.com/7.x/identicon/svg?seed=${user.name}`
            }
            alt="Company"
            className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/30 bg-slate-50"
          />
          <div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Employer Console
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {companyProfile?.companyName || user.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {companyProfile?.industry || 'Technology'} • {companyProfile?.location || 'Headquarters'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigate('post-job')}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Post New Job
          </button>
          <button
            onClick={() => onNavigate('company-profile')}
            className="px-4 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl hover:bg-slate-200 transition flex items-center gap-2"
          >
            <Building2 className="w-4 h-4" />
            Company Branding
          </button>
        </div>
      </div>

      {/* Overview Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <span className="text-slate-400 text-[11px] block font-semibold uppercase tracking-wider">Total Postings</span>
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 block">{stats.totalJobs}</span>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <span className="text-slate-400 text-[11px] block font-semibold uppercase tracking-wider">Active Openings</span>
          <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 block">{stats.activeJobs}</span>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <span className="text-slate-400 text-[11px] block font-semibold uppercase tracking-wider">Total Candidates</span>
          <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 mt-1 block">{stats.totalApplicants}</span>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <span className="text-slate-400 text-[11px] block font-semibold uppercase tracking-wider">Shortlisted Talent</span>
          <span className="text-3xl font-extrabold text-purple-600 dark:text-purple-400 mt-1 block">{stats.shortlistedCount}</span>
        </div>
      </div>

      {/* Posted Jobs Section */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-600" />
            My Posted Job Listings ({myJobs.length})
          </h2>

          <button
            onClick={() => onNavigate('post-job')}
            className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
          >
            + Add New Role
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading company job postings...</div>
        ) : myJobs.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-3">
            <Briefcase className="w-10 h-10 mx-auto text-slate-300" />
            <p className="text-xs">You haven't created any job postings yet.</p>
            <button
              onClick={() => onNavigate('post-job')}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold"
            >
              Post First Job
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {myJobs.map((job) => (
              <div
                key={job.id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                        job.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                          : job.status === 'pending'
                          ? 'bg-amber-100 text-amber-700 border-amber-200'
                          : 'bg-rose-100 text-rose-700 border-rose-200'
                      }`}
                    >
                      {job.status}
                    </span>
                    <span className="text-[11px] text-slate-400">{job.location} • {job.jobType}</span>
                  </div>

                  <h3
                    onClick={() => onViewJobDetails(job.id)}
                    className="text-base font-bold text-slate-900 dark:text-white hover:text-blue-600 cursor-pointer"
                  >
                    {job.title}
                  </h3>

                  <p className="text-xs text-slate-500">
                    Posted on {new Date(job.createdAt).toLocaleDateString()} • Salary: {job.salaryMin >= 100000 ? `₹${(job.salaryMin / 100000).toFixed(job.salaryMin % 100000 === 0 ? 0 : 1)}L` : `₹${job.salaryMin.toLocaleString('en-IN')}`} - {job.salaryMax >= 100000 ? `₹${(job.salaryMax / 100000).toFixed(job.salaryMax % 100000 === 0 ? 0 : 1)}L` : `₹${job.salaryMax.toLocaleString('en-IN')}`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 self-end md:self-center">
                  <button
                    onClick={() => onNavigate('manage-applicants', { jobId: job.id })}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Candidates ({job.applicantsCount})
                  </button>

                  <button
                    onClick={() => onNavigate('post-job', { jobId: job.id })}
                    className="p-2 text-slate-500 hover:text-blue-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition"
                    title="Edit Job Post"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDeleteJob(job.id)}
                    className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition"
                    title="Delete Job Post"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Application, ApplicationStatus, Job } from '../../types';
import {
  Users,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  Mail,
  Download,
  Search,
  Filter,
} from 'lucide-react';

interface ManageApplicantsProps {
  initialJobId?: string;
  onNavigate: (page: string) => void;
}

export const ManageApplicants: React.FC<ManageApplicantsProps> = ({
  initialJobId,
  onNavigate,
}) => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>(initialJobId || 'all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const fetchApplicantsData = async () => {
    try {
      setLoading(true);
      const [dashRes, appsRes] = await Promise.all([
        api.getEmployerDashboard(),
        api.getEmployerApplicants(selectedJobId === 'all' ? undefined : selectedJobId),
      ]);
      setJobs(dashRes.jobs);
      setApplications(appsRes.applicants || []);
    } catch (err) {
      console.error('Failed to load candidate applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicantsData();
  }, [selectedJobId]);

  const handleStatusChange = async (appId: string, newStatus: ApplicationStatus) => {
    try {
      await api.updateApplicantStatus(appId, newStatus);
      setApplications((prev) =>
        prev.map((app) => (app.id === appId ? { ...app, status: newStatus } : app))
      );
    } catch (err: any) {
      alert(err.message || 'Failed to update applicant status');
    }
  };

  const filteredApps = applications.filter((app) => {
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;
    return true;
  });

  const statusBadgeStyle: Record<string, string> = {
    Applied: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200',
    'Under Review': 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200',
    Shortlisted: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-purple-200',
    Selected: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200',
    Rejected: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border-rose-200',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        onClick={() => onNavigate('employer-dashboard')}
        className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center gap-1"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Talent Pipeline
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Manage Candidate Applications
          </h1>
          <p className="text-xs text-slate-500">
            Review candidate credentials, download resumes, and update recruitment status stages.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Job Listings ({jobs.length})</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Under Review">Under Review</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Selected">Selected</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Candidate List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading candidates...</div>
      ) : filteredApps.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700 space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No applicants found</h3>
          <p className="text-xs text-slate-500">
            No candidate submissions matching the selected filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-4">
                  <img
                    src={app.seekerAvatar || `https://api.dicebear.com/7.x/initials/svg?seed=${app.seekerName}`}
                    alt={app.seekerName}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-100 dark:border-slate-700"
                  />
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{app.seekerName}</h3>
                    <p className="text-xs text-slate-500 font-medium">{app.seekerHeadline || 'Job Candidate'}</p>
                    <span className="text-[11px] text-blue-600 dark:text-blue-400 font-bold block mt-0.5">
                      Applied for: {app.jobTitle}
                    </span>
                  </div>
                </div>

                {/* Status Selector Dropdown */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500">Stage:</span>
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value as ApplicationStatus)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      statusBadgeStyle[app.status] || 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    <option value="Applied">Applied</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Selected">Selected</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {/* Cover Note & Resume */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-8 space-y-2">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Cover Note</span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                    {app.coverNote || 'No cover note provided by applicant.'}
                  </p>
                </div>

                <div className="md:col-span-4 flex flex-col justify-between space-y-2 bg-blue-50/50 dark:bg-blue-950/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/40">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-blue-600 dark:text-blue-400">
                    Applicant Resume
                  </span>

                  {app.resumeUrl ? (
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      View / Download PDF Resume
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400 italic">No resume PDF uploaded.</span>
                  )}

                  <a
                    href={`mailto:${app.seekerEmail}`}
                    className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Mail className="w-3.5 h-3.5" /> Contact: {app.seekerEmail}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

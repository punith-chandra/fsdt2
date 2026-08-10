import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { User, Job } from '../../types';
import {
  ShieldAlert,
  Users,
  Briefcase,
  CheckCircle2,
  XCircle,
  Trash2,
  Lock,
  Unlock,
  Check,
  Search,
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
  onViewJobDetails: (jobId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigate,
  onViewJobDetails,
}) => {
  const [activeTab, setActiveTab] = useState<'moderation' | 'users'>('moderation');
  const [stats, setStats] = useState<any>({
    totalUsers: 0,
    seekersCount: 0,
    employersCount: 0,
    totalJobs: 0,
    pendingJobs: 0,
    approvedJobs: 0,
  });

  const [users, setUsers] = useState<User[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, jobsRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getAdminJobs(),
      ]);

      setStats(statsRes.stats);
      setUsers(usersRes.users);
      setJobs(jobsRes.jobs);
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleBlock = async (userId: string, currentStatus: boolean) => {
    try {
      await api.toggleBlockUser(userId);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isBlocked: !currentStatus } : u))
      );
    } catch (err: any) {
      alert(err.message || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (err: any) {
      alert(err.message || 'Failed to delete user');
    }
  };

  const handleJobAction = async (jobId: string, status: 'approved' | 'rejected') => {
    try {
      await api.updateJobStatus(jobId, status);
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, status } : j))
      );
    } catch (err: any) {
      alert(err.message || 'Failed to update job status');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-purple-300" /> Platform Super Admin Console
          </span>
          <h1 className="text-3xl font-extrabold mt-1">Platform Moderation</h1>
          <p className="text-xs text-purple-200 mt-1">
            Moderate job postings, review registered accounts, and control system configuration.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="bg-white/10 backdrop-blur px-4 py-2.5 rounded-2xl text-center border border-white/10">
            <span className="text-[10px] text-purple-200 uppercase block font-semibold">Total Accounts</span>
            <span className="text-xl font-extrabold">{stats.totalUsers}</span>
          </div>
          <div className="bg-white/10 backdrop-blur px-4 py-2.5 rounded-2xl text-center border border-white/10">
            <span className="text-[10px] text-purple-200 uppercase block font-semibold">Pending Moderation</span>
            <span className="text-xl font-extrabold text-amber-300">{stats.pendingJobs}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-700 gap-6">
        <button
          onClick={() => setActiveTab('moderation')}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition ${
            activeTab === 'moderation'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Job Moderation ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition ${
            activeTab === 'users'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          User Management ({users.length})
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading admin control plane...</div>
      ) : activeTab === 'moderation' ? (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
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
                  <span className="text-[11px] text-slate-400">{job.companyName} • {job.location}</span>
                </div>

                <h3
                  onClick={() => onViewJobDetails(job.id)}
                  className="text-base font-bold text-slate-900 dark:text-white hover:text-purple-600 cursor-pointer"
                >
                  {job.title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2">{job.description}</p>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                {job.status !== 'approved' && (
                  <button
                    onClick={() => handleJobAction(job.id, 'approved')}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1"
                  >
                    <Check className="w-4 h-4" /> Approve
                  </button>
                )}

                {job.status !== 'rejected' && (
                  <button
                    onClick={() => handleJobAction(job.id, 'rejected')}
                    className="px-3 py-2 bg-rose-100 hover:bg-rose-200 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 text-xs font-bold rounded-xl transition flex items-center gap-1"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Users List */
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-700 text-[11px] font-extrabold uppercase text-slate-500">
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                    <td className="p-4 flex items-center gap-3">
                      <img
                        src={u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${u.name}`}
                        alt={u.name}
                        className="w-10 h-10 rounded-xl object-cover border"
                      />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">{u.name}</span>
                        <span className="text-[11px] text-slate-400">{u.email}</span>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="capitalize px-2.5 py-1 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-[10px] rounded-lg">
                        {u.role}
                      </span>
                    </td>

                    <td className="p-4">
                      {u.isBlocked ? (
                        <span className="text-rose-600 font-bold flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5" /> Blocked
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Active
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleToggleBlock(u.id, !!u.isBlocked)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold"
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>

                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

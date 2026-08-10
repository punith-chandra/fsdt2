import React, { useState } from 'react';
import { Job } from '../types';
import { MapPin, IndianRupee, Bookmark, BookmarkCheck, Clock, Building2, Briefcase, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface JobCardProps {
  job: Job;
  isSavedInitial?: boolean;
  onViewDetails: (job: Job) => void;
  onToggleSave?: (jobId: string, isSavedNow: boolean) => void;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  isSavedInitial = false,
  onViewDetails,
  onToggleSave,
}) => {
  const { user } = useAuth();
  const [saved, setSaved] = useState(isSavedInitial);
  const [saving, setSaving] = useState(false);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      alert('Please log in to save jobs.');
      return;
    }
    try {
      setSaving(true);
      const res = await api.toggleSaveJob(job.id);
      setSaved(res.saved);
      if (onToggleSave) onToggleSave(job.id, res.saved);
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const formatSalary = (min: number, max: number, period = 'per year') => {
    if (!min && !max) return 'Competitive Salary';
    const formatVal = (val: number) => {
      if (val >= 100000) {
        const lakhs = val / 100000;
        return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)} Lakhs`;
      }
      if (val >= 1000) {
        return `₹${Math.round(val / 1000)}k`;
      }
      return `₹${val.toLocaleString('en-IN')}`;
    };
    return `${formatVal(min)} - ${formatVal(max)} ${period === 'per year' ? '/yr' : '/mo'}`;
  };

  return (
    <div
      onClick={() => onViewDetails(job)}
      className="group relative bg-white dark:bg-slate-800/90 rounded-xl p-5 border border-slate-200 dark:border-slate-700/80 hover:border-blue-500/50 dark:hover:border-blue-500/50 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Top Header: Company Logo, Title, Bookmark */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <img
              src={job.companyLogo || `https://api.dicebear.com/7.x/identicon/svg?seed=${job.companyName}`}
              alt={job.companyName}
              className="w-12 h-12 rounded-xl object-cover border border-slate-100 dark:border-slate-700 bg-slate-50 shrink-0"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                {job.companyName}
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug line-clamp-1">
                {job.title}
              </h3>
            </div>
          </div>

          <button
            onClick={handleBookmark}
            disabled={saving}
            className={`p-2 rounded-lg transition ${
              saved
                ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
            title={saved ? 'Remove Bookmark' : 'Bookmark Job'}
          >
            {saved ? <BookmarkCheck className="w-5 h-5 fill-current" /> : <Bookmark className="w-5 h-5" />}
          </button>
        </div>

        {/* Location & Salary Info Chips */}
        <div className="mt-3.5 flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {job.location}
          </span>
          <span className="flex items-center gap-1 font-semibold text-slate-900 dark:text-slate-100">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            {formatSalary(job.salaryMin, job.salaryMax, job.salaryPeriod)}
          </span>
          <span className="flex items-center gap-1">
            <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {job.jobType}
          </span>
        </div>

        {/* Description snippet */}
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
          {job.description}
        </p>

        {/* Skills Tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 4).map((skill, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 text-[11px] font-medium"
            >
              {skill}
            </span>
          ))}
          {job.skills.length > 4 && (
            <span className="px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 text-slate-400 text-[10px]">
              +{job.skills.length - 4} more
            </span>
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1 text-[11px]">
          <Clock className="w-3 h-3" />
          Posted {new Date(job.createdAt).toLocaleDateString()}
        </span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(job);
          }}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1"
        >
          View Details & Apply
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

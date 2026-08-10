import React from 'react';
import { Job } from '../types';
import { JobCard } from './JobCard';
import { Clock, ArrowRight } from 'lucide-react';

interface LatestJobsProps {
  jobs: Job[];
  onViewDetails: (job: Job) => void;
  onSeeAll: () => void;
}

export const LatestJobs: React.FC<LatestJobsProps> = ({ jobs, onViewDetails, onSeeAll }) => {
  return (
    <section className="py-12 bg-slate-50 dark:bg-slate-900/40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <Clock className="w-3.5 h-3.5" />
              Fresh Openings
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Latest Job Openings
            </h2>
          </div>
          <button
            onClick={onSeeAll}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            View Full Job Directory
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {jobs.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No job listings available right now. Check back soon!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.slice(0, 6).map((job) => (
              <JobCard key={job.id} job={job} onViewDetails={onViewDetails} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

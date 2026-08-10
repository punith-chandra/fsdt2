import React from 'react';
import { Job } from '../types';
import { JobCard } from './JobCard';
import { Sparkles, ArrowRight } from 'lucide-react';

interface FeaturedJobsProps {
  jobs: Job[];
  onViewDetails: (job: Job) => void;
  onSeeAll: () => void;
}

export const FeaturedJobs: React.FC<FeaturedJobsProps> = ({ jobs, onViewDetails, onSeeAll }) => {
  if (!jobs || jobs.length === 0) return null;

  return (
    <section className="py-12 bg-white dark:bg-slate-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-500">
              <Sparkles className="w-3.5 h-3.5" />
              Handpicked Roles
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Featured Job Listings
            </h2>
          </div>
          <button
            onClick={onSeeAll}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            Explore All Featured ({jobs.length})
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.slice(0, 3).map((job) => (
            <JobCard key={job.id} job={job} onViewDetails={onViewDetails} />
          ))}
        </div>
      </div>
    </section>
  );
};

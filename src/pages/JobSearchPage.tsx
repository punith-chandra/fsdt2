import React, { useState, useEffect } from 'react';
import { Job, JobFilters } from '../types';
import { JobCard } from '../components/JobCard';
import { JobCardSkeleton } from '../components/LoadingSpinner';
import { api } from '../services/api';
import {
  Search,
  MapPin,
  Briefcase,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';

interface JobSearchPageProps {
  initialFilters?: Partial<JobFilters>;
  onViewJobDetails: (jobId: string) => void;
}

export const JobSearchPage: React.FC<JobSearchPageProps> = ({
  initialFilters,
  onViewJobDetails,
}) => {
  const [filters, setFilters] = useState<JobFilters>({
    search: initialFilters?.search || '',
    location: initialFilters?.location || '',
    category: initialFilters?.category || 'All',
    jobType: initialFilters?.jobType || 'All',
    experienceLevel: initialFilters?.experienceLevel || 'All',
    minSalary: initialFilters?.minSalary || 0,
    maxSalary: initialFilters?.maxSalary || 5000000,
    companyName: initialFilters?.companyName || '',
  });

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    if (initialFilters) {
      setFilters((prev) => ({
        ...prev,
        ...initialFilters,
      }));
    }
  }, [initialFilters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.getJobs({
        ...filters,
        page,
        limit: 9,
      });
      setJobs(res.jobs);
      setTotalPages(res.totalPages);
      setTotalJobs(res.total);
    } catch (err) {
      console.error('Failed to search jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filters, page]);

  const handleResetFilters = () => {
    setFilters({
      search: '',
      location: '',
      category: 'All',
      jobType: 'All',
      experienceLevel: 'All',
      minSalary: 0,
      maxSalary: 5000000,
      companyName: '',
    });
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Explore Job Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Showing <strong className="text-slate-900 dark:text-white">{totalJobs}</strong> available job listings matching your criteria
          </p>
        </div>

        <button
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          className="md:hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl font-semibold text-xs"
        >
          <Filter className="w-4 h-4 text-blue-600" />
          {showMobileFilters ? 'Hide Search Filters' : 'Show Search Filters'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Filter Sidebar */}
        <div
          className={`md:col-span-3 space-y-6 ${
            showMobileFilters ? 'block' : 'hidden md:block'
          }`}
        >
          <div className="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700/80 pb-3">
              <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-blue-600" />
                Refine Search
              </span>
              <button
                onClick={handleResetFilters}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Keyword Search */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Keyword</label>
              <div className="flex items-center px-3 py-2 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700">
                <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
                <input
                  type="text"
                  placeholder="Title, skill, or role"
                  value={filters.search}
                  onChange={(e) => {
                    setFilters({ ...filters, search: e.target.value });
                    setPage(1);
                  }}
                  className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Location</label>
              <div className="flex items-center px-3 py-2 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
                <input
                  type="text"
                  placeholder="City, state, or Remote"
                  value={filters.location}
                  onChange={(e) => {
                    setFilters({ ...filters, location: e.target.value });
                    setPage(1);
                  }}
                  className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category</label>
              <select
                value={filters.category}
                onChange={(e) => {
                  setFilters({ ...filters, category: e.target.value });
                  setPage(1);
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Software Development">Software Development</option>
                <option value="Design & Creative">Design & Creative</option>
                <option value="Marketing & Sales">Marketing & Sales</option>
                <option value="Finance & Accounting">Finance & Accounting</option>
                <option value="Product Management">Product Management</option>
                <option value="Human Resources">Human Resources</option>
              </select>
            </div>

            {/* Job Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Job Type</label>
              <div className="space-y-1">
                {['All', 'Full-time', 'Part-time', 'Remote', 'Contract', 'Internship'].map((type) => (
                  <label key={type} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer py-1">
                    <input
                      type="radio"
                      name="jobType"
                      checked={filters.jobType === type}
                      onChange={() => {
                        setFilters({ ...filters, jobType: type });
                        setPage(1);
                      }}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Experience Level */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Experience Level</label>
              <select
                value={filters.experienceLevel}
                onChange={(e) => {
                  setFilters({ ...filters, experienceLevel: e.target.value });
                  setPage(1);
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="All">Any Experience</option>
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead / Executive">Lead / Executive</option>
              </select>
            </div>

            {/* Minimum Salary Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Minimum Salary</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {filters.minSalary >= 100000
                    ? `₹${(filters.minSalary / 100000).toFixed(filters.minSalary % 100000 === 0 ? 0 : 1)} Lakhs/yr`
                    : `₹${filters.minSalary.toLocaleString('en-IN')}/yr`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="5000000"
                step="100000"
                value={filters.minSalary}
                onChange={(e) => {
                  setFilters({ ...filters, minSalary: Number(e.target.value) });
                  setPage(1);
                }}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Jobs Grid Results */}
        <div className="md:col-span-9 space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No matching jobs found
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try loosening your filters or resetting your search terms to see more available job openings.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onViewDetails={(j) => onViewJobDetails(j.id)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-8">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition ${
                        page === p
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

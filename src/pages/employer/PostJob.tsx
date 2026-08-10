import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Job } from '../../types';
import { Briefcase, IndianRupee, MapPin, Sparkles, Save, ArrowLeft } from 'lucide-react';

interface PostJobProps {
  jobId?: string;
  onNavigate: (page: string) => void;
}

export const PostJob: React.FC<PostJobProps> = ({ jobId, onNavigate }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Software Development');
  const [location, setLocation] = useState('San Francisco, CA');
  const [jobType, setJobType] = useState<'Full-time' | 'Part-time' | 'Remote' | 'Contract' | 'Internship'>('Full-time');
  const [experienceLevel, setExperienceLevel] = useState<'Entry Level' | 'Mid Level' | 'Senior Level' | 'Lead / Executive'>('Senior Level');
  const [salaryMin, setSalaryMin] = useState(1200000);
  const [salaryMax, setSalaryMax] = useState(1600000);
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (jobId) {
      const fetchJobDetails = async () => {
        try {
          setLoading(true);
          const { job } = await api.getJobById(jobId);
          setTitle(job.title);
          setCategory(job.category);
          setLocation(job.location);
          setJobType(job.jobType);
          setExperienceLevel(job.experienceLevel);
          setSalaryMin(job.salaryMin);
          setSalaryMax(job.salaryMax);
          setDescription(job.description);
          setRequirements(job.requirements?.join('\n') || '');
          setResponsibilities(job.responsibilities?.join('\n') || '');
          setIsFeatured(job.isFeatured || false);
        } catch (err: any) {
          setError('Failed to fetch job details for editing.');
        } finally {
          setLoading(false);
        }
      };
      fetchJobDetails();
    }
  }, [jobId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      setError('Title and Description are required.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const jobData = {
        title,
        category,
        location,
        jobType,
        experienceLevel,
        salaryMin: Number(salaryMin),
        salaryMax: Number(salaryMax),
        description,
        requirements: requirements.split('\n').filter((line) => line.trim().length > 0),
        responsibilities: responsibilities.split('\n').filter((line) => line.trim().length > 0),
        isFeatured,
      };

      if (jobId) {
        await api.updateJob(jobId, jobData);
      } else {
        await api.createJob(jobData);
      }

      onNavigate('employer-dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to save job post.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading job details...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <button
        onClick={() => onNavigate('employer-dashboard')}
        className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center gap-1"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Employer Dashboard
      </button>

      <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            {jobId ? 'Update Role' : 'Hiring Recruitment'}
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {jobId ? 'Edit Job Posting' : 'Post a New Job Opening'}
          </h1>
          <p className="text-xs text-slate-500">
            Fill in job requirements and compensation details to reach thousands of qualified candidates.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 text-xs text-red-600 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Job Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Lead React / Frontend Developer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              >
                <option value="Software Development">Software Development</option>
                <option value="Design & Creative">Design & Creative</option>
                <option value="Marketing & Sales">Marketing & Sales</option>
                <option value="Finance & Accounting">Finance & Accounting</option>
                <option value="Product Management">Product Management</option>
                <option value="Human Resources">Human Resources</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Location</label>
              <input
                type="text"
                required
                placeholder="San Francisco, CA / Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Job Type</label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Remote">Remote</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Experience Level</label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              >
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead / Executive">Lead / Executive</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Minimum Annual Salary (₹ INR)</label>
              <input
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Maximum Annual Salary (₹ INR)</label>
              <input
                type="number"
                value={salaryMax}
                onChange={(e) => setSalaryMax(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Job Overview / Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed summary of the position, engineering team culture, and company goals..."
              className="w-full p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            ></textarea>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Key Requirements (One point per line)
            </label>
            <textarea
              rows={4}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="5+ years React & TypeScript experience&#10;Experience with state management and REST APIs&#10;Strong communication skills"
              className="w-full p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono"
            ></textarea>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Key Responsibilities (One point per line)
            </label>
            <textarea
              rows={4}
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
              placeholder="Architect clean reusable UI components&#10;Collaborate with product design team&#10;Optimize frontend load performance"
              className="w-full p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono"
            ></textarea>
          </div>

          <label className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 text-amber-500 rounded accent-amber-500"
            />
            <div>
              <span className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Highlight as Featured Job Listing
              </span>
              <span className="text-[11px] text-amber-700 dark:text-amber-300 block">
                Featured jobs display at the top of homepage search results for maximum candidate exposure.
              </span>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {submitting ? 'Publishing Post...' : jobId ? 'Save Job Updates' : 'Publish Job Listing'}
          </button>
        </form>
      </div>
    </div>
  );
};

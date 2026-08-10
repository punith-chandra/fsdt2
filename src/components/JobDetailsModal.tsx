import React, { useState, useEffect } from 'react';
import { Job, Application, EmployerProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  X,
  MapPin,
  DollarSign,
  Briefcase,
  Building,
  CheckCircle2,
  FileText,
  Upload,
  Send,
  Trash2,
  Bookmark,
  BookmarkCheck,
  Globe,
  Award,
  Clock,
  Check,
} from 'lucide-react';

interface JobDetailsModalProps {
  jobId: string | null;
  onClose: () => void;
  onApplicationSubmitted?: () => void;
}

export const JobDetailsModal: React.FC<JobDetailsModalProps> = ({
  jobId,
  onClose,
  onApplicationSubmitted,
}) => {
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfile | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Application state
  const [myApplication, setMyApplication] = useState<Application | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [resumeUrl, setResumeUrl] = useState<string>('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [submittingApp, setSubmittingApp] = useState(false);
  const [withdrawingApp, setWithdrawingApp] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!jobId) return;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await api.getJobById(jobId);
        setJob(data.job);
        setEmployerProfile(data.employerProfile);

        // Check if user has applied or saved
        if (user && user.role === 'seeker') {
          setResumeUrl(user.seekerProfile?.resumeUrl || '');

          const myAppsRes = await api.getMyApplications();
          const existing = myAppsRes.applications.find((a) => a.jobId === jobId);
          if (existing) {
            setMyApplication(existing);
          } else {
            setMyApplication(null);
          }

          const savedRes = await api.getSavedJobs();
          const isBookmarked = savedRes.savedJobs.some((s) => s.jobId === jobId);
          setSaved(isBookmarked);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [jobId, user]);

  if (!jobId) return null;

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingResume(true);
      const res = await api.uploadFile(file, 'resume');
      setResumeUrl(res.url);
    } catch (err: any) {
      alert(err.message || 'Failed to upload resume');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in as a Job Seeker to apply.');
      return;
    }
    if (user.role !== 'seeker') {
      alert('Only Job Seekers can apply for job listings.');
      return;
    }

    try {
      setSubmittingApp(true);
      const res = await api.applyForJob({
        jobId: job!.id,
        coverNote,
        resumeUrl,
      });
      setMyApplication(res.application);
      if (onApplicationSubmitted) onApplicationSubmitted();
    } catch (err: any) {
      alert(err.message || 'Application submission failed');
    } finally {
      setSubmittingApp(false);
    }
  };

  const handleWithdraw = async () => {
    if (!myApplication) return;
    if (!confirm('Are you sure you want to withdraw your application?')) return;

    try {
      setWithdrawingApp(true);
      await api.withdrawApplication(myApplication.id);
      setMyApplication(null);
      if (onApplicationSubmitted) onApplicationSubmitted();
    } catch (err: any) {
      alert(err.message || 'Failed to withdraw application');
    } finally {
      setWithdrawingApp(false);
    }
  };

  const handleToggleBookmark = async () => {
    if (!user) {
      alert('Please log in to save jobs.');
      return;
    }
    try {
      const res = await api.toggleSaveJob(job!.id);
      setSaved(res.saved);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800 relative transition-colors">
        {/* Sticky Header with Close */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Job Details
          </span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs text-slate-500">Loading position details...</p>
          </div>
        ) : error || !job ? (
          <div className="py-16 text-center text-red-500 text-sm px-6">
            {error || 'Job not found'}
          </div>
        ) : (
          <div className="p-6 space-y-8">
            {/* Top Overview Banner */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
              <div className="flex items-start gap-4">
                <img
                  src={job.companyLogo || `https://api.dicebear.com/7.x/identicon/svg?seed=${job.companyName}`}
                  alt={job.companyName}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 bg-slate-50"
                />
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {job.title}
                  </h2>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mt-0.5">
                    {job.companyName}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      {job.jobType}
                    </span>
                    <span className="flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-slate-400" />
                      {job.experienceLevel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start">
                <button
                  onClick={handleToggleBookmark}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
                    saved
                      ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/40 dark:border-blue-800 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {saved ? <BookmarkCheck className="w-4 h-4 fill-current text-blue-600" /> : <Bookmark className="w-4 h-4" />}
                  {saved ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            {/* Salary & Overview Info Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Salary Range</span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {job.salaryMin >= 100000 ? `₹${(job.salaryMin / 100000).toFixed(job.salaryMin % 100000 === 0 ? 0 : 1)} Lakhs` : `₹${job.salaryMin.toLocaleString('en-IN')}`} - {job.salaryMax >= 100000 ? `₹${(job.salaryMax / 100000).toFixed(job.salaryMax % 100000 === 0 ? 0 : 1)} Lakhs` : `₹${job.salaryMax.toLocaleString('en-IN')}`} {job.salaryPeriod === 'per year' ? '/yr' : '/mo'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Category</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{job.category}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Applicants</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{job.applicantsCount} applied</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Posted Date</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {new Date(job.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Job Description */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Job Overview & Description
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                {job.description}
              </p>
            </div>

            {/* Responsibilities */}
            {job.responsibilities && job.responsibilities.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Key Responsibilities
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {job.responsibilities.map((resp, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Requirements */}
            {job.requirements && job.requirements.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Requirements & Qualifications
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {job.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Skills */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 text-xs font-medium border border-blue-100 dark:border-blue-800/40"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Company Info Box */}
            {employerProfile && (
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-blue-500" />
                  About {employerProfile.companyName}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {employerProfile.description || 'No company description provided.'}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  {employerProfile.industry && <span>Industry: {employerProfile.industry}</span>}
                  {employerProfile.location && <span>Location: {employerProfile.location}</span>}
                  {employerProfile.website && (
                    <a
                      href={employerProfile.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <Globe className="w-3.5 h-3.5" /> Website
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Application Section */}
            <div className="border-t border-slate-200 dark:border-slate-800 pt-6">
              {myApplication ? (
                /* Already Applied State */
                <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-5 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Application Submitted
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Status: <strong className="text-emerald-600 dark:text-emerald-400">{myApplication.status}</strong> • Applied on {new Date(myApplication.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={handleWithdraw}
                    disabled={withdrawingApp}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-100 dark:bg-red-950/40 hover:bg-red-200 dark:hover:bg-red-900/60 text-red-600 dark:text-red-300 text-xs font-semibold rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    {withdrawingApp ? 'Withdrawing...' : 'Withdraw Application'}
                  </button>
                </div>
              ) : user?.role === 'seeker' ? (
                /* Apply Form for Seeker */
                <form onSubmit={handleApply} className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-4">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Send className="w-4 h-4 text-blue-600" />
                    Apply for this Position
                  </h4>

                  {/* Resume selection or upload */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                      Resume (PDF / DOC)
                    </label>
                    <div className="flex items-center gap-3">
                      {resumeUrl ? (
                        <div className="flex-1 px-3 py-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between">
                          <span className="flex items-center gap-2 truncate">
                            <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                            <a href={resumeUrl} target="_blank" rel="noreferrer" className="hover:underline truncate">
                              {user.seekerProfile?.resumeOriginalName || 'Attached Resume'}
                            </a>
                          </span>
                          <span className="text-[10px] text-emerald-600 font-semibold uppercase">Attached</span>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600 dark:text-amber-400 italic">No resume attached to profile yet</span>
                      )}

                      <label className="cursor-pointer px-3 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 flex items-center gap-1.5 shrink-0 transition">
                        <Upload className="w-3.5 h-3.5 text-blue-500" />
                        {uploadingResume ? 'Uploading...' : resumeUrl ? 'Change Resume' : 'Upload Resume'}
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="hidden"
                          onChange={handleResumeUpload}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Optional Cover Note */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                      Cover Note / Why you are a great fit (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Briefly state your key experience or interest in TechCorp Global..."
                      className="w-full text-xs p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingApp}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    {submittingApp ? 'Submitting Application...' : 'Submit Application Now'}
                  </button>
                </form>
              ) : user ? (
                <div className="p-4 bg-slate-100 dark:bg-slate-800/60 rounded-xl text-center text-xs text-slate-500">
                  You are logged in as an <strong>{user.role}</strong>. Switch to a Job Seeker account to apply.
                </div>
              ) : (
                <div className="p-4 bg-slate-100 dark:bg-slate-800/60 rounded-xl text-center text-xs text-slate-600 dark:text-slate-300 space-y-2">
                  <p>Log in or register as a Job Seeker to submit your application for this position.</p>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg text-xs hover:bg-blue-700"
                  >
                    Close & Log In
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

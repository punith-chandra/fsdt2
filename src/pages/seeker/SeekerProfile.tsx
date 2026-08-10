import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { SeekerProfile as SeekerProfileType, Education, Experience, Project, Certification } from '../../types';
import {
  User,
  Upload,
  Plus,
  Trash2,
  FileText,
  Save,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Award,
  Link as LinkIcon,
  CheckCircle2,
} from 'lucide-react';

interface SeekerProfileProps {
  onNavigate: (page: string) => void;
}

export const SeekerProfile: React.FC<SeekerProfileProps> = ({ onNavigate }) => {
  const { user, updateUser } = useAuth();

  const profile = user?.seekerProfile || {
    headline: '',
    about: '',
    skills: [],
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    portfolioLinks: [],
    preferredLocation: '',
    expectedSalary: '',
  };

  const [name, setName] = useState(user?.name || '');
  const [headline, setHeadline] = useState(profile.headline || '');
  const [about, setAbout] = useState(profile.about || '');
  const [skills, setSkills] = useState<string[]>(profile.skills || []);
  const [newSkill, setNewSkill] = useState('');
  const [preferredLocation, setPreferredLocation] = useState(profile.preferredLocation || '');
  const [expectedSalary, setExpectedSalary] = useState(profile.expectedSalary || '');

  // Sub-lists
  const [education, setEducation] = useState<Education[]>(profile.education || []);
  const [experience, setExperience] = useState<Experience[]>(profile.experience || []);
  const [projects, setProjects] = useState<Project[]>(profile.projects || []);
  const [certifications, setCertifications] = useState<Certification[]>(profile.certifications || []);
  const [portfolioLinks, setPortfolioLinks] = useState(profile.portfolioLinks || []);

  const [resumeUrl, setResumeUrl] = useState(profile.resumeUrl || '');
  const [resumeOriginalName, setResumeOriginalName] = useState(profile.resumeOriginalName || '');

  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Skill Add/Remove
  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    if (!skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  // Education helpers
  const handleAddEducation = () => {
    const newEdu: Education = {
      id: `edu_${Date.now()}`,
      degree: 'B.S. Computer Science',
      institution: 'University Name',
      fieldOfStudy: 'Computer Science',
      startYear: '2018',
      endYear: '2022',
    };
    setEducation([...education, newEdu]);
  };

  const handleRemoveEducation = (id: string) => {
    setEducation(education.filter((e) => e.id !== id));
  };

  // Experience helpers
  const handleAddExperience = () => {
    const newExp: Experience = {
      id: `exp_${Date.now()}`,
      title: 'Software Developer',
      company: 'Tech Solutions Inc',
      location: 'Remote',
      startDate: '2022-01',
      endDate: '',
      current: true,
      description: 'Built scalable frontend and backend features.',
    };
    setExperience([...experience, newExp]);
  };

  const handleRemoveExperience = (id: string) => {
    setExperience(experience.filter((e) => e.id !== id));
  };

  // Resume upload
  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingResume(true);
      const res = await api.uploadFile(file, 'resume');
      setResumeUrl(res.url);
      setResumeOriginalName(res.originalName);
      updateUser(res.user);
    } catch (err: any) {
      alert(err.message || 'Failed to upload resume.');
    } finally {
      setUploadingResume(false);
    }
  };

  // Avatar upload
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingAvatar(true);
      const res = await api.uploadFile(file, 'avatar');
      updateUser(res.user);
    } catch (err: any) {
      alert(err.message || 'Failed to upload profile photo.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Save all profile changes
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setSuccessMessage(null);

      const updatedSeekerProfile: SeekerProfileType = {
        headline,
        about,
        skills,
        education,
        experience,
        projects,
        certifications,
        resumeUrl,
        resumeOriginalName,
        portfolioLinks,
        preferredLocation,
        expectedSalary,
      };

      const res = await api.updateProfile({
        name,
        seekerProfile: updatedSeekerProfile,
      });

      updateUser(res.user);
      setSuccessMessage('Profile updated successfully!');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <form onSubmit={handleSaveProfile} className="space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Profile Management
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Edit Seeker Profile
            </h1>
            <p className="text-xs text-slate-500">
              Build a compelling professional profile to get noticed by top hiring employers.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Profile...' : 'Save Profile Changes'}
          </button>
        </div>

        {successMessage && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            {successMessage}
          </div>
        )}

        {/* Basic Info & Photo */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" /> Basic Overview
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-700">
            <div className="relative group">
              <img
                src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                alt={user.name}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-slate-200 dark:border-slate-700"
              />
              <label className="absolute inset-0 bg-slate-900/60 rounded-2xl flex items-center justify-center text-white text-xs opacity-0 group-hover:opacity-100 cursor-pointer transition">
                {uploadingAvatar ? 'Uploading...' : 'Change Photo'}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </label>
            </div>

            <div className="flex-1 w-full space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Professional Headline
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Full Stack Engineer (React, Node.js)"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  About Bio / Summary
                </label>
                <textarea
                  rows={3}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Summarize your years of experience, core technical achievements, and passion areas..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
                ></textarea>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Preferred Job Location
              </label>
              <input
                type="text"
                placeholder="San Francisco, CA / Remote"
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Expected Annual Salary
              </label>
              <input
                type="text"
                placeholder="₹12,00,000 - ₹16,00,000 / year"
                value={expectedSalary}
                onChange={(e) => setExpectedSalary(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Resume PDF Section */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" /> Resume / CV Document
          </h2>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-700">
            {resumeUrl ? (
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-blue-500" />
                <div>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-blue-600 hover:underline block"
                  >
                    {resumeOriginalName || 'Uploaded Resume.pdf'}
                  </a>
                  <span className="text-[11px] text-emerald-600 font-semibold">Ready to attach to job applications</span>
                </div>
              </div>
            ) : (
              <span className="text-xs text-slate-500 italic">No resume uploaded yet (PDF, DOC, DOCX allowed).</span>
            )}

            <label className="cursor-pointer px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 shrink-0">
              <Upload className="w-4 h-4" />
              {uploadingResume ? 'Uploading...' : resumeUrl ? 'Replace Resume' : 'Upload Resume'}
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} />
            </label>
          </div>
        </div>

        {/* Skills Tag Section */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Technical Skills & Competencies
          </h2>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. React, TypeScript, Docker, PostgreSQL"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-4 py-2 bg-slate-800 dark:bg-slate-700 text-white text-xs font-bold rounded-xl hover:bg-slate-700 transition"
            >
              Add Skill
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {skills.map((skill, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold flex items-center gap-1.5"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="hover:text-red-500 font-bold"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Experience Section */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" /> Work Experience
            </h2>
            <button
              type="button"
              onClick={handleAddExperience}
              className="px-3 py-1.5 bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300 text-xs font-bold rounded-xl hover:bg-blue-100 transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Experience
            </button>
          </div>

          <div className="space-y-4">
            {experience.map((exp, idx) => (
              <div
                key={exp.id}
                className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs font-extrabold text-blue-600 uppercase">Experience #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveExperience(exp.id)}
                    className="text-slate-400 hover:text-red-500 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Job Title"
                    value={exp.title}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx].title = e.target.value;
                      setExperience(copy);
                    }}
                    className="px-3 py-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={exp.company}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx].company = e.target.value;
                      setExperience(copy);
                    }}
                    className="px-3 py-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Key accomplishments and responsibilities..."
                  value={exp.description}
                  onChange={(e) => {
                    const copy = [...experience];
                    copy[idx].description = e.target.value;
                    setExperience(copy);
                  }}
                  className="w-full p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                ></textarea>
              </div>
            ))}
          </div>
        </div>

        {/* Education Section */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-blue-600" /> Education Background
            </h2>
            <button
              type="button"
              onClick={handleAddEducation}
              className="px-3 py-1.5 bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300 text-xs font-bold rounded-xl hover:bg-blue-100 transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Education
            </button>
          </div>

          <div className="space-y-4">
            {education.map((edu, idx) => (
              <div
                key={edu.id}
                className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs font-extrabold text-blue-600 uppercase">Education #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveEducation(edu.id)}
                    className="text-slate-400 hover:text-red-500 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Degree / Qualification"
                    value={edu.degree}
                    onChange={(e) => {
                      const copy = [...education];
                      copy[idx].degree = e.target.value;
                      setEducation(copy);
                    }}
                    className="px-3 py-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Institution / University"
                    value={edu.institution}
                    onChange={(e) => {
                      const copy = [...education];
                      copy[idx].institution = e.target.value;
                      setEducation(copy);
                    }}
                    className="px-3 py-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Save Bar */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/20 transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

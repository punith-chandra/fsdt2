import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Building2, Upload, Globe, MapPin, Save, CheckCircle2 } from 'lucide-react';

interface CompanyProfileProps {
  onNavigate: (page: string) => void;
}

export const CompanyProfile: React.FC<CompanyProfileProps> = ({ onNavigate }) => {
  const { user, updateUser } = useAuth();
  const profile = user?.employerProfile || {
    companyName: user?.name || '',
    description: '',
    industry: 'Technology',
    website: '',
    location: '',
    companySize: '50-200 employees',
    foundedYear: '2020',
  };

  const [companyName, setCompanyName] = useState(profile.companyName || '');
  const [description, setDescription] = useState(profile.description || '');
  const [industry, setIndustry] = useState(profile.industry || 'Technology');
  const [website, setWebsite] = useState(profile.website || '');
  const [location, setLocation] = useState(profile.location || '');
  const [companySize, setCompanySize] = useState(profile.companySize || '50-200 employees');
  const [foundedYear, setFoundedYear] = useState(profile.foundedYear || '2020');

  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingLogo(true);
      const res = await api.uploadFile(file, 'companyLogo');
      updateUser(res.user);
    } catch (err: any) {
      alert(err.message || 'Logo upload failed');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setSuccess(false);

      const res = await api.updateCompanyProfile({
        companyName,
        description,
        industry,
        website,
        location,
        companySize,
        foundedYear,
      });

      updateUser({
        ...user!,
        employerProfile: res.employerProfile,
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update company profile');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Employer Branding
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Company Profile Settings
          </h1>
          <p className="text-xs text-slate-500">
            Present your company mission, logo, and work culture to attract top job applicants.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          Company profile updated successfully!
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
        {/* Logo Upload */}
        <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-700">
          <div className="relative group">
            <img
              src={profile.logo || user.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${user.name}`}
              alt={companyName}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-slate-200 dark:border-slate-700 bg-slate-50"
            />
            <label className="absolute inset-0 bg-slate-900/60 rounded-2xl flex items-center justify-center text-white text-[11px] font-semibold opacity-0 group-hover:opacity-100 cursor-pointer transition">
              {uploadingLogo ? 'Uploading...' : 'Change Logo'}
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
            </label>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Company Logo</h3>
            <p className="text-xs text-slate-500">Square PNG, JPG or WEBP image. Max 10MB.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Company Name</label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Industry</label>
            <input
              type="text"
              placeholder="e.g. Software & Technology, Design Agency"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Company Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your company product, mission, engineering stack, and benefits..."
            className="w-full p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
          ></textarea>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Official Website URL</label>
            <input
              type="url"
              placeholder="https://techcorpglobal.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Headquarters Location</label>
            <input
              type="text"
              placeholder="San Francisco, CA / Remote"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition"
        >
          {saving ? 'Saving Company Profile...' : 'Save Company Details'}
        </button>
      </form>
    </div>
  );
};

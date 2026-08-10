import React from 'react';
import { User } from '../types';
import { CheckCircle2, Circle, Sparkles, ArrowRight } from 'lucide-react';

interface ProfileCompletionCardProps {
  user: User;
  onNavigateProfile: () => void;
}

export const ProfileCompletionCard: React.FC<ProfileCompletionCardProps> = ({
  user,
  onNavigateProfile,
}) => {
  const profile = user.seekerProfile;

  const items = [
    { label: 'Profile Photo', done: !!user.avatar && !user.avatar.includes('dicebear') },
    { label: 'Professional Headline', done: !!profile?.headline && profile.headline !== 'Job Seeker' },
    { label: 'About Bio', done: !!profile?.about && profile.about.length > 20 },
    { label: 'Skills Added (3+)', done: !!profile?.skills && profile.skills.length >= 3 },
    { label: 'Resume Uploaded', done: !!profile?.resumeUrl },
    { label: 'Experience Added', done: !!profile?.experience && profile.experience.length > 0 },
    { label: 'Education Added', done: !!profile?.education && profile.education.length > 0 },
  ];

  const completedCount = items.filter((i) => i.done).length;
  const percentage = Math.round((completedCount / items.length) * 100);

  return (
    <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-300" />
          <h3 className="font-bold text-sm tracking-wide">Profile Strength</h3>
        </div>
        <span className="text-xl font-extrabold text-amber-300">{percentage}%</span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2.5 bg-blue-900/60 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-amber-400 transition-all duration-500 rounded-full"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      {/* Completion checklist preview */}
      <div className="space-y-1.5 text-xs text-blue-100 mb-5">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between py-0.5">
            <span className="flex items-center gap-2">
              {item.done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-blue-300/50 shrink-0" />
              )}
              <span className={item.done ? 'line-through opacity-80' : 'font-medium'}>{item.label}</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider text-blue-200">
              {item.done ? 'Done' : '+15%'}
            </span>
          </div>
        ))}
      </div>

      <button
        onClick={onNavigateProfile}
        className="w-full py-2.5 bg-white text-blue-900 font-bold text-xs rounded-xl shadow hover:bg-amber-300 hover:text-blue-950 transition flex items-center justify-center gap-2"
      >
        Complete Profile Now
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

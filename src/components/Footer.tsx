import React from 'react';
import { Briefcase, Heart, Globe, Mail, Shield, Phone, ArrowUpRight } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Job<span className="text-blue-500">Portal</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Connecting top talent with world-class employers. Search thousands of active tech, design, marketing, and finance jobs.
            </p>
            <div className="flex items-center gap-3 text-slate-400 text-xs pt-1">
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-blue-400" /> Global Jobs
              </span>
              <span className="inline-flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-emerald-400" /> Verified Companies
              </span>
            </div>
          </div>

          {/* For Job Seekers */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">For Job Seekers</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('jobs')} className="hover:text-blue-400 transition">
                  Browse All Jobs
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('companies')} className="hover:text-blue-400 transition">
                  Top Hiring Companies
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('seeker-dashboard')} className="hover:text-blue-400 transition">
                  Application Tracker
                </button>
              </li>
            </ul>
          </div>

          {/* For Employers */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">For Employers</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('post-job')} className="hover:text-blue-400 transition">
                  Post a Job Listing
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('register')} className="hover:text-blue-400 transition">
                  Create Employer Account
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Support & Legal</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-blue-400" />
                <span>support@jobportal.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-blue-400" />
                <span>+91 9999444412</span>
              </li>
              <li className="pt-2">
                <span className="text-slate-500 text-[11px] block">Privacy Policy • Terms of Service • Cookie Preferences</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} JobPortal Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with React, Node.js & Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
};

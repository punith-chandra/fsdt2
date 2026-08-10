import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Building2, MapPin, Search, ExternalLink, Briefcase } from 'lucide-react';

interface CompanySearchPageProps {
  onSelectCompany: (companyName: string) => void;
}

export const CompanySearchPage: React.FC<CompanySearchPageProps> = ({ onSelectCompany }) => {
  const [companies, setCompanies] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        const res = await api.getTopCompanies();
        setCompanies(res.companies);
      } catch (err) {
        console.error('Failed to load companies:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const filtered = companies.filter((c) =>
    c.companyName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Discover Top Hiring Companies
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Explore leading tech startups, enterprises, and design studios actively posting open positions.
        </p>

        {/* Search input */}
        <div className="flex items-center px-4 py-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm max-w-md mx-auto">
          <Search className="w-5 h-5 text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search by company name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs">Loading hiring companies...</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-xs">No companies matching "{search}".</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((comp, idx) => (
            <div
              key={idx}
              onClick={() => onSelectCompany(comp.companyName)}
              className="group bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <img
                    src={comp.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${comp.companyName}`}
                    alt={comp.companyName}
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-100 dark:border-slate-700 bg-slate-50"
                  />
                  <span className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 text-xs font-bold">
                    {comp.jobCount} {comp.jobCount === 1 ? 'Open Position' : 'Open Positions'}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {comp.companyName}
                  </h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {comp.location || 'Global Headquarters'}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
                <span>View Jobs</span>
                <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

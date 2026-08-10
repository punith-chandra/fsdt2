import React from 'react';
import { Building2, MapPin, Briefcase, ChevronRight } from 'lucide-react';

interface CompanyItem {
  companyName: string;
  logo?: string;
  location: string;
  jobCount: number;
}

interface TopCompaniesProps {
  companies: CompanyItem[];
  onSelectCompany: (companyName: string) => void;
}

export const TopCompanies: React.FC<TopCompaniesProps> = ({ companies, onSelectCompany }) => {
  if (!companies || companies.length === 0) return null;

  return (
    <section className="py-12 bg-white dark:bg-slate-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Industry Leaders
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Top Hiring Companies
            </h2>
          </div>
          <button
            onClick={() => onSelectCompany('')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            Explore All Companies
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {companies.slice(0, 4).map((comp, idx) => (
            <div
              key={idx}
              onClick={() => onSelectCompany(comp.companyName)}
              className="group bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <img
                    src={comp.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${comp.companyName}`}
                    alt={comp.companyName}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-100 dark:border-slate-700 bg-slate-50"
                  />
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 text-xs font-bold">
                    {comp.jobCount} {comp.jobCount === 1 ? 'Job' : 'Jobs'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {comp.companyName}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {comp.location || 'Global Headquarters'}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
                <span>View Open Roles</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import { Search, MapPin, Briefcase, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onSearch: (filters: { search: string; location: string; category: string }) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSearch }) => {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('All');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ search, location, category });
  };

  const popularTags = ['React Developer', 'Remote', 'Product Design', 'Full Stack', 'Node.js', 'Marketing'];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/80 via-white to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 pt-12 pb-16 transition-colors">
      {/* Decorative background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-blue-400/10 dark:bg-blue-600/10 blur-3xl rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold shadow-sm border border-blue-200/50 dark:border-blue-800/50">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Discover Your Next Career Step
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Find the Job That Matches Your <span className="text-blue-600 dark:text-blue-400">Passions & Potential</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-normal max-w-2xl mx-auto leading-relaxed">
            Search verified career opportunities across top global companies, startups, and remote teams.
          </p>
        </div>

        {/* Multi-field Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 bg-white dark:bg-slate-800/90 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-2 sm:p-3 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-2"
        >
          {/* Keyword Field */}
          <div className="md:col-span-4 flex items-center px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800 focus-within:ring-2 focus-within:ring-blue-500">
            <Search className="w-5 h-5 text-slate-400 shrink-0 mr-2.5" />
            <input
              type="text"
              placeholder="Job title, skills, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            />
          </div>

          {/* Location Field */}
          <div className="md:col-span-3 flex items-center px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800 focus-within:ring-2 focus-within:ring-blue-500">
            <MapPin className="w-5 h-5 text-slate-400 shrink-0 mr-2.5" />
            <input
              type="text"
              placeholder="City, State or Remote"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            />
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-3 flex items-center px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800">
            <Briefcase className="w-5 h-5 text-slate-400 shrink-0 mr-2.5" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none cursor-pointer"
            >
              <option value="All" className="dark:bg-slate-800">All Categories</option>
              <option value="Software Development" className="dark:bg-slate-800">Software Development</option>
              <option value="Design & Creative" className="dark:bg-slate-800">Design & Creative</option>
              <option value="Marketing & Sales" className="dark:bg-slate-800">Marketing & Sales</option>
              <option value="Finance & Accounting" className="dark:bg-slate-800">Finance & Accounting</option>
              <option value="Product Management" className="dark:bg-slate-800">Product Management</option>
              <option value="Human Resources" className="dark:bg-slate-800">Human Resources</option>
            </select>
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full h-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              Search
            </button>
          </div>
        </form>

        {/* Popular Tags */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Popular Searches:</span>
          {popularTags.map((tag) => (
            <button
              key={tag}
              onClick={() => {
                setSearch(tag);
                onSearch({ search: tag, location, category });
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-blue-600 transition"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import {
  Code,
  Palette,
  Megaphone,
  DollarSign,
  Briefcase,
  Users,
  Layers,
  Sparkles,
} from 'lucide-react';

interface CategoriesProps {
  categories: { name: string; count: number }[];
  onSelectCategory: (cat: string) => void;
}

const categoryIcons: Record<string, React.ReactNode> = {
  'Software Development': <Code className="w-6 h-6 text-blue-500" />,
  'Design & Creative': <Palette className="w-6 h-6 text-purple-500" />,
  'Marketing & Sales': <Megaphone className="w-6 h-6 text-amber-500" />,
  'Finance & Accounting': <DollarSign className="w-6 h-6 text-emerald-500" />,
  'Product Management': <Layers className="w-6 h-6 text-indigo-500" />,
  'Human Resources': <Users className="w-6 h-6 text-rose-500" />,
};

export const Categories: React.FC<CategoriesProps> = ({ categories, onSelectCategory }) => {
  const defaultCategories = [
    { name: 'Software Development', count: 12 },
    { name: 'Design & Creative', count: 8 },
    { name: 'Marketing & Sales', count: 6 },
    { name: 'Finance & Accounting', count: 5 },
    { name: 'Product Management', count: 9 },
    { name: 'Human Resources', count: 4 },
  ];

  const displayList = categories.length > 0 ? categories : defaultCategories;

  return (
    <section className="py-12 bg-slate-50 dark:bg-slate-900/50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Explore Sectors
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Popular Job Categories
            </h2>
          </div>
          <button
            onClick={() => onSelectCategory('All')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            View All Categories →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {displayList.map((cat, idx) => (
            <div
              key={idx}
              onClick={() => onSelectCategory(cat.name)}
              className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer text-center group flex flex-col items-center justify-center space-y-3"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                {categoryIcons[cat.name] || <Briefcase className="w-6 h-6 text-blue-500" />}
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                  {cat.name}
                </h3>
                <span className="text-[11px] text-slate-400 mt-0.5 block">
                  {cat.count} open positions
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

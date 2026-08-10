import React, { useState, useEffect } from 'react';
import { HeroSection } from '../components/HeroSection';
import { Categories } from '../components/Categories';
import { FeaturedJobs } from '../components/FeaturedJobs';
import { LatestJobs } from '../components/LatestJobs';
import { TopCompanies } from '../components/TopCompanies';
import { Job, JobFilters } from '../types';
import { api } from '../services/api';

interface HomeProps {
  onNavigate: (page: string, params?: any) => void;
  onViewJobDetails: (jobId: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate, onViewJobDetails }) => {
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [latestJobs, setLatestJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [featRes, lateRes, catRes, compRes] = await Promise.all([
          api.getFeaturedJobs(),
          api.getJobs({ limit: 6 }),
          api.getCategories(),
          api.getTopCompanies(),
        ]);

        setFeaturedJobs(featRes.jobs);
        setLatestJobs(lateRes.jobs);
        setCategories(catRes.categories);
        setCompanies(compRes.companies);
      } catch (err) {
        console.error('Error fetching home page data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleHeroSearch = (filters: { search: string; location: string; category: string }) => {
    onNavigate('jobs', filters);
  };

  const handleSelectCategory = (categoryName: string) => {
    onNavigate('jobs', { category: categoryName });
  };

  const handleSelectCompany = (companyName: string) => {
    if (companyName) {
      onNavigate('jobs', { companyName });
    } else {
      onNavigate('companies');
    }
  };

  return (
    <div className="space-y-4">
      <HeroSection onSearch={handleHeroSearch} />

      <Categories categories={categories} onSelectCategory={handleSelectCategory} />

      <FeaturedJobs
        jobs={featuredJobs}
        onViewDetails={(job) => onViewJobDetails(job.id)}
        onSeeAll={() => onNavigate('jobs', { featured: true })}
      />

      <LatestJobs
        jobs={latestJobs}
        onViewDetails={(job) => onViewJobDetails(job.id)}
        onSeeAll={() => onNavigate('jobs')}
      />

      <TopCompanies companies={companies} onSelectCompany={handleSelectCompany} />
    </div>
  );
};

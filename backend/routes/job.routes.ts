import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth.js';
import { Job, JobType, JobStatus } from '../../src/types/index.js';

const router = Router();

// Search & Filter Jobs (Public)
router.get('/', (req, res) => {
  const {
    search,
    location,
    category,
    jobType,
    experienceLevel,
    minSalary,
    maxSalary,
    companyName,
    featured,
    limit,
    page = '1',
  } = req.query;

  let jobs = db.jobs.filter((j) => j.status === 'approved');

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.companyName.toLowerCase().includes(q) ||
        j.skills.some((s) => s.toLowerCase().includes(q))
    );
  }

  if (location && typeof location === 'string') {
    const loc = location.toLowerCase();
    jobs = jobs.filter((j) => j.location.toLowerCase().includes(loc));
  }

  if (category && typeof category === 'string' && category !== 'All') {
    jobs = jobs.filter((j) => j.category.toLowerCase() === category.toLowerCase());
  }

  if (jobType && typeof jobType === 'string' && jobType !== 'All') {
    jobs = jobs.filter((j) => j.jobType === jobType);
  }

  if (experienceLevel && typeof experienceLevel === 'string' && experienceLevel !== 'All') {
    jobs = jobs.filter((j) => j.experienceLevel === experienceLevel);
  }

  if (minSalary) {
    const min = Number(minSalary);
    if (!isNaN(min)) jobs = jobs.filter((j) => j.salaryMax >= min);
  }

  if (maxSalary) {
    const max = Number(maxSalary);
    if (!isNaN(max)) jobs = jobs.filter((j) => j.salaryMin <= max);
  }

  if (companyName && typeof companyName === 'string') {
    const c = companyName.toLowerCase();
    jobs = jobs.filter((j) => j.companyName.toLowerCase().includes(c));
  }

  if (featured === 'true') {
    jobs = jobs.filter((j) => j.isFeatured);
  }

  // Sorting: newest first
  jobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Pagination
  const pageSize = limit ? parseInt(limit as string, 10) : 10;
  const currentPage = parseInt(page as string, 10) || 1;
  const total = jobs.length;
  const totalPages = Math.ceil(total / pageSize);
  const paginatedJobs = jobs.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return res.json({
    jobs: paginatedJobs,
    total,
    page: currentPage,
    totalPages,
  });
});

// Get Featured Jobs
router.get('/featured', (req, res) => {
  const featured = db.jobs.filter((j) => j.status === 'approved' && j.isFeatured);
  return res.json({ jobs: featured });
});

// Get Categories with Job Counts
router.get('/categories', (req, res) => {
  const categoriesMap: Record<string, number> = {};
  db.jobs.filter((j) => j.status === 'approved').forEach((j) => {
    categoriesMap[j.category] = (categoriesMap[j.category] || 0) + 1;
  });

  const categories = Object.entries(categoriesMap).map(([name, count]) => ({
    name,
    count,
  }));

  return res.json({ categories });
});

// Get Top Companies
router.get('/companies', (req, res) => {
  const companiesMap: Record<string, { companyName: string; logo?: string; location: string; jobCount: number }> = {};

  db.jobs.filter((j) => j.status === 'approved').forEach((j) => {
    if (!companiesMap[j.companyName]) {
      companiesMap[j.companyName] = {
        companyName: j.companyName,
        logo: j.companyLogo,
        location: j.location,
        jobCount: 1,
      };
    } else {
      companiesMap[j.companyName].jobCount += 1;
    }
  });

  // Also pull companies from employer users
  db.users.filter((u) => u.role === 'employer' && u.employerProfile).forEach((u) => {
    const p = u.employerProfile!;
    if (p.companyName && !companiesMap[p.companyName]) {
      companiesMap[p.companyName] = {
        companyName: p.companyName,
        logo: p.logo,
        location: p.location || 'Remote',
        jobCount: 0,
      };
    }
  });

  return res.json({ companies: Object.values(companiesMap) });
});

// Get Single Job by ID
router.get('/:id', (req, res) => {
  const job = db.jobs.find((j) => j.id === req.params.id);
  if (!job) {
    return res.status(404).json({ error: 'Job listing not found' });
  }

  // Include Employer company details
  const employer = db.users.find((u) => u.id === job.employerId);

  return res.json({ job, employerProfile: employer?.employerProfile });
});

// Create Job (Employer only)
router.post('/', authenticateToken, requireRole('employer'), (req: AuthRequest, res) => {
  const {
    title,
    description,
    requirements,
    responsibilities,
    skills,
    location,
    category,
    jobType,
    experienceLevel,
    salaryMin,
    salaryMax,
    salaryPeriod,
  } = req.body;

  if (!title || !description || !location || !category || !jobType) {
    return res.status(400).json({ error: 'Title, description, location, category, and job type are required' });
  }

  const user = req.user!;
  const companyName = user.employerProfile?.companyName || user.name;
  const companyLogo = user.employerProfile?.logo || user.avatar;

  const newJob: Job = {
    id: `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title,
    companyName,
    companyLogo,
    employerId: user.id,
    description,
    requirements: Array.isArray(requirements) ? requirements : requirements ? [requirements] : [],
    responsibilities: Array.isArray(responsibilities) ? responsibilities : responsibilities ? [responsibilities] : [],
    skills: Array.isArray(skills) ? skills : [],
    location,
    category,
    jobType: jobType as JobType,
    experienceLevel: experienceLevel || 'Mid Level',
    salaryMin: Number(salaryMin) || 0,
    salaryMax: Number(salaryMax) || 0,
    salaryPeriod: salaryPeriod || 'per year',
    isFeatured: req.body.isFeatured || false,
    status: 'approved', // Auto approved for direct posting; Admin can reject/delete
    applicantsCount: 0,
    createdAt: new Date().toISOString(),
  };

  db.jobs.unshift(newJob);
  db.saveData();

  return res.status(201).json({ job: newJob });
});

// Edit Job (Employer owner or Admin)
router.put('/:id', authenticateToken, (req: AuthRequest, res) => {
  const jobIndex = db.jobs.findIndex((j) => j.id === req.params.id);
  if (jobIndex === -1) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const job = db.jobs[jobIndex];
  const user = req.user!;

  if (user.role !== 'admin' && job.employerId !== user.id) {
    return res.status(403).json({ error: 'You are not authorized to edit this job post' });
  }

  const updatedJob: Job = {
    ...job,
    ...req.body,
    id: job.id, // Immutable ID
    employerId: job.employerId,
  };

  db.jobs[jobIndex] = updatedJob;
  db.saveData();

  return res.json({ job: updatedJob });
});

// Delete Job (Employer owner or Admin)
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  const jobIndex = db.jobs.findIndex((j) => j.id === req.params.id);
  if (jobIndex === -1) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const job = db.jobs[jobIndex];
  const user = req.user!;

  if (user.role !== 'admin' && job.employerId !== user.id) {
    return res.status(403).json({ error: 'You are not authorized to delete this job post' });
  }

  db.jobs.splice(jobIndex, 1);

  // Clean up associated applications & saved jobs
  const updatedApps = db.applications.filter((a) => a.jobId !== req.params.id);
  db.applications.length = 0;
  db.applications.push(...updatedApps);

  const updatedSaved = db.savedJobs.filter((s) => s.jobId !== req.params.id);
  db.savedJobs.length = 0;
  db.savedJobs.push(...updatedSaved);

  db.saveData();

  return res.json({ message: 'Job posting deleted successfully' });
});

export default router;

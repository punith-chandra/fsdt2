export type UserRole = 'seeker' | 'employer' | 'admin';

export interface Education {
  id: string;
  degree: string;
  institution: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
}

export interface Experience {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  link?: string;
  technologies: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialUrl?: string;
}

export interface SeekerProfile {
  headline?: string;
  about?: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
  projects: Project[];
  certifications: Certification[];
  resumeUrl?: string;
  resumeOriginalName?: string;
  portfolioLinks: { label: string; url: string }[];
  preferredLocation?: string;
  expectedSalary?: string;
}

export interface EmployerProfile {
  companyName: string;
  logo?: string;
  description: string;
  industry: string;
  website: string;
  location: string;
  companySize?: string;
  foundedYear?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  isBlocked?: boolean;
  seekerProfile?: SeekerProfile;
  employerProfile?: EmployerProfile;
  createdAt: string;
}

export type JobType = 'Full-time' | 'Part-time' | 'Remote' | 'Contract' | 'Internship';
export type JobStatus = 'pending' | 'approved' | 'rejected';

export interface Job {
  id: string;
  title: string;
  companyName: string;
  companyLogo?: string;
  employerId: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  skills: string[];
  location: string;
  category: string;
  jobType: JobType;
  experienceLevel: 'Entry Level' | 'Mid Level' | 'Senior Level' | 'Lead / Executive';
  salaryMin: number;
  salaryMax: number;
  salaryPeriod?: 'per year' | 'per month';
  isFeatured?: boolean;
  status: JobStatus;
  applicantsCount: number;
  createdAt: string;
  deadline?: string;
}

export type ApplicationStatus = 'Applied' | 'Under Review' | 'Shortlisted' | 'Rejected' | 'Selected';

export interface Application {
  id: string;
  jobId: string;
  jobTitle?: string;
  companyName?: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerHeadline?: string;
  seekerSkills?: string[];
  resumeUrl?: string;
  coverNote?: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
}

export interface SavedJob {
  id: string;
  userId: string;
  jobId: string;
  savedAt: string;
  job?: Job;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'application' | 'job' | 'system';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface JobFilters {
  search: string;
  location: string;
  category: string;
  jobType: string;
  experienceLevel: string;
  minSalary: number;
  maxSalary: number;
  companyName?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalSeekers: number;
  totalEmployers: number;
  totalJobs: number;
  pendingJobs: number;
  totalApplications: number;
}

export interface EmployerStats {
  totalJobs: number;
  activeJobs: number;
  totalApplicants: number;
  shortlistedCount: number;
}

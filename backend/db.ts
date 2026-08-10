import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, Job, Application, SavedJob, Notification } from '../src/types/index.js';

interface DBData {
  users: User[];
  jobs: Job[];
  applications: Application[];
  savedJobs: SavedJob[];
  notifications: Notification[];
  passwords: Record<string, string>; // userId -> hashedPassword
  passwordResetTokens: Record<string, { token: string; expiresAt: number }>;
}

const DB_FILE = path.join(process.cwd(), 'data_store.json');

class DatabaseEngine {
  private data: DBData = {
    users: [],
    jobs: [],
    applications: [],
    savedJobs: [],
    notifications: [],
    passwords: {},
    passwordResetTokens: {},
  };

  constructor() {
    this.loadData();
    if (this.data.users.length === 0) {
      this.seedData();
    }
  }

  private loadData() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
      }
    } catch (err) {
      console.error('Failed to load database file, initializing fresh store:', err);
    }
  }

  public saveData() {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save data store:', err);
    }
  }

  private seedData() {
    const salt = bcrypt.genSaltSync(10);
    const defaultPasswordHash = bcrypt.hashSync('password123', salt);

    // 1. Seed Users
    const adminUser: User = {
      id: 'usr_admin_1',
      name: 'System Admin',
      email: 'admin@jobportal.com',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    };

    const employerUser1: User = {
      id: 'usr_emp_1',
      name: 'Sarah Connor',
      email: 'employer@jobportal.com',
      role: 'employer',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      employerProfile: {
        companyName: 'TechCorp Global',
        logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
        description: 'Building next-generation cloud infrastructure and digital employee experiences.',
        industry: 'Software & Technology',
        website: 'https://techcorpglobal.com',
        location: 'San Francisco, CA',
        companySize: '500-1000 employees',
        foundedYear: '2018',
      },
      createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
    };

    const employerUser2: User = {
      id: 'usr_emp_2',
      name: 'David Miller',
      email: 'hr@nexus.io',
      role: 'employer',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      employerProfile: {
        companyName: 'Nexus Design Labs',
        logo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&auto=format&fit=crop&q=80',
        description: 'World-class product design agency creating iconic web and mobile interfaces.',
        industry: 'Design & Creative',
        website: 'https://nexusdesignlabs.io',
        location: 'New York, NY',
        companySize: '50-200 employees',
        foundedYear: '2020',
      },
      createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    };

    const seekerUser: User = {
      id: 'usr_seeker_1',
      name: 'Alex Rivera',
      email: 'seeker@jobportal.com',
      role: 'seeker',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      seekerProfile: {
        headline: 'Senior Full Stack Engineer (React, Node.js, TypeScript)',
        about: 'Passionate software developer with 5+ years building scalable web apps and cloud APIs. Focused on clean code, modern UX, and robust architectures.',
        skills: ['React', 'TypeScript', 'Node.js', 'Express', 'Tailwind CSS', 'MongoDB', 'PostgreSQL', 'Docker'],
        education: [
          {
            id: 'edu_1',
            degree: 'Bachelor of Science in Computer Science',
            institution: 'University of California, Berkeley',
            fieldOfStudy: 'Computer Science',
            startYear: '2017',
            endYear: '2021',
          },
        ],
        experience: [
          {
            id: 'exp_1',
            title: 'Senior Frontend Developer',
            company: 'CloudVentures Inc',
            location: 'San Francisco, CA',
            startDate: '2022-01',
            endDate: '',
            current: true,
            description: 'Led a team of 4 frontend engineers building React dashboards with real-time state management.',
          },
          {
            id: 'exp_2',
            title: 'Full Stack Engineer',
            company: 'AppStudio Labs',
            location: 'Remote',
            startDate: '2021-06',
            endDate: '2021-12',
            current: false,
            description: 'Developed REST APIs in Express and designed responsive Tailwind components.',
          },
        ],
        projects: [
          {
            id: 'proj_1',
            title: 'AI Workflow Dashboard',
            description: 'A visual node editor for building automated agent workflows with React Flow.',
            link: 'https://github.com/alexrivera/ai-workflow',
            technologies: ['React', 'TypeScript', 'Node.js'],
          },
        ],
        certifications: [
          {
            id: 'cert_1',
            name: 'AWS Certified Solutions Architect',
            issuingOrganization: 'Amazon Web Services',
            issueDate: '2023-05',
          },
        ],
        portfolioLinks: [
          { label: 'GitHub', url: 'https://github.com/alexrivera' },
          { label: 'Portfolio', url: 'https://alexrivera.dev' },
        ],
        preferredLocation: 'San Francisco, CA / Remote',
        expectedSalary: '₹12,00,000 - ₹16,00,000 / year',
      },
      createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    };

    this.data.users = [adminUser, employerUser1, employerUser2, seekerUser];
    this.data.passwords = {
      usr_admin_1: defaultPasswordHash,
      usr_emp_1: defaultPasswordHash,
      usr_emp_2: defaultPasswordHash,
      usr_seeker_1: defaultPasswordHash,
    };

    // 2. Seed Jobs
    this.data.jobs = [
      {
        id: 'job_1',
        title: 'Senior Full Stack React & Node Engineer',
        companyName: 'TechCorp Global',
        companyLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
        employerId: 'usr_emp_1',
        description: 'We are seeking an experienced Full Stack Engineer to build high-performance cloud applications using React, Node.js, and TypeScript. You will collaborate closely with UI designers and product leaders.',
        requirements: [
          '5+ years of experience with modern React, TypeScript, and Node.js',
          'Strong understanding of RESTful APIs, JWT authentication, and database design',
          'Proficiency with Tailwind CSS and responsive layout systems',
          'Experience writing clean unit and integration tests',
        ],
        responsibilities: [
          'Design and deploy frontend interfaces and backend microservices',
          'Optimize application speed and database queries',
          'Participate in agile code reviews and architecture discussions',
        ],
        skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'Tailwind CSS'],
        location: 'San Francisco, CA (Hybrid)',
        category: 'Software Development',
        jobType: 'Full-time',
        experienceLevel: 'Senior Level',
        salaryMin: 1400000,
        salaryMax: 1850000,
        salaryPeriod: 'per year',
        isFeatured: true,
        status: 'approved',
        applicantsCount: 3,
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      },
      {
        id: 'job_2',
        title: 'Product Design Lead (UI/UX)',
        companyName: 'Nexus Design Labs',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&auto=format&fit=crop&q=80',
        employerId: 'usr_emp_2',
        description: 'Nexus Design Labs is looking for a UI/UX Lead to craft intuitive design systems, interactive prototypes, and web dashboards for high-growth tech startups.',
        requirements: [
          '4+ years designing web and mobile SaaS applications in Figma',
          'Strong portfolio showing user journey mapping and polished visual design',
          'Experience building design tokens and responsive UI component libraries',
        ],
        responsibilities: [
          'Lead end-to-end user research, wireframing, and visual design',
          'Collaborate directly with frontend engineers for pixel-perfect implementation',
        ],
        skills: ['Figma', 'UI/UX Design', 'Design Systems', 'User Research', 'Prototyping'],
        location: 'Remote',
        category: 'Design & Creative',
        jobType: 'Remote',
        experienceLevel: 'Senior Level',
        salaryMin: 1200000,
        salaryMax: 1500000,
        salaryPeriod: 'per year',
        isFeatured: true,
        status: 'approved',
        applicantsCount: 2,
        createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
      },
      {
        id: 'job_3',
        title: 'Backend Node.js API Architect',
        companyName: 'TechCorp Global',
        companyLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
        employerId: 'usr_emp_1',
        description: 'Join TechCorp Global as a Backend Architect focusing on high-throughput microservices, authentication security, and scalable MongoDB architecture.',
        requirements: [
          '6+ years backend software development in Node.js / Express or NestJS',
          'Deep knowledge of MongoDB, Redis, Docker, and Kubernetes',
        ],
        responsibilities: [
          'Architect enterprise RESTful APIs and event-driven data streaming',
          'Maintain high system uptime and security compliance',
        ],
        skills: ['Node.js', 'Express', 'MongoDB', 'Docker', 'JWT', 'System Design'],
        location: 'Austin, TX',
        category: 'Software Development',
        jobType: 'Full-time',
        experienceLevel: 'Lead / Executive',
        salaryMin: 1600000,
        salaryMax: 2200000,
        salaryPeriod: 'per year',
        isFeatured: false,
        status: 'approved',
        applicantsCount: 1,
        createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
      },
      {
        id: 'job_4',
        title: 'Digital Marketing & Growth Manager',
        companyName: 'Nexus Design Labs',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&auto=format&fit=crop&q=80',
        employerId: 'usr_emp_2',
        description: 'Manage paid search, content strategy, and SEO initiatives to accelerate company brand presence and qualified enterprise leads.',
        requirements: [
          '3+ years in B2B performance marketing and SEO growth analytics',
          'Proficiency with Google Analytics, SEMrush, and conversion funnels',
        ],
        responsibilities: [
          'Develop inbound digital campaigns and ROI tracking metrics',
          'Optimize lead landing pages and social media outreach',
        ],
        skills: ['SEO', 'Digital Marketing', 'Google Analytics', 'Content Strategy'],
        location: 'New York, NY',
        category: 'Marketing & Sales',
        jobType: 'Full-time',
        experienceLevel: 'Mid Level',
        salaryMin: 800000,
        salaryMax: 1200000,
        salaryPeriod: 'per year',
        isFeatured: false,
        status: 'approved',
        applicantsCount: 1,
        createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
      },
      {
        id: 'job_5',
        title: 'Junior Frontend Developer (React)',
        companyName: 'TechCorp Global',
        companyLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
        employerId: 'usr_emp_1',
        description: 'Great entry-level opportunity for a motivated frontend developer with React knowledge and strong HTML/CSS fundamentals.',
        requirements: [
          '1+ year experience or strong portfolio projects in React and JavaScript',
          'Familiarity with Git version control and REST API integration',
        ],
        responsibilities: [
          'Build responsive UI pages from Figma comps',
          'Fix UI bugs and enhance user flow accessibility',
        ],
        skills: ['React', 'JavaScript', 'HTML5', 'CSS3', 'Git'],
        location: 'San Francisco, CA',
        category: 'Software Development',
        jobType: 'Full-time',
        experienceLevel: 'Entry Level',
        salaryMin: 500000,
        salaryMax: 800000,
        salaryPeriod: 'per year',
        isFeatured: false,
        status: 'approved',
        applicantsCount: 0,
        createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      },
    ];

    // 3. Seed Applications
    this.data.applications = [
      {
        id: 'app_1',
        jobId: 'job_1',
        jobTitle: 'Senior Full Stack React & Node Engineer',
        companyName: 'TechCorp Global',
        seekerId: 'usr_seeker_1',
        seekerName: 'Alex Rivera',
        seekerEmail: 'seeker@jobportal.com',
        seekerHeadline: 'Senior Full Stack Engineer (React, Node.js, TypeScript)',
        seekerSkills: ['React', 'TypeScript', 'Node.js', 'Express', 'Tailwind CSS', 'MongoDB'],
        coverNote: 'I have 5 years building scalable React & Express platforms. My background matches your tech stack perfectly!',
        status: 'Shortlisted',
        appliedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      },
      {
        id: 'app_2',
        jobId: 'job_2',
        jobTitle: 'Product Design Lead (UI/UX)',
        companyName: 'Nexus Design Labs',
        seekerId: 'usr_seeker_1',
        seekerName: 'Alex Rivera',
        seekerEmail: 'seeker@jobportal.com',
        seekerHeadline: 'Senior Full Stack Engineer',
        seekerSkills: ['React', 'TypeScript', 'Tailwind CSS'],
        coverNote: 'Though my primary background is software development, I have extensive experience in UI component system design.',
        status: 'Applied',
        appliedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      },
    ];

    // 4. Seed SavedJobs
    this.data.savedJobs = [
      {
        id: 'saved_1',
        userId: 'usr_seeker_1',
        jobId: 'job_3',
        savedAt: new Date().toISOString(),
      },
    ];

    // 5. Seed Notifications
    this.data.notifications = [
      {
        id: 'notif_1',
        userId: 'usr_seeker_1',
        title: 'Application Shortlisted!',
        message: 'TechCorp Global shortlisted your application for Senior Full Stack React & Node Engineer.',
        type: 'application',
        isRead: false,
        createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
        link: '/seeker/dashboard',
      },
      {
        id: 'notif_2',
        userId: 'usr_emp_1',
        title: 'New Applicant Received',
        message: 'Alex Rivera applied for Senior Full Stack React & Node Engineer.',
        type: 'job',
        isRead: true,
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        link: '/employer/dashboard',
      },
    ];

    this.saveData();
  }

  // Getters & Setters
  get users(): User[] { return this.data.users; }
  get jobs(): Job[] { return this.data.jobs; }
  get applications(): Application[] { return this.data.applications; }
  get savedJobs(): SavedJob[] { return this.data.savedJobs; }
  get notifications(): Notification[] { return this.data.notifications; }
  get passwords(): Record<string, string> { return this.data.passwords; }
  get passwordResetTokens() { return this.data.passwordResetTokens; }
}

export const db = new DatabaseEngine();

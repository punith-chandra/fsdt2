import mongoose from 'mongoose';

// 1. User Mongoose Schema & Model
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, enum: ['seeker', 'employer', 'admin'], default: 'seeker' },
    avatar: { type: String, default: '' },
    phone: { type: String, default: '' },
    employerProfile: {
      companyName: String,
      logo: String,
      description: String,
      industry: String,
      website: String,
      location: String,
      companySize: String,
      foundedYear: String,
    },
    seekerProfile: {
      headline: String,
      about: String,
      resumeUrl: String,
      skills: [String],
      education: [
        {
          degree: String,
          institution: String,
          fieldOfStudy: String,
          startYear: String,
          endYear: String,
        },
      ],
      experience: [
        {
          title: String,
          company: String,
          location: String,
          startDate: String,
          endDate: String,
          current: Boolean,
          description: String,
        },
      ],
      projects: [
        {
          title: String,
          description: String,
          link: String,
          technologies: [String],
        },
      ],
      certifications: [
        {
          name: String,
          issuingOrganization: String,
          issueDate: String,
        },
      ],
      portfolioLinks: [
        {
          label: String,
          url: String,
        },
      ],
      preferredLocation: String,
      expectedSalary: String,
    },
  },
  { timestamps: true }
);

// 2. Job Mongoose Schema & Model
const JobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    companyName: { type: String, required: true },
    companyLogo: { type: String, default: '' },
    employerId: { type: String, required: true },
    description: { type: String, required: true },
    requirements: [String],
    responsibilities: [String],
    skills: [String],
    location: { type: String, required: true },
    category: { type: String, required: true },
    jobType: { type: String, required: true },
    experienceLevel: { type: String, required: true },
    salaryMin: Number,
    salaryMax: Number,
    salaryPeriod: String,
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' },
    applicantsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// 3. Application Mongoose Schema & Model
const ApplicationSchema = new mongoose.Schema(
  {
    jobId: { type: String, required: true },
    jobTitle: { type: String, required: true },
    companyName: { type: String, required: true },
    seekerId: { type: String, required: true },
    seekerName: { type: String, required: true },
    seekerEmail: { type: String, required: true },
    seekerHeadline: String,
    seekerSkills: [String],
    resumeUrl: String,
    coverNote: String,
    status: {
      type: String,
      enum: ['Applied', 'Reviewing', 'Shortlisted', 'Rejected', 'Hired'],
      default: 'Applied',
    },
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Export Mongoose Models
export const MongoUser = mongoose.models.User || mongoose.model('User', UserSchema);
export const MongoJob = mongoose.models.Job || mongoose.model('Job', JobSchema);
export const MongoApplication = mongoose.models.Application || mongoose.model('Application', ApplicationSchema);

/**
 * Connects to MongoDB if MONGODB_URI environment variable is provided.
 */
export async function connectMongoDB() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.log('ℹ️ MONGODB_URI is not set. Express server is running using the MongoDB-compatible JSON document store engine.');
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('🍃 Successfully connected to MongoDB database cluster via Mongoose!');
    return true;
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error);
    return false;
  }
}

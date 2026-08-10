import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth.js';
import { Notification } from '../../src/types/index.js';

const router = Router();

// Get Employer Dashboard Stats & Posted Jobs
router.get('/dashboard', authenticateToken, requireRole('employer'), (req: AuthRequest, res) => {
  const user = req.user!;
  const myJobs = db.jobs.filter((j) => j.employerId === user.id);
  const myJobIds = myJobs.map((j) => j.id);

  const myApplicants = db.applications.filter((a) => myJobIds.includes(a.jobId));

  const stats = {
    totalJobs: myJobs.length,
    activeJobs: myJobs.filter((j) => j.status === 'approved').length,
    totalApplicants: myApplicants.length,
    shortlistedCount: myApplicants.filter((a) => a.status === 'Shortlisted').length,
    selectedCount: myApplicants.filter((a) => a.status === 'Selected').length,
  };

  return res.json({
    stats,
    jobs: myJobs,
    recentApplicants: myApplicants.slice(0, 5),
    employerProfile: user.employerProfile,
  });
});

// Get Company Profile by Employer ID or Name
router.get('/company/:identifier', (req, res) => {
  const { identifier } = req.params;
  const user = db.users.find(
    (u) =>
      u.role === 'employer' &&
      (u.id === identifier || u.employerProfile?.companyName.toLowerCase() === identifier.toLowerCase())
  );

  if (!user || !user.employerProfile) {
    return res.status(404).json({ error: 'Company profile not found' });
  }

  const companyJobs = db.jobs.filter((j) => j.employerId === user.id && j.status === 'approved');

  return res.json({
    company: user.employerProfile,
    employerName: user.name,
    employerEmail: user.email,
    jobs: companyJobs,
  });
});

// Update Company Profile
router.put('/company', authenticateToken, requireRole('employer'), (req: AuthRequest, res) => {
  const userIndex = db.users.findIndex((u) => u.id === req.user!.id);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'Employer not found' });
  }

  const existingProfile = db.users[userIndex].employerProfile || {
    companyName: req.user!.name,
    description: '',
    industry: '',
    website: '',
    location: '',
  };

  db.users[userIndex].employerProfile = {
    ...existingProfile,
    ...req.body,
  };

  // Sync company name/logo across active job listings
  const newCompanyName = req.body.companyName || existingProfile.companyName;
  const newLogo = req.body.logo || existingProfile.logo;

  db.jobs.forEach((j) => {
    if (j.employerId === req.user!.id) {
      if (newCompanyName) j.companyName = newCompanyName;
      if (newLogo) j.companyLogo = newLogo;
    }
  });

  db.saveData();

  return res.json({
    message: 'Company profile updated successfully',
    employerProfile: db.users[userIndex].employerProfile,
  });
});

// Update Applicant Application Status
router.put('/applicant/:applicationId/status', authenticateToken, requireRole('employer'), (req: AuthRequest, res) => {
  const { applicationId } = req.params;
  const { status } = req.body;

  const validStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Rejected', 'Selected'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  const appIndex = db.applications.findIndex((a) => a.id === applicationId);
  if (appIndex === -1) {
    return res.status(404).json({ error: 'Application not found' });
  }

  const application = db.applications[appIndex];
  const job = db.jobs.find((j) => j.id === application.jobId);

  if (!job || job.employerId !== req.user!.id) {
    return res.status(403).json({ error: 'You are not authorized to manage applicants for this job' });
  }

  db.applications[appIndex].status = status;
  db.applications[appIndex].updatedAt = new Date().toISOString();

  // Create notification for Job Seeker
  const newNotification: Notification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId: application.seekerId,
    title: `Application Status Updated: ${status}`,
    message: `${job.companyName} updated your application for "${job.title}" to status: ${status}.`,
    type: 'application',
    isRead: false,
    createdAt: new Date().toISOString(),
    link: '/seeker/dashboard',
  };

  db.notifications.unshift(newNotification);
  db.saveData();

  return res.json({
    message: 'Applicant status updated successfully',
    application: db.applications[appIndex],
  });
});

export default router;

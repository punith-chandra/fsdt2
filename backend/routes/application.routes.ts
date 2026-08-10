import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth.js';
import { Application, Notification } from '../../src/types/index.js';

const router = Router();

// Apply for Job (Job Seeker only)
router.post('/apply', authenticateToken, requireRole('seeker'), (req: AuthRequest, res) => {
  const { jobId, coverNote, resumeUrl } = req.body;

  if (!jobId) {
    return res.status(400).json({ error: 'Job ID is required' });
  }

  const job = db.jobs.find((j) => j.id === jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job listing not found' });
  }

  if (job.status !== 'approved') {
    return res.status(400).json({ error: 'This job listing is not accepting applications' });
  }

  const user = req.user!;

  // Check if already applied
  const existing = db.applications.find((a) => a.jobId === jobId && a.seekerId === user.id);
  if (existing) {
    return res.status(400).json({ error: 'You have already applied for this job listing' });
  }

  const seekerResume = resumeUrl || user.seekerProfile?.resumeUrl;

  const newApp: Application = {
    id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    jobId: job.id,
    jobTitle: job.title,
    companyName: job.companyName,
    seekerId: user.id,
    seekerName: user.name,
    seekerEmail: user.email,
    seekerHeadline: user.seekerProfile?.headline || '',
    seekerSkills: user.seekerProfile?.skills || [],
    resumeUrl: seekerResume,
    coverNote: coverNote || '',
    status: 'Applied',
    appliedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.applications.unshift(newApp);

  // Increment job applicant count
  const jobIndex = db.jobs.findIndex((j) => j.id === jobId);
  if (jobIndex !== -1) {
    db.jobs[jobIndex].applicantsCount += 1;
  }

  // Create notification for Employer
  const notif: Notification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId: job.employerId,
    title: 'New Applicant',
    message: `${user.name} applied for "${job.title}".`,
    type: 'job',
    isRead: false,
    createdAt: new Date().toISOString(),
    link: '/employer/dashboard',
  };
  db.notifications.unshift(notif);

  db.saveData();

  return res.status(201).json({
    message: 'Application submitted successfully',
    application: newApp,
  });
});

// Withdraw Application (Job Seeker only)
router.delete('/:id/withdraw', authenticateToken, requireRole('seeker'), (req: AuthRequest, res) => {
  const appIndex = db.applications.findIndex((a) => a.id === req.params.id && a.seekerId === req.user!.id);
  if (appIndex === -1) {
    return res.status(404).json({ error: 'Application not found or unauthorized' });
  }

  const app = db.applications[appIndex];

  // Decrement job applicant count
  const jobIndex = db.jobs.findIndex((j) => j.id === app.jobId);
  if (jobIndex !== -1 && db.jobs[jobIndex].applicantsCount > 0) {
    db.jobs[jobIndex].applicantsCount -= 1;
  }

  db.applications.splice(appIndex, 1);
  db.saveData();

  return res.json({ message: 'Application withdrawn successfully' });
});

// Get My Applications (Job Seeker)
router.get('/my-applications', authenticateToken, requireRole('seeker'), (req: AuthRequest, res) => {
  const myApps = db.applications
    .filter((a) => a.seekerId === req.user!.id)
    .map((app) => {
      const job = db.jobs.find((j) => j.id === app.jobId);
      return {
        ...app,
        job,
      };
    });

  return res.json({ applications: myApps });
});

// Get Applicants for a specific job (Employer)
router.get('/job/:jobId', authenticateToken, requireRole('employer', 'admin'), (req: AuthRequest, res) => {
  const { jobId } = req.params;
  const job = db.jobs.find((j) => j.id === jobId);

  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  if (req.user!.role !== 'admin' && job.employerId !== req.user!.id) {
    return res.status(403).json({ error: 'Unauthorized to view applicants for this job' });
  }

  const applicants = db.applications
    .filter((a) => a.jobId === jobId)
    .map((app) => {
      const seeker = db.users.find((u) => u.id === app.seekerId);
      return {
        ...app,
        seekerProfile: seeker?.seekerProfile,
        seekerAvatar: seeker?.avatar,
      };
    });

  return res.json({ job, applicants });
});

export default router;

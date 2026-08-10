import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth.js';
import { AdminStats, Notification } from '../../src/types/index.js';

const router = Router();

// Require Admin role for all admin routes
router.use(authenticateToken, requireRole('admin'));

// Admin Stats
router.get('/stats', (req, res) => {
  const seekers = db.users.filter((u) => u.role === 'seeker');
  const employers = db.users.filter((u) => u.role === 'employer');
  const pendingJobs = db.jobs.filter((j) => j.status === 'pending');

  const stats: AdminStats = {
    totalUsers: db.users.length,
    totalSeekers: seekers.length,
    totalEmployers: employers.length,
    totalJobs: db.jobs.length,
    pendingJobs: pendingJobs.length,
    totalApplications: db.applications.length,
  };

  return res.json({ stats });
});

// Manage Users: List All Users
router.get('/users', (req, res) => {
  const { role, search } = req.query;
  let users = [...db.users];

  if (role && typeof role === 'string' && role !== 'All') {
    users = users.filter((u) => u.role === role);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    users = users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }

  return res.json({ users });
});

// Toggle Block User
router.put('/users/:id/toggle-block', (req, res) => {
  const userIndex = db.users.findIndex((u) => u.id === req.params.id);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (db.users[userIndex].role === 'admin') {
    return res.status(400).json({ error: 'Cannot block system administrator' });
  }

  db.users[userIndex].isBlocked = !db.users[userIndex].isBlocked;
  db.saveData();

  return res.json({
    message: `User ${db.users[userIndex].isBlocked ? 'blocked' : 'unblocked'} successfully`,
    user: db.users[userIndex],
  });
});

// Delete User
router.delete('/users/:id', (req, res) => {
  const userIndex = db.users.findIndex((u) => u.id === req.params.id);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (db.users[userIndex].role === 'admin') {
    return res.status(400).json({ error: 'Cannot delete system administrator' });
  }

  const userId = db.users[userIndex].id;
  db.users.splice(userIndex, 1);
  delete db.passwords[userId];

  // Clean up user's jobs or applications
  const updatedJobs = db.jobs.filter((j) => j.employerId !== userId);
  db.jobs.length = 0;
  db.jobs.push(...updatedJobs);

  const updatedApps = db.applications.filter((a) => a.seekerId !== userId);
  db.applications.length = 0;
  db.applications.push(...updatedApps);

  db.saveData();

  return res.json({ message: 'User deleted successfully' });
});

// Manage Jobs: List All Jobs for Admin Moderation
router.get('/jobs', (req, res) => {
  const { status } = req.query;
  let jobs = [...db.jobs];

  if (status && typeof status === 'string' && status !== 'All') {
    jobs = jobs.filter((j) => j.status === status);
  }

  return res.json({ jobs });
});

// Approve or Reject Job
router.put('/jobs/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const jobIndex = db.jobs.findIndex((j) => j.id === req.params.id);
  if (jobIndex === -1) {
    return res.status(404).json({ error: 'Job not found' });
  }

  db.jobs[jobIndex].status = status;

  // Notify Employer
  const notif: Notification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId: db.jobs[jobIndex].employerId,
    title: `Job Listing ${status.toUpperCase()}`,
    message: `Your job post "${db.jobs[jobIndex].title}" was ${status} by the platform administrator.`,
    type: 'job',
    isRead: false,
    createdAt: new Date().toISOString(),
    link: '/employer/dashboard',
  };
  db.notifications.unshift(notif);

  db.saveData();

  return res.json({ message: `Job ${status} successfully`, job: db.jobs[jobIndex] });
});

export default router;

import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { SavedJob } from '../../src/types/index.js';

const router = Router();

// Toggle Save/Bookmark Job
router.post('/toggle', authenticateToken, (req: AuthRequest, res) => {
  const { jobId } = req.body;
  if (!jobId) {
    return res.status(400).json({ error: 'Job ID is required' });
  }

  const userId = req.user!.id;
  const existingIndex = db.savedJobs.findIndex((s) => s.userId === userId && s.jobId === jobId);

  if (existingIndex !== -1) {
    // Unsave
    db.savedJobs.splice(existingIndex, 1);
    db.saveData();
    return res.json({ saved: false, message: 'Job removed from saved bookmarks' });
  } else {
    // Save
    const newSaved: SavedJob = {
      id: `saved_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      jobId,
      savedAt: new Date().toISOString(),
    };
    db.savedJobs.unshift(newSaved);
    db.saveData();
    return res.json({ saved: true, message: 'Job bookmarked successfully', savedJob: newSaved });
  }
});

// Get User's Saved Jobs
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const userSaved = db.savedJobs
    .filter((s) => s.userId === userId)
    .map((s) => {
      const job = db.jobs.find((j) => j.id === s.jobId);
      return {
        ...s,
        job,
      };
    })
    .filter((s) => s.job); // Filter out any deleted jobs

  return res.json({ savedJobs: userSaved });
});

export default router;

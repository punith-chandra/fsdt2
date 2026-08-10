import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get user notifications
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const notifications = (db.notifications || []).filter((n) => n.userId === userId);
  return res.json({ notifications });
});

// Mark notification as read
router.put('/:id/read', authenticateToken, (req: AuthRequest, res) => {
  const { id } = req.params;
  const notification = (db.notifications || []).find((n) => n.id === id && n.userId === req.user!.id);
  if (notification) {
    notification.isRead = true;
    db.saveData();
  }
  return res.json({ message: 'Marked as read' });
});

export default router;

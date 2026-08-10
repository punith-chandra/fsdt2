import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get My Notifications
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const userNotifs = db.notifications.filter((n) => n.userId === userId);
  const unreadCount = userNotifs.filter((n) => !n.isRead).length;

  return res.json({ notifications: userNotifs, unreadCount });
});

// Mark Single Notification as Read
router.put('/:id/read', authenticateToken, (req: AuthRequest, res) => {
  const notifIndex = db.notifications.findIndex((n) => n.id === req.params.id && n.userId === req.user!.id);
  if (notifIndex !== -1) {
    db.notifications[notifIndex].isRead = true;
    db.saveData();
  }
  return res.json({ message: 'Notification marked as read' });
});

// Mark All Notifications as Read
router.put('/read-all', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  db.notifications.forEach((n) => {
    if (n.userId === userId) {
      n.isRead = true;
    }
  });
  db.saveData();
  return res.json({ message: 'All notifications marked as read' });
});

// Delete Notification
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  const notifIndex = db.notifications.findIndex((n) => n.id === req.params.id && n.userId === req.user!.id);
  if (notifIndex !== -1) {
    db.notifications.splice(notifIndex, 1);
    db.saveData();
  }
  return res.json({ message: 'Notification deleted' });
});

export default router;

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import { JWT_SECRET } from '../config.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { User, SeekerProfile, EmployerProfile } from '../../src/types/index.js';

const router = Router();

// Register
router.post('/register', (req, res) => {
  const { name, email, password, role, companyName, industry, headline } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'Name, email, password, and role are required' });
  }

  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists' });
  }

  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(password, salt);

  const newUser: User = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name,
    email: email.toLowerCase(),
    role,
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
    createdAt: new Date().toISOString(),
  };

  if (role === 'seeker') {
    newUser.seekerProfile = {
      headline: headline || 'Job Seeker',
      about: '',
      skills: [],
      education: [],
      experience: [],
      projects: [],
      certifications: [],
      portfolioLinks: [],
    };
  } else if (role === 'employer') {
    newUser.employerProfile = {
      companyName: companyName || `${name}'s Company`,
      description: '',
      industry: industry || 'Technology',
      website: '',
      location: '',
    };
  }

  db.users.push(newUser);
  db.passwords[newUser.id] = hashedPassword;
  db.saveData();

  const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, {
    expiresIn: '7d',
  });

  return res.status(201).json({ token, user: newUser });
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: 'Your account has been blocked by an administrator' });
  }

  const hashedPassword = db.passwords[user.id];
  const isMatch = hashedPassword ? bcrypt.compareSync(password, hashedPassword) : false;

  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: '7d',
  });

  return res.json({ token, user });
});

// Get Current User
router.get('/me', authenticateToken, (req: AuthRequest, res) => {
  return res.json({ user: req.user });
});

// Forgot Password
router.post('/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    // Return success to avoid email enumeration
    return res.json({ message: 'If an account exists with that email, a password reset token has been generated.' });
  }

  const resetToken = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit PIN
  db.passwordResetTokens[user.id] = {
    token: resetToken,
    expiresAt: Date.now() + 15 * 60 * 1000, // 15 mins
  };
  db.saveData();

  return res.json({
    message: 'Password reset PIN generated.',
    demoPin: resetToken, // Provided for easy UI demo verification
  });
});

// Reset Password
router.post('/reset-password', (req, res) => {
  const { email, token, newPassword } = req.body;
  if (!email || !token || !newPassword) {
    return res.status(400).json({ error: 'Email, token, and new password are required' });
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(400).json({ error: 'Invalid email or token' });
  }

  const resetData = db.passwordResetTokens[user.id];
  if (!resetData || resetData.token !== token || resetData.expiresAt < Date.now()) {
    return res.status(400).json({ error: 'Invalid or expired reset PIN' });
  }

  const salt = bcrypt.genSaltSync(10);
  db.passwords[user.id] = bcrypt.hashSync(newPassword, salt);
  delete db.passwordResetTokens[user.id];
  db.saveData();

  return res.json({ message: 'Password reset successfully. You can now login.' });
});

// Update Profile (Seeker / Employer)
router.put('/profile', authenticateToken, (req: AuthRequest, res) => {
  const user = req.user!;
  const userIndex = db.users.findIndex((u) => u.id === user.id);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { name, avatar, seekerProfile, employerProfile } = req.body;

  if (name) db.users[userIndex].name = name;
  if (avatar) db.users[userIndex].avatar = avatar;

  if (user.role === 'seeker' && seekerProfile) {
    db.users[userIndex].seekerProfile = {
      ...db.users[userIndex].seekerProfile,
      ...seekerProfile,
    };
  } else if (user.role === 'employer' && employerProfile) {
    db.users[userIndex].employerProfile = {
      ...db.users[userIndex].employerProfile,
      ...employerProfile,
    };
  }

  db.saveData();
  return res.json({ user: db.users[userIndex] });
});

// Upload Resume (PDF) or Avatar
router.post('/upload', authenticateToken, upload.single('file'), (req: AuthRequest, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  const userIndex = db.users.findIndex((u) => u.id === req.user!.id);

  if (req.query.type === 'resume' && req.user!.role === 'seeker') {
    if (!db.users[userIndex].seekerProfile) {
      db.users[userIndex].seekerProfile = {
        skills: [],
        education: [],
        experience: [],
        projects: [],
        certifications: [],
        portfolioLinks: [],
      };
    }
    db.users[userIndex].seekerProfile!.resumeUrl = fileUrl;
    db.users[userIndex].seekerProfile!.resumeOriginalName = req.file.originalname;
  } else if (req.query.type === 'avatar') {
    db.users[userIndex].avatar = fileUrl;
  } else if (req.query.type === 'companyLogo' && req.user!.role === 'employer') {
    if (!db.users[userIndex].employerProfile) {
      db.users[userIndex].employerProfile = {
        companyName: db.users[userIndex].name,
        description: '',
        industry: '',
        website: '',
        location: '',
      };
    }
    db.users[userIndex].employerProfile!.logo = fileUrl;
  }

  db.saveData();

  return res.json({
    url: fileUrl,
    filename: req.file.filename,
    originalName: req.file.originalname,
    user: db.users[userIndex],
  });
});

export default router;

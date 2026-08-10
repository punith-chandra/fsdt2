import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import { PORT, UPLOAD_DIR } from './config.js';
import { connectMongoDB, isMongoDBConnected } from './mongodb.js';

import authRoutes from './routes/auth.routes.js';
import jobRoutes from './routes/job.routes.js';
import employerRoutes from './routes/employer.routes.js';
import applicationRoutes from './routes/application.routes.js';
import savedJobRoutes from './routes/savedJob.routes.js';
import adminRoutes from './routes/admin.routes.js';
import notificationRoutes from './routes/notification.routes.js';

async function startServer() {
  // Connect to MongoDB if MONGODB_URI is defined
  await connectMongoDB();

  const app = express();

  // Middlewares
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Static folder for uploaded files (resumes, avatars, logos)
  const absoluteUploadPath = path.isAbsolute(UPLOAD_DIR)
    ? UPLOAD_DIR
    : path.join(process.cwd(), UPLOAD_DIR);
  app.use('/uploads', express.static(absoluteUploadPath));

  // Health check API
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      mongoConnected: isMongoDBConnected(),
      database: isMongoDBConnected() ? 'MongoDB (Connected)' : 'Local File Store (Active)',
      timestamp: new Date().toISOString()
    });
  });

  // Mount REST API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/employer', employerRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/saved-jobs', savedJobRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/notifications', notificationRoutes);

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Job Portal express server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});

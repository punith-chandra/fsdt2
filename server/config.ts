import dotenv from 'dotenv';
dotenv.config();

export const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
export const JWT_SECRET = process.env.JWT_SECRET || 'job-portal-super-secret-jwt-key-2026';
export const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

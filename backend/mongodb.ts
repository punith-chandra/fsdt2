import mongoose from 'mongoose';

export async function connectMongoDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('ℹ️ No MONGODB_URI environment variable set. Running with file/local database mode.');
    return;
  }
  try {
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB successfully');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
  }
}

export function isMongoDBConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

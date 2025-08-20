// src/config/db.js
import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error('MONGODB_URI is missing');

  // Don't override dbName; let Mongoose parse it from the URI (works for SRV/local)
  await mongoose.connect(uri);

  const dbName = mongoose.connection?.db?.databaseName;
  console.log(`🗄️  MongoDB connected${dbName ? ` (db: ${dbName})` : ''}`);
};

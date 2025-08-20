import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from './config/db.js';
import app from './app.js';

const port = process.env.PORT || 3000;

try {
  // Ensure DB is up before anything else
  await connectDB();

  // Start background job only after DB is connected
  await import('./jobs/deactivation.job.js');

  app.listen(port, () => {
    console.log(`✅ API running at http://localhost:${port}`);
  });
} catch (err) {
  console.error('Fatal startup error:', err);
  process.exit(1);
}

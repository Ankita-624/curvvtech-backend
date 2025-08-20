import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { limiter } from './middleware/rateLimit.js';
import authRoutes from './routes/auth.routes.js';
import deviceRoutes from './routes/device.routes.js';

const app = express();

// Core middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Rate limiting (per-user if JWT present; IPv6-safe fallback)
app.use(limiter);

// Health
app.get('/', (_req, res) =>
  res.json({ ok: true, service: 'smart-device-backend' })
);

// Routes
app.use('/auth', authRoutes);
app.use('/devices', deviceRoutes);

// 404
app.use((req, res) =>
  res.status(404).json({ success: false, message: 'Not found', path: req.originalUrl })
);

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal Server Error' });
});

export default app;

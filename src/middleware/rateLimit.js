import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

export const limiter = rateLimit({
  windowMs: 60 * 1000,   // 1 minute
  max: 100,
  // Per-user when JWT exists; otherwise safe IPv6-aware IP key:
  keyGenerator: (req) => (req.user?.sub ? `u:${req.user.sub}` : ipKeyGenerator(req)),
  standardHeaders: true,
  legacyHeaders: false,
});

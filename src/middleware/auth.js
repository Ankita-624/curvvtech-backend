import jwt from 'jsonwebtoken';

export const requireAuth = () => {
  return (req, res, next) => {
    try {
      const hdr = req.headers.authorization || '';
      const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
      if (!token) return res.status(401).json({ success: false, message: 'Missing token' });

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = payload; // { sub, email, role, name }
      next();
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
  };
};

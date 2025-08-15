// middlewares/auth.js
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv'

dotenv.config();


const JWT_SECRET = process.env.JWT_SECRET;

export const verifyToken = (req, res, next) => {
  const authHeader = req.header('Authorization');

  if (!authHeader) {
    return res.status(401).send('Access Denied: No token provided');
  }

  // Accept either: "Bearer <token>" or "<token>"
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : authHeader;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("JWT verification failed:", err.message);
    return res.status(401).send('Access Denied: Invalid or expired token');
  }
};

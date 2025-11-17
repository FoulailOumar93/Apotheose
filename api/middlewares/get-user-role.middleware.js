/* eslint-disable no-unused-vars */
import jwt from 'jsonwebtoken';

export function getUserRole(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    // Guest → no token, just set nulls and continue
    req.userId = null;
    req.userRole = null;
    return next();
  }

  const token = authHeader.substring('Bearer '.length);
  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

    req.userRole = decodedToken.role || null;

    next();
  } catch (err) {
    // Invalid token → treat as guest
    req.userId = null;
    req.userRole = null;
    next();
  }
}

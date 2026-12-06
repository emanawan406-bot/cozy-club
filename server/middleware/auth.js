import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const COOKIE = 'cc_admin';
export const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.cookieSameSite,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
});

export const protect = asyncHandler(async (req, _res, next) => {
  // CSRF defence for cookie auth: state-changing requests must carry a custom header
  // (browsers will not send it cross-site without a CORS preflight, which our CORS policy rejects).
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('X-Requested-With') !== 'XMLHttpRequest') {
    throw new ApiError(403, 'Invalid request origin');
  }
  const token = req.cookies?.[COOKIE];
  if (!token) throw new ApiError(401, 'Authentication required');
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new ApiError(401, 'Session expired. Please sign in again.');
  }
  const user = await AdminUser.findById(payload.sub);
  if (!user) throw new ApiError(401, 'Account no longer exists');
  req.admin = user;
  next();
});

export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.admin?.role) ? next() : next(new ApiError(403, 'You do not have permission to do this'));

import rateLimit from 'express-rate-limit';

const make = (windowMs, max, message) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { success: false, message } });

export const globalLimiter = make(15 * 60 * 1000, 600, 'Too many requests. Please slow down.');
export const loginLimiter = make(15 * 60 * 1000, 10, 'Too many login attempts. Try again in 15 minutes.');
export const resetLimiter = make(60 * 60 * 1000, 5, 'Too many reset requests. Try again later.');
export const inquiryLimiter = make(60 * 60 * 1000, 20, 'Too many order requests. Please try again later.');

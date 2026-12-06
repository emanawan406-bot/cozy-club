import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import AdminUser from '../models/AdminUser.js';
import { env } from '../config/env.js';
import { COOKIE, cookieOptions } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);
const safe = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

export async function login(req, res) {
  const { email, password, remember } = req.body;
  const user = await AdminUser.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  const valid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH); // constant-ish time
  if (!user || !valid) throw new ApiError(401, 'Incorrect email or password');
  user.lastLoginAt = new Date();
  await user.save();
  const token = jwt.sign({ sub: user._id, role: user.role }, env.jwtSecret, { expiresIn: remember ? env.jwtExpiresIn : '12h' });
  res.cookie(COOKIE, token, { ...cookieOptions(), ...(remember ? {} : { maxAge: undefined }) });
  ok(res, safe(user));
}
export const logout = (_req, res) => {
  res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined });
  ok(res, { loggedOut: true });
};
export const me = (req, res) => ok(res, safe(req.admin));

export async function forgotPassword(req, res) {
  const user = await AdminUser.findOne({ email: req.body.email.toLowerCase() });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    const link = `${env.clientUrls[0]}/admin/reset-password?token=${token}`;
    // TODO: plug in an email provider (Resend, SendGrid, SMTP). Until then the link is printed to the server log only.
    console.log(`[password reset] ${user.email}: ${link}`);
  }
  // identical response whether or not the account exists (prevents account enumeration)
  ok(res, { message: 'If that email belongs to an admin account, a reset link has been sent.' });
}

export async function resetPassword(req, res) {
  const hash = crypto.createHash('sha256').update(req.body.token).digest('hex');
  const user = await AdminUser.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpires');
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired');
  user.passwordHash = await bcrypt.hash(req.body.password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  ok(res, { message: 'Password updated. You can sign in now.' });
}

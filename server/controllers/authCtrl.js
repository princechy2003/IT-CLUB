import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
} from '../utils/generateToken.js';
import { sendWelcomeEmail, sendResetPasswordEmail } from '../utils/sendEmail.js';
import { generateResetToken, validateResetToken } from '../utils/token.js';

const issueTokens = async (res, user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, user.refresh_version || 0);
  setRefreshCookie(res, refreshToken);
  return { accessToken };
};

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  college: user.college,
  avatar_url: user.avatar_url,
  opt_in_directory: user.opt_in_directory,
  created_at: user.created_at,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, college } = req.body;

  const existing = await User.findByEmail(email);
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const user = await User.create({ name, email, password, phone, college, role: 'participant' });
  const { accessToken } = await issueTokens(res, user);

  sendWelcomeEmail(user).catch((err) => console.warn('[mail] welcome failed:', err.message));

  res.status(201).json({ success: true, message: 'Account created', data: { user: publicUser(user), accessToken } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findByEmail(email, { withPassword: true });
  if (!user) throw ApiError.unauthorized('Invalid email or password');
  if (!user.is_active) throw ApiError.forbidden('This account has been deactivated');

  const matches = await User.verifyPassword(password, user.password_hash);
  if (!matches) throw ApiError.unauthorized('Invalid email or password');

  const { accessToken } = await issueTokens(res, user);
  res.json({ success: true, message: 'Signed in', data: { user: publicUser(user), accessToken } });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.kitc_refresh;
  if (!token) throw ApiError.unauthorized('Refresh token missing');

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    clearRefreshCookie(res);
    throw ApiError.unauthorized('Refresh token expired, please sign in again');
  }

  const user = await User.findById(payload.sub, { withPassword: true });
  if (!user || !user.is_active) {
    clearRefreshCookie(res);
    throw ApiError.unauthorized('Account unavailable');
  }
  if (Number(payload.tv || 0) !== Number(user.refresh_version || 0)) {
    clearRefreshCookie(res);
    throw ApiError.unauthorized('Session was revoked, please sign in again');
  }

  const accessToken = signAccessToken(user);
  // Rotate the refresh token on every use.
  setRefreshCookie(res, signRefreshToken(user, user.refresh_version || 0));

  res.json({ success: true, data: { user: publicUser(user), accessToken } });
});

export const logout = asyncHandler(async (_req, res) => {
  clearRefreshCookie(res);
  res.json({ success: true, message: 'Signed out' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: publicUser(req.user) } });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findByEmail(email);
  if (!user) throw ApiError.notFound('No account with this email address');

  const resetToken = generateResetToken(user.id);
  // The token carries the user id and is signed. The reset page sends it back
  // with the new password.
  const siteOrigin =
    process.env.VITE_APP_ORIGIN ||
    (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  const resetUrl = `${siteOrigin}/reset-password?token=${resetToken}`;
  sendResetPasswordEmail(user, resetUrl).catch((err) => console.warn('[mail] reset email failed:', err.message));
  res.json({ success: true, message: 'If an account with this email exists, a password reset link has been sent.' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  const valid = validateResetToken(token);
  if (!valid) throw ApiError.badRequest('Invalid or expired reset token');

  const userId = valid.sub; // user id embedded in the token payload
  const user = await User.findById(userId, { withPassword: true });
  if (!user) throw ApiError.notFound('User not found');

  await User.updatePassword(userId, newPassword);
  clearRefreshCookie(res);
  res.json({ success: true, message: 'Password reset successful. Please sign in.' });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updated = await User.update(req.user.id, req.body);
  res.json({ success: true, message: 'Profile updated', data: { user: publicUser(updated) } });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id, { withPassword: true });
  const matches = await User.verifyPassword(req.body.currentPassword, user.password_hash);
  if (!matches) throw ApiError.badRequest('Current password is incorrect');

  await User.updatePassword(user.id, req.body.newPassword);
  clearRefreshCookie(res);
  res.json({ success: true, message: 'Password changed. Please sign in again.' });
});

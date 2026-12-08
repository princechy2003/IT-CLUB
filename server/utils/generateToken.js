import jwt from 'jsonwebtoken';

export const signAccessToken = (user) =>
  jwt.sign({ sub: String(user.id), role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  });

export const signRefreshToken = (user, tokenVersion = 0) =>
  jwt.sign({ sub: String(user.id), tv: tokenVersion }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
  });

export const verifyAccessToken = (token) => jwt.verify(token, process.env.JWT_ACCESS_SECRET);

export const verifyRefreshToken = (token) => jwt.verify(token, process.env.JWT_REFRESH_SECRET);

/** Generate a short-lived signed reset token for password recovery. */
export const generateResetToken = (userId) =>
  jwt.sign({ sub: String(userId), type: 'reset-password' }, process.env.JWT_RESET_SECRET, {
    expiresIn: process.env.JWT_RESET_EXPIRES || '1h',
  });

/** Verify a reset token and return its payload, or null if invalid/expired. */
export const validateResetToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_RESET_SECRET);
    if (decoded.type !== 'reset-password') throw new Error('Wrong token type');
    return decoded;
  } catch {
    return null;
  }
};

const isProd = () => process.env.NODE_ENV === 'production';

/** Refresh token lives in an httpOnly cookie scoped to the auth routes. */
export const setRefreshCookie = (res, token) => {
  res.cookie('kitc_refresh', token, {
    httpOnly: true,
    secure: isProd(),
    sameSite: isProd() ? 'none' : 'lax',
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const clearRefreshCookie = (res) => {
  res.clearCookie('kitc_refresh', {
    httpOnly: true,
    secure: isProd(),
    sameSite: isProd() ? 'none' : 'lax',
    path: '/api/auth',
  });
};

export default signAccessToken;

import { verifyAccessToken } from '../utils/generateToken.js';
import { asyncHandler, ApiError } from '../utils/ApiError.js';
import User from '../models/User.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw ApiError.unauthorized('Access token missing');

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    throw ApiError.unauthorized(err.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid access token');
  }

  const user = await User.findById(payload.sub, { withPassword: true });
  if (!user || !user.is_active) throw ApiError.unauthorized('Account is not active');

  req.user = user;
  next();
});

/** Optional auth: attaches req.user when a valid token is present, never throws. */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return next();
  try {
    const payload = verifyAccessToken(header.slice(7));
    const user = await User.findById(payload.sub);
    if (user && user.is_active) req.user = user;
  } catch {
    /* ignore */
  }
  return next();
});

export default protect;

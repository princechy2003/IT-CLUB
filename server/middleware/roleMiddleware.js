import { ApiError } from '../utils/ApiError.js';

/** Usage: router.get('/', protect, authorize('admin', 'judge'), handler) */
export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!roles.includes(req.user.role)) {
    return next(ApiError.forbidden(`Only ${roles.join(' / ')} can perform this action`));
  }
  return next();
};

export const adminOnly = authorize('admin');
export const judgeOrAdmin = authorize('judge', 'admin');

export default authorize;

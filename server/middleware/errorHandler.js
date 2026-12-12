import multer from 'multer';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';

export const notFound = (req, _res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;

  // A request from an origin that is not in CLIENT_URL is a denied request,
  // not a server fault.
  if (!err.statusCode && String(err.message || '').includes('not allowed by CORS')) {
    status = 403;
    message = 'This site is not allowed to call the API. Add its origin to CLIENT_URL.';
  }

  if (err instanceof ZodError) {
    status = 400;
    message = 'Validation failed';
    details = err.issues.map((i) => ({ field: i.path.join('.') || 'body', message: i.message }));
  }

  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File is larger than 5 MB' : err.message;
  }

  if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    message = 'That record already exists';
    if (String(err.sqlMessage).includes('uq_users_email')) message = 'An account with this email already exists';
    if (String(err.sqlMessage).includes('uq_teams_hack_name')) message = 'That team name is already taken for this hackathon';
    if (String(err.sqlMessage).includes('uq_teams_invite')) message = 'Invite code collision, please retry';
    if (String(err.sqlMessage).includes('uq_team_member_email')) message = 'That email is already on this team';
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    status = 409;
    message = 'This record is linked to other data and cannot be changed';
  }

  if (err.code === 'ER_BAD_DB_ERROR') {
    status = 500;
    message = 'Database not found. Run `npm run db:migrate` first.';
  }

  if (status >= 500) {
    console.error('[error]', err);
  }

  res.status(status).json({
    success: false,
    message,
    ...(details ? { errors: details } : {}),
    ...(process.env.NODE_ENV !== 'production' && status >= 500 ? { stack: err.stack } : {}),
  });
};

export default errorHandler;

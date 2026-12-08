import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';

const formatIssues = (error) =>
  error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));

/** Validate req.body against a zod schema and replace it with the parsed value. */
export const validate = (schema) => (req, _res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return next(ApiError.badRequest('Validation failed', formatIssues(error)));
    }
    next(error);
  }
};

export const validateQuery = (schema) => (req, _res, next) => {
  try {
    req.validatedQuery = schema.parse(req.query);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return next(ApiError.badRequest('Invalid query parameters', formatIssues(error)));
    }
    next(error);
  }
};

export default validate;

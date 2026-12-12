import jwt from 'jsonwebtoken';

// The reset secret has its own env key, but a deployment that forgets it must
// not break password recovery — fall back to the access secret.
const resetSecret = () => process.env.JWT_RESET_SECRET || process.env.JWT_ACCESS_SECRET;

export const generateResetToken = (userId) =>
  jwt.sign({ sub: String(userId), type: 'reset-password' }, resetSecret(), {
    expiresIn: process.env.JWT_RESET_EXPIRES || '1h',
  });

export const validateResetToken = (token) => {
  try {
    const decoded = jwt.verify(token, resetSecret());
    if (decoded.type !== 'reset-password') throw new Error('Wrong token type');
    return decoded;
  } catch {
    return null;
  }
};

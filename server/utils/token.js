import jwt from 'jsonwebtoken';

export const generateResetToken = (userId) =>
  jwt.sign({ sub: String(userId), type: 'reset-password' }, process.env.JWT_RESET_SECRET, {
    expiresIn: process.env.JWT_RESET_EXPIRES || '1h',
  });

export const validateResetToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_RESET_SECRET);
    if (decoded.type !== 'reset-password') throw new Error('Wrong token type');
    return decoded;
  } catch {
    return null;
  }
};

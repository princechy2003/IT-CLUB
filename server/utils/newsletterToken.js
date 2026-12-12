import { createHmac, timingSafeEqual } from 'node:crypto';

const secret = () =>
  process.env.NEWSLETTER_SECRET ||
  process.env.JWT_ACCESS_SECRET ||
  process.env.JWT_REFRESH_SECRET ||
  'kitc-newsletter-dev';

const digest = (email) =>
  createHmac('sha256', secret()).update(String(email).toLowerCase().trim()).digest('hex');

/** Short, stable token for an unsubscribe link. No extra column needed. */
export const unsubscribeToken = (email) => digest(email).slice(0, 32);

export const verifyUnsubscribeToken = (email, token) => {
  if (typeof token !== 'string' || token.length !== 32) return false;
  const expected = unsubscribeToken(email);
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(token));
  } catch {
    return false;
  }
};

export const unsubscribeUrl = (email) => {
  const base = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  const query = new URLSearchParams({ email: String(email), token: unsubscribeToken(email) });
  return `${base}/unsubscribe?${query.toString()}`;
};

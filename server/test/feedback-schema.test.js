import test from 'node:test';
import assert from 'node:assert/strict';
import { feedbackSchema } from '../validators/schemas.js';

test('feedback stores the widget rating and message', () => {
  const result = feedbackSchema.safeParse({ q1: '👍 Great', q2: 'More workshops, please' });
  assert.equal(result.success, true, JSON.stringify(result.error?.issues));
});

test('feedback without a message is rejected', () => {
  assert.equal(feedbackSchema.safeParse({ q1: '👍 Great', q2: '' }).success, false);
});

test('feedback accepts an empty rating but keeps the page path', () => {
  const result = feedbackSchema.safeParse({ q1: '', q2: 'The calendar was confusing', page: '/events' });
  assert.equal(result.success, true);
  assert.equal(result.data.page, '/events');
});

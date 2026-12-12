import test from 'node:test';
import assert from 'node:assert/strict';
import { eventRegistrationSchema, newsletterSendSchema } from '../validators/schemas.js';

test('event registration normalises the email', () => {
  const result = eventRegistrationSchema.safeParse({
    name: 'Aayush Tamang',
    email: '  Aayush@Example.COM ',
  });
  assert.equal(result.success, true);
  assert.equal(result.data.email, 'aayush@example.com');
});

test('event registration without a name is rejected', () => {
  assert.equal(eventRegistrationSchema.safeParse({ name: '', email: 'a@b.com' }).success, false);
});

test('newsletter campaign needs a subject and a real message', () => {
  assert.equal(newsletterSendSchema.safeParse({ subject: 'Hi', message: 'short' }).success, false);
  assert.equal(
    newsletterSendSchema.safeParse({
      subject: 'KITC February update',
      message: 'Workshop seats are open. Register on the events page before Friday.',
    }).success,
    true
  );
});

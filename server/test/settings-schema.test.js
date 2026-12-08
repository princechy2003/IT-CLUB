import test from 'node:test';
import assert from 'node:assert/strict';
import { settingSchema } from '../validators/schemas.js';

/**
 * Regression guard: MySQL returns NULL for empty columns, and the settings
 * save silently failed (400) whenever hero_image was NULL.
 */
test('nullable settings columns accept null', () => {
  for (const key of ['hero_image', 'hero_title', 'hero_subtitle']) {
    const result = settingSchema.safeParse({ [key]: null });
    assert.equal(
      result.success,
      true,
      `${key} should accept null but rejected it: ${JSON.stringify(result.error?.issues)}`
    );
  }
});

test('an empty settings payload is valid', () => {
  assert.equal(settingSchema.safeParse({}).success, true);
});

test('full settings payload with wings, team and projects is valid', () => {
  const payload = {
    club_name: 'KITC — Kasturi IT Club',
    tagline: 'Code. Create. Conquer.',
    hero_title: 'The student tech community of Kasturi College.',
    hero_subtitle: 'KITC is where students in Itahari learn to build.',
    hero_image: null,
    stats: [{ label: 'Active members', value: '180+' }],
    wings: [
      {
        name: 'KITC Hackfest',
        label: 'Flagship hackathon',
        description: '36 hours, teams of four.',
        href: '/hackfest',
        tone: 'crimson',
        logo: 'crimson',
        image_url: '',
      },
    ],
    team: [
      {
        name: 'Aayush Tamang',
        role: 'President',
        department: 'BSc CSIT · 4th semester',
        bio: 'Leads the club.',
        photo_url: '',
        instagram: '',
        github: '',
        linkedin: '',
      },
    ],
    projects: [
      {
        title: 'Padhai',
        summary: 'Nepali exam-prep app.',
        description: 'Offline-first practice sets.',
        team: 'Sneha Rai · Aayush Tamang',
        year: '2025',
        stack: ['React Native', 'Firebase'],
        repo_url: '',
        demo_url: '',
        cover_url: '',
      },
    ],
  };

  const result = settingSchema.safeParse(payload);
  assert.equal(result.success, true, JSON.stringify(result.error?.issues));
});

test('unknown wing tones and logo variants are rejected', () => {
  const badTone = settingSchema.safeParse({ wings: [{ name: 'X', tone: 'purple' }] });
  assert.equal(badTone.success, false);

  const badLogo = settingSchema.safeParse({ wings: [{ name: 'X', logo: 'rainbow' }] });
  assert.equal(badLogo.success, false);
});

test('project stack must be an array of strings', () => {
  const asString = settingSchema.safeParse({ projects: [{ title: 'X', stack: 'React, Node' }] });
  assert.equal(asString.success, false);

  const asArray = settingSchema.safeParse({ projects: [{ title: 'X', stack: ['React', 'Node'] }] });
  assert.equal(asArray.success, true);
});

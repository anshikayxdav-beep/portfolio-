import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROJECTS,
  buildMailtoHref,
  filterProjects,
  validateContactForm,
} from './portfolioData';

test('filterProjects filters accurately by category', () => {
  assert.equal(filterProjects(PROJECTS, 'All').length, PROJECTS.length);
  const eng = filterProjects(PROJECTS, 'Engineering');
  assert.ok(eng.length >= 2);
  assert.ok(eng.every((p) => p.category === 'Engineering'));
  const hackathon = filterProjects(PROJECTS, 'Hackathon');
  assert.equal(hackathon.length, 1);
  assert.equal(hackathon[0].id, 'agrova');
});

test('validateContactForm rejects empty and malformed inputs', () => {
  const emptyErrors = validateContactForm({ name: ' ', email: '', message: '' });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.message);

  const badEmail = validateContactForm({
    name: 'Asha',
    email: 'not-an-email',
    message: 'Interested in collaborating on a student robotics build.',
  });
  assert.equal(badEmail.name, undefined);
  assert.ok(badEmail.email);
  assert.equal(badEmail.message, undefined);
});

test('validateContactForm accepts valid input and builds mailto href', () => {
  const input = {
    name: 'Rohan',
    email: 'rohan@example.com',
    message: 'Would love to connect about a robotics hackathon team.',
  };
  const errors = validateContactForm(input);
  assert.deepEqual(errors, {});
  const href = buildMailtoHref(input);
  assert.ok(href.startsWith('mailto:ayadav16988@gmail.com?'));
  assert.ok(href.includes('Rohan'));
});

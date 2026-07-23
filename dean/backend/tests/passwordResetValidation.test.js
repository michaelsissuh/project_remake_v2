import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePasswordResetPayload } from '../utils/passwordReset.js';

test('accepts matching passwords', () => {
  const result = validatePasswordResetPayload({ newPassword: 'secret123', confirmPassword: 'secret123' });

  assert.equal(result.valid, true);
  assert.equal(result.error, null);
});

test('rejects mismatched passwords', () => {
  const result = validatePasswordResetPayload({ newPassword: 'secret123', confirmPassword: 'different' });

  assert.equal(result.valid, false);
  assert.equal(result.error, 'Passwords do not match');
});

test('accepts a missing confirmation value for backward compatibility', () => {
  const result = validatePasswordResetPayload({ newPassword: 'secret123' });

  assert.equal(result.valid, true);
  assert.equal(result.error, null);
});

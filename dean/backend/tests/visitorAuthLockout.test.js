import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearVisitorLoginLockout,
  getVisitorLockoutStatus,
  recordVisitorLoginFailure,
} from '../utils/visitorAuthLockout.js';

test('visitor login lockout triggers after five failed attempts', () => {
  const email = 'visitor@example.com';
  clearVisitorLoginLockout(email);

  for (let i = 0; i < 4; i += 1) {
    const status = recordVisitorLoginFailure(email);
    assert.equal(status.locked, false);
  }

  const fifthStatus = recordVisitorLoginFailure(email);
  assert.equal(fifthStatus.locked, true);

  const currentStatus = getVisitorLockoutStatus(email);
  assert.equal(currentStatus.locked, true);
  assert.equal(currentStatus.attempts, 5);

  clearVisitorLoginLockout(email);
  const clearedStatus = getVisitorLockoutStatus(email);
  assert.equal(clearedStatus.locked, false);
  assert.equal(clearedStatus.attempts, 0);
});

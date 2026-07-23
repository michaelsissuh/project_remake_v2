import test from 'node:test';
import assert from 'node:assert/strict';
import { getStudentLockoutStatus, recordStudentLoginFailure, clearStudentLoginLockout } from '../utils/studentAuthLockout.js';

test('student login lockout triggers after five failed attempts', () => {
  clearStudentLoginLockout('student-100');

  for (let i = 0; i < 4; i += 1) {
    const status = recordStudentLoginFailure('student-100');
    assert.equal(status.locked, false);
    assert.equal(status.attempts, i + 1);
  }

  const lockedStatus = recordStudentLoginFailure('student-100');
  assert.equal(lockedStatus.locked, true);
  assert.equal(lockedStatus.attempts, 5);

  const currentStatus = getStudentLockoutStatus('student-100');
  assert.equal(currentStatus.locked, true);
  assert.equal(currentStatus.attempts, 5);

  clearStudentLoginLockout('student-100');
  const clearedStatus = getStudentLockoutStatus('student-100');
  assert.equal(clearedStatus.locked, false);
  assert.equal(clearedStatus.attempts, 0);
});

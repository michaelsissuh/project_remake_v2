import { randomUUID } from 'node:crypto';

const lockoutState = new Map();
const MAX_FAILURES = 5;
const LOCKOUT_WINDOW_MS = 72 * 60 * 60 * 1000;

const getKey = (email) => `visitor:${String(email).trim().toLowerCase()}`;

export const getVisitorLockoutStatus = (email) => {
  const key = getKey(email);
  const state = lockoutState.get(key);

  if (!state) {
    return { locked: false, attempts: 0, expiresAt: null };
  }

  if (state.expiresAt && Date.now() > state.expiresAt) {
    lockoutState.delete(key);
    return { locked: false, attempts: 0, expiresAt: null };
  }

  return {
    locked: state.locked,
    attempts: state.attempts,
    expiresAt: state.expiresAt,
    resetToken: state.resetToken,
  };
};

export const recordVisitorLoginFailure = (email) => {
  const key = getKey(email);
  const existing = lockoutState.get(key);

  if (existing && existing.locked) {
    return { locked: true, attempts: existing.attempts, expiresAt: existing.expiresAt, resetToken: existing.resetToken };
  }

  const attempts = (existing?.attempts || 0) + 1;
  const locked = attempts >= MAX_FAILURES;

  const nextState = {
    attempts,
    locked,
    expiresAt: locked ? Date.now() + LOCKOUT_WINDOW_MS : null,
    resetToken: randomUUID(),
  };

  lockoutState.set(key, nextState);

  return { locked, attempts, expiresAt: nextState.expiresAt, resetToken: nextState.resetToken };
};

export const clearVisitorLoginLockout = (email) => {
  lockoutState.delete(getKey(email));
};

export const getVisitorLockoutResetToken = (email) => {
  const state = lockoutState.get(getKey(email));
  return state?.resetToken || null;
};

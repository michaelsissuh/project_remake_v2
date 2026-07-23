export function validatePasswordResetPayload({ newPassword, confirmPassword }) {
  if (!newPassword) {
    return { valid: false, error: 'New password is required' };
  }

  if (confirmPassword === undefined || confirmPassword === null || confirmPassword === '') {
    return { valid: true, error: null };
  }

  if (newPassword !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match' };
  }

  return { valid: true, error: null };
}

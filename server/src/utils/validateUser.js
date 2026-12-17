const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns an error message, or null when everything is fine
function validateUser({ name, email, password, role }) {
  if (typeof name !== 'string' || !name.trim()) return 'Please enter your name.';
  if (name.trim().length > 100) return 'Name is too long.';
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim()) || email.length > 255) {
    return 'Please enter a valid email.';
  }
  if (typeof password !== 'string' || password.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  if (role && role !== 'patient' && role !== 'doctor') return 'Please select a valid role.';
  return null;
}

module.exports = validateUser;

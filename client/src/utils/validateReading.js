import { getToday } from './dates';

// Same rules as the server, so the user sees the error without a request.
// Duplicate slot and max 4 readings are checked by the server only.
export function validateReading({ date, value }) {
  if (!date) return 'Please select a date.';
  if (date > getToday()) return 'Date cannot be in the future.';
  if (value === '') return 'Please enter a glucose value.';
  if (!Number.isInteger(Number(value))) return 'Value must be a whole number.';
  if (Number(value) < 40 || Number(value) > 600) return 'Value must be between 40 and 600 mg/dl.';
  return null;
}

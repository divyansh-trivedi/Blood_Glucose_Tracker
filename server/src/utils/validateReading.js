const SLOTS = ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'];

// Dates are 'YYYY-MM-DD' strings everywhere, so they can be compared directly
function getToday() {
  return new Date().toLocaleDateString('en-CA');
}

function isValidDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(new Date(date));
}

// Returns an error message, or null if the reading is valid
function validateReading({ date, slot, value }) {
  if (!isValidDate(date)) return 'Please select a valid date.';
  if (date > getToday()) return 'Date cannot be in the future.';
  if (!SLOTS.includes(slot)) return 'Please select a time slot.';
  if (value === undefined || value === null || value === '') return 'Please enter a glucose value.';
  if (!Number.isInteger(Number(value))) return 'Value must be a whole number.';
  if (value < 40 || value > 600) return 'Value must be between 40 and 600 mg/dl.';
  return null;
}

module.exports = { validateReading, isValidDate };

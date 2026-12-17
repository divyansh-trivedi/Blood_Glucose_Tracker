const { getToday, isValidDate } = require('./dates');

const SLOTS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const MIN_VALUE = 40;
const MAX_VALUE = 600;

// Returns an error message, or null when the reading is valid.
// Rules that need the database (duplicate slot, max 4 a day) are in routes/readings.js
function validateReading({ date, slot, value }) {
  if (!isValidDate(date)) return 'Please select a valid date.';
  if (date > getToday()) return 'Date cannot be in the future.';
  if (!Object.keys(SLOTS).includes(slot)) return 'Please select a time slot.';

  if (value === undefined || value === null || value === '') {
    return 'Please enter a glucose value.';
  }
  if (!Number.isInteger(Number(value))) return 'Value must be a whole number.';
  if (Number(value) < MIN_VALUE || Number(value) > MAX_VALUE) {
    return `Value must be between ${MIN_VALUE} and ${MAX_VALUE} mg/dl.`;
  }
  return null;
}

module.exports = { validateReading, SLOTS };

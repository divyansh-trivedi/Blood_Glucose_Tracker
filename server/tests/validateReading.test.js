const { validateReading } = require('../src/utils/validateReading');
const { getToday, isValidDate } = require('../src/utils/dates');

const valid = { date: '2026-01-10', slot: 'morning', value: 110 };

test('accepts a valid reading', () => {
  expect(validateReading(valid)).toBeNull();
  expect(validateReading({ ...valid, date: getToday() })).toBeNull();
});

test('value is required', () => {
  expect(validateReading({ ...valid, value: '' })).toBe('Please enter a glucose value.');
  expect(validateReading({ ...valid, value: undefined })).toBe('Please enter a glucose value.');
});

test('value must be between 40 and 600', () => {
  const message = 'Value must be between 40 and 600 mg/dl.';
  expect(validateReading({ ...valid, value: 39 })).toBe(message);
  expect(validateReading({ ...valid, value: 601 })).toBe(message);
  expect(validateReading({ ...valid, value: 40 })).toBeNull();
  expect(validateReading({ ...valid, value: 600 })).toBeNull();
});

test('value must be a whole number', () => {
  expect(validateReading({ ...valid, value: 110.5 })).toBe('Value must be a whole number.');
  expect(validateReading({ ...valid, value: 'abc' })).toBe('Value must be a whole number.');
});

test('date cannot be in the future', () => {
  expect(validateReading({ ...valid, date: '2999-01-01' })).toBe('Date cannot be in the future.');
});

test('slot must be one of the 4 slots', () => {
  expect(validateReading({ ...valid, slot: 'midnight' })).toBe('Please select a time slot.');
});

test('isValidDate rejects dates that do not exist', () => {
  expect(isValidDate('2026-02-30')).toBe(false);
  expect(isValidDate('10-01-2026')).toBe(false);
  expect(isValidDate('2028-02-29')).toBe(true);
});

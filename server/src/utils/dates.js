// All dates in the app are plain 'YYYY-MM-DD' strings, so they can be
// compared with < and > directly.

function getToday() {
  // en-CA gives the YYYY-MM-DD format
  return new Date().toLocaleDateString('en-CA', {
    timeZone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
  });
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // JS turns 2026-02-30 into 2 March, so check that the date did not change
  return !isNaN(date) && date.toISOString().slice(0, 10) === value;
}

module.exports = { getToday, isValidDate };

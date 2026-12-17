const pool = require('../db/pool');
const { isValidDate } = require('./dates');

const REPORT_TYPES = ['daily', 'month-to-date', 'monthly'];

// Works out the first and last day of a report for the selected date
function getDateRange(type, date) {
  const [year, month] = date.split('-').map(Number);

  if (type === 'daily') return { from: date, to: date };
  if (type === 'month-to-date') return { from: `${date.slice(0, 8)}01`, to: date };

  // monthly = the whole previous month. Months start from 0 in JS, so
  // "month - 2" is the previous month and day 0 is the last day of it.
  const first = new Date(Date.UTC(year, month - 2, 1));
  const last = new Date(Date.UTC(year, month - 1, 0));
  return { from: first.toISOString().slice(0, 10), to: last.toISOString().slice(0, 10) };
}

function calculateStats(values) {
  if (values.length === 0) {
    return { highest: null, lowest: null, average: null, count: 0 };
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round((total / values.length) * 10) / 10,
    count: values.length,
  };
}

async function buildReport(userId, type, date) {
  const { from, to } = getDateRange(type, date);
  const { rows } = await pool.query(
    `SELECT id, reading_date AS date, slot, value FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date,
       array_position(ARRAY['morning', 'after_breakfast', 'after_lunch', 'after_dinner'], slot::text)`,
    [userId, from, to]
  );
  return { type, from, to, ...calculateStats(rows.map((row) => row.value)), readings: rows };
}

// Used by both the patient and the doctor routes
async function sendReport(req, res, userId) {
  const { type } = req.params;
  const { date } = req.query;

  if (!REPORT_TYPES.includes(type)) return res.status(404).json({ error: 'Unknown report.' });
  if (!isValidDate(date)) return res.status(400).json({ error: 'Please select a valid date.' });

  res.json(await buildReport(userId, type, date));
}

module.exports = { getDateRange, calculateStats, sendReport };

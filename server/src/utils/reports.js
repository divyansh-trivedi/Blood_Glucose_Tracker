const pool = require('../db/pool');

// Returns the first and last date of the report
function getDateRange(type, date) {
  if (type === 'daily') return { from: date, to: date };
  if (type === 'month-to-date') return { from: date.slice(0, 8) + '01', to: date };

  // monthly: the whole previous month
  const [year, month] = date.split('-').map(Number);
  const firstDay = new Date(Date.UTC(year, month - 2, 1)); // months start from 0
  const lastDay = new Date(Date.UTC(year, month - 1, 0)); // day 0 = last day of the month before
  return {
    from: firstDay.toISOString().slice(0, 10),
    to: lastDay.toISOString().slice(0, 10),
  };
}

async function getReport(userId, type, date) {
  const { from, to } = getDateRange(type, date);
  const params = [userId, from, to];

  const stats = await pool.query(
    `SELECT MAX(value) AS highest, MIN(value) AS lowest,
       ROUND(AVG(value), 1) AS average, COUNT(*)::int AS count
     FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    params
  );
  const readings = await pool.query(
    `SELECT id, reading_date::text AS date, slot, value FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date,
       POSITION(slot IN 'morning after_breakfast after_lunch after_dinner')`,
    params
  );
  return { from, to, ...stats.rows[0], readings: readings.rows };
}

module.exports = { getDateRange, getReport };

const express = require('express');
const pool = require('../db/pool');
const { requireAuth } = require('../middleware/auth');
const { validateReading } = require('../utils/validateReading');

const router = express.Router();
router.use(requireAuth);

const SLOT_NAMES = {
  morning: 'a Morning',
  after_breakfast: 'an After breakfast',
  after_lunch: 'an After lunch',
  after_dinner: 'an After dinner',
};

// Checks the reading against the other readings of the same day.
// When editing, readingId is skipped so it does not clash with itself.
async function checkSameDay(userId, date, slot, readingId = 0) {
  const result = await pool.query(
    'SELECT slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND id != $3',
    [userId, date, readingId]
  );
  const usedSlots = result.rows.map((row) => row.slot);

  if (usedSlots.length >= 4) return 'You can add only 4 readings per day.';
  if (usedSlots.includes(slot)) {
    return `You already have ${SLOT_NAMES[slot]} reading for this date.`;
  }
  return null;
}

// GET /readings?page=1&limit=20
router.get('/', async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;

  const readings = await pool.query(
    `SELECT id, reading_date::text AS date, slot, value FROM readings
     WHERE user_id = $1
     ORDER BY reading_date DESC,
       POSITION(slot IN 'morning after_breakfast after_lunch after_dinner')
     LIMIT $2 OFFSET $3`,
    [req.user.id, limit, (page - 1) * limit]
  );
  const count = await pool.query('SELECT COUNT(*) FROM readings WHERE user_id = $1', [req.user.id]);
  const total = Number(count.rows[0].count);

  res.json({ readings: readings.rows, total, totalPages: Math.ceil(total / limit) });
});

router.post('/', async (req, res) => {
  const { date, slot, value } = req.body;

  const error = validateReading(req.body) || (await checkSameDay(req.user.id, date, slot));
  if (error) return res.status(400).json({ error });

  const result = await pool.query(
    `INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)
     RETURNING id, reading_date::text AS date, slot, value`,
    [req.user.id, date, slot, value]
  );
  res.status(201).json(result.rows[0]);
});

router.put('/:id', async (req, res) => {
  const { date, slot, value } = req.body;
  const { id } = req.params;

  const error = validateReading(req.body) || (await checkSameDay(req.user.id, date, slot, id));
  if (error) return res.status(400).json({ error });

  // user_id is checked so that nobody can edit another user's reading
  const result = await pool.query(
    `UPDATE readings SET reading_date = $1, slot = $2, value = $3 WHERE id = $4 AND user_id = $5
     RETURNING id, reading_date::text AS date, slot, value`,
    [date, slot, value, id, req.user.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: 'Reading not found.' });
  res.json(result.rows[0]);
});

router.delete('/:id', async (req, res) => {
  const result = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [
    req.params.id,
    req.user.id,
  ]);
  if (result.rowCount === 0) return res.status(404).json({ error: 'Reading not found.' });
  res.json({ message: 'Reading deleted.' });
});

module.exports = router;

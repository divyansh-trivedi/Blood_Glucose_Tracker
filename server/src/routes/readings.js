const express = require('express');
const pool = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateReading, SLOTS } = require('../utils/validateReading');

const router = express.Router();
router.use(requireAuth, requireRole('patient'));

const MAX_PER_DAY = 4;
const COLUMNS = 'id, reading_date AS date, slot, value';

function duplicateSlotMessage(slot) {
  const label = slot === 'morning' ? 'a Morning' : `an ${SLOTS[slot]}`;
  return `You already have ${label} reading for this date.`;
}

// Checks the rules that depend on the other readings of that day.
// ignoreId is the reading being edited, so it does not clash with itself.
async function checkDayRules(userId, date, slot, ignoreId = 0) {
  const { rows } = await pool.query(
    'SELECT slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3',
    [userId, date, ignoreId]
  );
  if (rows.length >= MAX_PER_DAY) return 'You can add only 4 readings per day.';
  if (rows.some((row) => row.slot === slot)) return duplicateSlotMessage(slot);
  return null;
}

// GET /readings?page=1&limit=20
router.get('/', async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);

  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM readings
     WHERE user_id = $1
     ORDER BY reading_date DESC,
       array_position(ARRAY['morning', 'after_breakfast', 'after_lunch', 'after_dinner'], slot::text)
     LIMIT $2 OFFSET $3`,
    [req.user.id, limit, (page - 1) * limit]
  );
  const count = await pool.query('SELECT COUNT(*)::int AS total FROM readings WHERE user_id = $1', [
    req.user.id,
  ]);
  const total = count.rows[0].total;

  res.json({ readings: rows, page, limit, total, totalPages: Math.ceil(total / limit) });
});

router.post('/', async (req, res) => {
  const { date, slot, value } = req.body;

  const error = validateReading(req.body);
  if (error) return res.status(400).json({ error });

  const dayError = await checkDayRules(req.user.id, date, slot);
  if (dayError) return res.status(409).json({ error: dayError });

  const { rows } = await pool.query(
    `INSERT INTO readings (user_id, reading_date, slot, value)
     VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
    [req.user.id, date, slot, Number(value)]
  );
  res.status(201).json(rows[0]);
});

router.put('/:id', async (req, res) => {
  const { date, slot, value } = req.body;

  const error = validateReading(req.body);
  if (error) return res.status(400).json({ error });

  const dayError = await checkDayRules(req.user.id, date, slot, req.params.id);
  if (dayError) return res.status(409).json({ error: dayError });

  // user_id in the WHERE makes sure nobody can edit someone else's reading
  const { rows } = await pool.query(
    `UPDATE readings SET reading_date = $1, slot = $2, value = $3
     WHERE id = $4 AND user_id = $5 RETURNING ${COLUMNS}`,
    [date, slot, Number(value), req.params.id, req.user.id]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Reading not found.' });
  res.json(rows[0]);
});

router.delete('/:id', async (req, res) => {
  const result = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [
    req.params.id,
    req.user.id,
  ]);
  if (result.rowCount === 0) return res.status(404).json({ error: 'Reading not found.' });
  res.status(204).end();
});

module.exports = router;

const express = require('express');
const pool = require('../db/pool');
const { requireAuth, requireDoctor } = require('../middleware/auth');
const { isValidDate } = require('../utils/validateReading');
const { getReport } = require('../utils/reports');

const router = express.Router();
router.use(requireAuth);

// --- used by patients ---

router.get('/mine', async (req, res) => {
  const result = await pool.query(
    'SELECT name, email FROM users WHERE id = (SELECT doctor_id FROM users WHERE id = $1)',
    [req.user.id]
  );
  res.json(result.rows[0] || null);
});

router.put('/mine', async (req, res) => {
  const email = (req.body.email || '').toLowerCase();
  const result = await pool.query(
    "SELECT id, name, email FROM users WHERE email = $1 AND role = 'doctor'",
    [email]
  );
  const doctor = result.rows[0];
  if (!doctor) return res.status(404).json({ error: 'No doctor found with this email.' });

  await pool.query('UPDATE users SET doctor_id = $1 WHERE id = $2', [doctor.id, req.user.id]);
  res.json({ name: doctor.name, email: doctor.email });
});

// --- used by doctors ---

router.get('/patients', requireDoctor, async (req, res) => {
  const result = await pool.query(
    'SELECT id, name, email FROM users WHERE doctor_id = $1 ORDER BY name',
    [req.user.id]
  );
  res.json(result.rows);
});

router.get('/patients/:id/reports/:type', requireDoctor, async (req, res) => {
  const { id, type } = req.params;
  const { date } = req.query;
  if (!isValidDate(date)) return res.status(400).json({ error: 'Please select a valid date.' });

  // a doctor can see only the patients assigned to them
  const patient = await pool.query('SELECT id FROM users WHERE id = $1 AND doctor_id = $2', [
    id,
    req.user.id,
  ]);
  if (patient.rows.length === 0) return res.status(404).json({ error: 'Patient not found.' });

  res.json(await getReport(id, type, date));
});

module.exports = router;

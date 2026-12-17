const express = require('express');
const pool = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');
const { sendReport } = require('../utils/reports');

const router = express.Router();
router.use(requireAuth, requireRole('doctor'));

router.get('/patients', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, name, email FROM users WHERE doctor_id = $1 ORDER BY name',
    [req.user.id]
  );
  res.json(rows);
});

router.get('/patients/:id/reports/:type', async (req, res) => {
  // a doctor can open only the patients assigned to them
  const { rows } = await pool.query('SELECT id FROM users WHERE id = $1 AND doctor_id = $2', [
    req.params.id,
    req.user.id,
  ]);
  if (rows.length === 0) return res.status(404).json({ error: 'Patient not found.' });

  await sendReport(req, res, rows[0].id);
});

module.exports = router;

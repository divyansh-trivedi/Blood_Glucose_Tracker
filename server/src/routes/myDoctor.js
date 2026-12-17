const express = require('express');
const pool = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');

// Lets a patient choose which doctor can see their reports
const router = express.Router();
router.use(requireAuth, requireRole('patient'));

router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT doctor.name, doctor.email FROM users patient
     JOIN users doctor ON doctor.id = patient.doctor_id
     WHERE patient.id = $1`,
    [req.user.id]
  );
  res.json({ doctor: rows[0] || null });
});

router.put('/', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ error: "Please enter your doctor's email." });

  const { rows } = await pool.query(
    "SELECT id, name, email FROM users WHERE email = $1 AND role = 'doctor'",
    [email]
  );
  const doctor = rows[0];
  if (!doctor) return res.status(404).json({ error: 'No doctor found with this email.' });

  await pool.query('UPDATE users SET doctor_id = $1 WHERE id = $2', [doctor.id, req.user.id]);
  res.json({ doctor: { name: doctor.name, email: doctor.email } });
});

router.delete('/', async (req, res) => {
  await pool.query('UPDATE users SET doctor_id = NULL WHERE id = $1', [req.user.id]);
  res.status(204).end();
});

module.exports = router;

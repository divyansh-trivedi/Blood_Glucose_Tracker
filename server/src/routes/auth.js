const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const validateUser = require('../utils/validateUser');

const router = express.Router();

// Sends back the token with the basic user details
function sendSession(res, status, user) {
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
  res.status(status).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}

router.post('/register', async (req, res) => {
  const error = validateUser(req.body);
  if (error) return res.status(400).json({ error });

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const role = req.body.role || 'patient';

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    return res.status(409).json({ error: 'This email is already registered.' });
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const result = await pool.query(
    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING *',
    [name, email, passwordHash, role]
  );
  sendSession(res, 201, result.rows[0]);
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).json({ error: 'Please enter email and password.' });
  }

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [
    email.trim().toLowerCase(),
  ]);
  const user = result.rows[0];

  // same message for both cases so nobody can guess which emails exist
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  sendSession(res, 200, user);
});

module.exports = router;

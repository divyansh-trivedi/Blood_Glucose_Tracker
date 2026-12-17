const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db/pool');
const createTables = require('../src/db/createTables');

async function resetDatabase() {
  await createTables();
  await pool.query('TRUNCATE users, readings RESTART IDENTITY CASCADE');
}

// Registers a user and returns the auth header for the next requests
async function registerUser(email, extra = {}) {
  const res = await request(app)
    .post('/auth/register')
    .send({ name: 'Test User', email, password: 'secret123', ...extra });
  return { Authorization: `Bearer ${res.body.token}` };
}

module.exports = { app, pool, request, resetDatabase, registerUser };

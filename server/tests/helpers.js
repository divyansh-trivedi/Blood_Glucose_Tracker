const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db/pool');

const schema = fs.readFileSync(path.join(__dirname, '../src/db/schema.sql'), 'utf8');

async function resetDatabase() {
  await pool.query(schema);
  await pool.query('TRUNCATE users, readings RESTART IDENTITY');
}

// Creates a user and returns the header needed for logged in requests
async function createUser(email, role) {
  const res = await request(app)
    .post('/auth/register')
    .send({ name: 'Test', email, password: 'secret123', role });
  return { Authorization: `Bearer ${res.body.token}` };
}

module.exports = { app, pool, request, resetDatabase, createUser };

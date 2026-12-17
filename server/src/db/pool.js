require('dotenv').config({ quiet: true });
const { Pool } = require('pg');

const isTest = process.env.NODE_ENV === 'test';
const connectionString = isTest ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL;

if (!connectionString) throw new Error('Database URL is missing in .env');

module.exports = new Pool({ connectionString });

require('dotenv').config({ quiet: true });
const { Pool, types } = require('pg');

// By default pg converts DATE columns to JS Date objects, which can shift the
// day because of timezones. Keep them as plain 'YYYY-MM-DD' strings.
const DATE_TYPE = 1082;
types.setTypeParser(DATE_TYPE, (value) => value);

const isTest = process.env.NODE_ENV === 'test';
const connectionString = isTest ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(`${isTest ? 'TEST_DATABASE_URL' : 'DATABASE_URL'} is missing in .env`);
}

module.exports = new Pool({ connectionString });

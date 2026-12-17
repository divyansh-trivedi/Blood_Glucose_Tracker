const bcrypt = require('bcrypt');
const pool = require('./pool');
const createTables = require('./createTables');
const { getToday } = require('../utils/dates');
const { getDateRange } = require('../utils/reports');

const DEMO_EMAIL = 'demo@sweety.com';
const DOCTOR_EMAIL = 'doctor@sweety.com';
const DEMO_PASSWORD = 'demo1234';

// realistic range for each slot
const RANGES = {
  morning: [85, 130],
  after_breakfast: [120, 190],
  after_lunch: [125, 200],
  after_dinner: [115, 185],
};

const randomBetween = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

async function createUser(name, email, role, doctorId = null) {
  // remove the old demo account first, so the script can be run again
  await pool.query('DELETE FROM users WHERE email = $1', [email]);
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, doctor_id)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [name, email, hash, role, doctorId]
  );
  return rows[0].id;
}

// Adds readings from the 1st of the previous month until today
async function addReadings(userId) {
  const today = getToday();
  const day = new Date(`${getDateRange('monthly', today).from}T00:00:00Z`);
  let count = 0;

  while (day.toISOString().slice(0, 10) <= today) {
    const date = day.toISOString().slice(0, 10);

    for (const [slot, [min, max]] of Object.entries(RANGES)) {
      // today only gets a morning reading, so there is room to try the form.
      // On other days skip a few, because nobody records every single one.
      const skip = date === today ? slot !== 'morning' : Math.random() < 0.15;
      if (skip) continue;

      await pool.query(
        'INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)',
        [userId, date, slot, randomBetween(min, max)]
      );
      count++;
    }
    day.setUTCDate(day.getUTCDate() + 1);
  }
  return count;
}

async function seed() {
  await createTables();
  const doctorId = await createUser('Dr. Mehta', DOCTOR_EMAIL, 'doctor');
  const userId = await createUser('Demo Patient', DEMO_EMAIL, 'patient', doctorId);
  const count = await addReadings(userId);
  console.log(`Added ${count} readings`);
  console.log(`Patient: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`Doctor:  ${DOCTOR_EMAIL} / ${DEMO_PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

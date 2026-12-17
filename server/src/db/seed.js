const bcrypt = require('bcrypt');
const pool = require('./pool');

const PASSWORD = 'demo1234';
const DAYS = 60;

// lowest and highest value to generate for each slot
const RANGES = {
  morning: [85, 130],
  after_breakfast: [120, 190],
  after_lunch: [125, 200],
  after_dinner: [115, 185],
};

async function createUser(name, email, role, doctorId) {
  const hash = await bcrypt.hash(PASSWORD, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, doctor_id)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [name, email, hash, role, doctorId]
  );
  return result.rows[0].id;
}

async function seed() {
  // delete old demo users so the script can be run again
  await pool.query("DELETE FROM users WHERE email IN ('demo@sweety.com', 'doctor@sweety.com')");

  const doctorId = await createUser('Dr. Mehta', 'doctor@sweety.com', 'doctor', null);
  const patientId = await createUser('Demo Patient', 'demo@sweety.com', 'patient', doctorId);

  // readings for the last 60 days, starting from yesterday
  for (let i = 1; i <= DAYS; i++) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    const date = day.toLocaleDateString('en-CA'); // YYYY-MM-DD

    for (const slot in RANGES) {
      const [min, max] = RANGES[slot];
      const value = Math.floor(min + Math.random() * (max - min));
      await pool.query(
        'INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)',
        [patientId, date, slot, value]
      );
    }
  }

  console.log(`Patient: demo@sweety.com / ${PASSWORD}`);
  console.log(`Doctor: doctor@sweety.com / ${PASSWORD}`);
  await pool.end();
}

seed();

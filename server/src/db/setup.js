const pool = require('./pool');
const createTables = require('./createTables');

createTables()
  .then(() => console.log('Tables are ready'))
  .catch((err) => {
    console.error('Could not create tables:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

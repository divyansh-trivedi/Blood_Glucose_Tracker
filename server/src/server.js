require('dotenv').config({ quiet: true });
const app = require('./app');

const PORT = process.env.PORT || 4000;

app.listen(PORT, (err) => {
  if (err) throw err; // e.g. port already in use
  console.log(`Server running on http://localhost:${PORT}`);
});

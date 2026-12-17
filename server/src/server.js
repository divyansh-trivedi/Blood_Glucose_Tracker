require('dotenv').config({ quiet: true });
const app = require('./app');

const PORT = process.env.PORT || 4000;

app.listen(PORT, (err) => {
  // e.g. the port is already in use
  if (err) throw err;
  console.log(`Server running on http://localhost:${PORT}`);
});

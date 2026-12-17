const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', require('./routes/auth'));
app.use('/readings', require('./routes/readings'));
app.use('/reports', require('./routes/reports'));
app.use('/doctor', require('./routes/doctor'));

// any error thrown in a route comes here
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

module.exports = app;

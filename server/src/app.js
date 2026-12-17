const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const readingRoutes = require('./routes/readings');
const reportRoutes = require('./routes/reports');
const doctorRoutes = require('./routes/doctor');
const myDoctorRoutes = require('./routes/myDoctor');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// express 5 leaves req.body undefined when nothing is sent
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

app.use('/auth', authRoutes);
app.use('/readings', readingRoutes);
app.use('/reports', reportRoutes);
app.use('/doctor', doctorRoutes);
app.use('/my-doctor', myDoctorRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.use((err, req, res, next) => {
  // bad JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON.' });
  }
  // postgres errors: id in the url is not a number / is too big
  if (err.code === '22P02' || err.code === '22003') {
    return res.status(400).json({ error: 'Invalid id.' });
  }
  // unique constraint, e.g. the same form submitted twice at the same moment
  if (err.code === '23505') {
    return res.status(409).json({ error: 'This entry already exists.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

module.exports = app;

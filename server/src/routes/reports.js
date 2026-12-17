const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { isValidDate } = require('../utils/validateReading');
const { getReport } = require('../utils/reports');

const router = express.Router();
router.use(requireAuth);

// type is daily, month-to-date or monthly
// GET /reports/daily?date=2026-10-15
router.get('/:type', async (req, res) => {
  const { date } = req.query;
  if (!isValidDate(date)) return res.status(400).json({ error: 'Please select a valid date.' });

  res.json(await getReport(req.user.id, req.params.type, date));
});

module.exports = router;

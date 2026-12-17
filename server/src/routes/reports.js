const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { isValidDate } = require('../utils/dates');
const { buildReport, REPORT_TYPES } = require('../utils/reports');

const router = express.Router();
router.use(requireAuth);

// GET /reports/daily?date=2026-10-15  (or month-to-date, monthly)
router.get('/:type', async (req, res) => {
  const { type } = req.params;
  const { date } = req.query;

  if (!REPORT_TYPES.includes(type)) return res.status(404).json({ error: 'Unknown report.' });
  if (!isValidDate(date)) return res.status(400).json({ error: 'Please select a valid date.' });

  res.json(await buildReport(req.user.id, type, date));
});

module.exports = router;

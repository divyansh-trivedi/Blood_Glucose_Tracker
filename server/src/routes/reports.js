const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { sendReport } = require('../utils/reports');

const router = express.Router();
router.use(requireAuth, requireRole('patient'));

// GET /reports/daily?date=2026-10-15  (or month-to-date, monthly)
router.get('/:type', (req, res) => sendReport(req, res, req.user.id));

module.exports = router;

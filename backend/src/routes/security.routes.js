const express = require('express');
const {
  getDashboard,
  analyzeRisk,
  generateReport,
  downloadReportPdf
} = require('../controllers/security.controller');

const router = express.Router();

router.get('/dashboard', getDashboard);
router.post('/risk/analyze', analyzeRisk);
router.post('/reports', generateReport);
router.get('/reports/pdf', downloadReportPdf);

module.exports = router;

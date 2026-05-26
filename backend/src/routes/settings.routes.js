const express = require('express');
const {
  getSettings,
  updateSettings,
  completeOnboarding
} = require('../controllers/settings.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', getSettings);
router.put('/', requireAuth, updateSettings);
router.post('/onboarding', requireAuth, completeOnboarding);

module.exports = router;

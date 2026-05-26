const express = require('express');
const {
  listNotifications,
  sendNotification
} = require('../controllers/notifications.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, listNotifications);
router.post('/', requireAuth, sendNotification);

module.exports = router;

const express = require('express');
const {
  overview,
  createUser,
  updateUser,
  deleteUser,
  createDevice,
  updateDevice,
  deleteDevice,
  createRule,
  updateRule,
  deleteRule,
  resetPresentation
} = require('../controllers/admin.controller');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.use(requireRole('analyst', 'admin'));

router.get('/overview', overview);
router.post('/reset-presentation', resetPresentation);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.post('/devices', createDevice);
router.put('/devices/:id', updateDevice);
router.delete('/devices/:id', deleteDevice);
router.post('/rules', createRule);
router.put('/rules/:id', updateRule);
router.delete('/rules/:id', deleteRule);

module.exports = router;

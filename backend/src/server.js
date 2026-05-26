const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const alertsRoutes = require('./routes/alerts.routes');
const authRoutes = require('./routes/auth.routes');
const securityRoutes = require('./routes/security.routes');
const settingsRoutes = require('./routes/settings.routes');
const notificationsRoutes = require('./routes/notifications.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';
const publicDir = path.join(__dirname, '..', '..');

app.disable('x-powered-by');

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(publicDir));

app.use((req, _res, next) => {
  req.requestedAt = new Date().toISOString();
  next();
});

app.get('/api/status', (_req, res) => {
  res.json({
    success: true,
    service: 'Nano Security AI API',
    version: '2.1.0',
    status: 'online',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint nao encontrado'
  });
});

app.use((err, _req, res, _next) => {
  console.error('[Nano Security AI]', err);

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Erro interno do servidor'
  });
});

app.listen(PORT, () => {
  console.log(`Nano Security AI API online: http://localhost:${PORT}`);
});

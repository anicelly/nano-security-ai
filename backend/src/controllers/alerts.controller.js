const { readJson, writeJson } = require('../data/store');

const riskClass = {
  Alto: 'high',
  Medio: 'medium',
  Médio: 'medium',
  Baixo: 'low'
};

function normalizeAlert(alert) {
  return {
    ...alert,
    class: alert.class || riskClass[alert.risk] || 'medium'
  };
}

async function getAlerts(_req, res, next) {
  try {
    const alerts = await readJson('alerts.json');
    const normalizedAlerts = alerts.map(normalizeAlert);

    res.json({
      success: true,
      total: normalizedAlerts.length,
      data: normalizedAlerts
    });
  } catch (error) {
    next(error);
  }
}

async function createAlert(req, res, next) {
  try {
    const { event, origin, risk = 'Medio', status = 'Monitorando' } = req.body;

    if (!event || !origin) {
      return res.status(400).json({
        success: false,
        error: 'Evento e origem sao obrigatorios'
      });
    }

    const alerts = await readJson('alerts.json');
    const alert = normalizeAlert({
      id: Date.now(),
      event,
      origin,
      risk,
      status,
      createdAt: new Date().toISOString()
    });

    alerts.unshift(alert);
    await writeJson('alerts.json', alerts.slice(0, 50));

    res.status(201).json({
      success: true,
      data: alert
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAlerts,
  createAlert
};

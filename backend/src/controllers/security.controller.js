const { readJson, writeJson } = require('../data/store');
const { createSecurityReportPdf } = require('../utils/pdf');

function riskScore(alerts) {
  const weights = { Alto: 80, Medio: 52, Baixo: 20 };
  const total = alerts.reduce((sum, alert) => sum + (weights[alert.risk] || 45), 0);
  return alerts.length ? Math.round(total / alerts.length) : 0;
}

function statusFromScore(score) {
  if (score >= 70) return 'critico';
  if (score >= 40) return 'atencao';
  return 'controlado';
}

function maturityScore(alerts, devices) {
  const highAlerts = alerts.filter((alert) => alert.risk === 'Alto').length;
  const riskyDevices = devices.filter((device) => Number(device.risk) >= 70).length;
  return Math.max(42, Math.min(96, 92 - (highAlerts * 5) - (riskyDevices * 4)));
}

async function getDashboard(_req, res, next) {
  try {
    const [alerts, devices, settings] = await Promise.all([
      readJson('alerts.json'),
      readJson('devices.json'),
      readJson('settings.json', {})
    ]);

    const score = riskScore(alerts);
    const maturity = maturityScore(alerts, devices);
    const activeDevices = devices.filter((device) => device.status === 'online').length;

    res.json({
      success: true,
      data: {
        settings,
        metrics: {
          devices: devices.length,
          activeDevices,
          alerts: alerts.length,
          risk: score,
          firewall: 98,
          maturity,
          status: statusFromScore(score)
        },
        charts: {
          events: {
            labels: ['Firewall', 'QR Code', 'Login suspeito', 'Acesso autorizado'],
            values: [35, 25, alerts.filter((item) => item.risk === 'Alto').length + 8, 42]
          },
          risk: {
            labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'],
            values: [22, 35, 18, 44, 30, 25, score]
          }
        },
        alerts: alerts.slice(0, 8),
        devices: devices.slice(0, 8)
      }
    });
  } catch (error) {
    next(error);
  }
}

async function analyzeRisk(req, res) {
  const { user, access } = req.body;

  if (!user || !access) {
    return res.status(400).json({
      success: false,
      error: 'Usuario e tipo de acesso sao obrigatorios'
    });
  }

  const modifiers = {
    normal: 12,
    night: 45,
    failed: 72,
    unknown: 58
  };

  const score = Math.min(99, 20 + (modifiers[access] || 30));
  const level = score >= 70 ? 'RISCO CRITICO' : score >= 40 ? 'RISCO MEDIO' : 'RISCO BAIXO';
  const recommendation = score >= 70
    ? 'Bloquear acesso e iniciar protocolo de verificacao.'
    : score >= 40
      ? 'Exigir MFA e manter monitoramento reforcado.'
      : 'Acesso permitido com monitoramento padrao.';

  res.json({
    success: true,
    data: {
      user,
      access,
      score,
      level,
      recommendation
    }
  });
}

async function generateReport(_req, res, next) {
  try {
    const [alerts, devices, reports, settings] = await Promise.all([
      readJson('alerts.json'),
      readJson('devices.json'),
      readJson('reports.json'),
      readJson('settings.json', {})
    ]);

    const score = riskScore(alerts);
    const maturity = maturityScore(alerts, devices);
    const report = {
      id: Date.now(),
      createdAt: new Date().toISOString(),
      companyName: settings.companyName || 'Nano Security AI',
      clientName: settings.clientName || 'Cliente Demo',
      summary: `A IA analisou ${alerts.length} alertas e ${devices.length} dispositivos monitorados.`,
      risk: score,
      maturity,
      recommendation: score >= 70
        ? 'Priorizar contencao, bloqueio de origens suspeitas e revisao de acessos.'
        : 'Manter MFA, logs ativos e monitoramento comportamental continuo.'
    };

    reports.unshift(report);
    await writeJson('reports.json', reports.slice(0, 20));

    res.status(201).json({
      success: true,
      data: report
    });
  } catch (error) {
    next(error);
  }
}

async function downloadReportPdf(_req, res, next) {
  try {
    const [alerts, devices, settings] = await Promise.all([
      readJson('alerts.json'),
      readJson('devices.json'),
      readJson('settings.json', {})
    ]);

    const score = riskScore(alerts);
    const maturity = maturityScore(alerts, devices);
    const report = {
      createdAt: new Date().toISOString(),
      companyName: settings.companyName || 'Nano Security AI',
      clientName: settings.clientName || 'Cliente Demo',
      summary: `A IA analisou ${alerts.length} alertas e ${devices.length} dispositivos monitorados.`,
      risk: score,
      maturity,
      recommendation: score >= 70
        ? 'Priorizar contencao, bloqueio de origens suspeitas e revisao de acessos.'
        : 'Manter MFA, logs ativos e monitoramento comportamental continuo.'
    };

    const pdf = createSecurityReportPdf(report, alerts, devices);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="nano-security-report.pdf"');
    res.send(pdf);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboard,
  analyzeRisk,
  generateReport,
  downloadReportPdf
};

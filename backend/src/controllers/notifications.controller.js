const { readJson, writeJson } = require('../data/store');

async function sendTelegram(message) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId || typeof fetch !== 'function') {
    return { provider: 'telegram', status: 'not-configured' };
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message
    })
  });

  return {
    provider: 'telegram',
    status: response.ok ? 'sent' : 'failed'
  };
}

async function sendEmailWebhook(message) {
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL;

  if (!webhookUrl || typeof fetch !== 'function') {
    return { provider: 'email-webhook', status: 'not-configured' };
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subject: 'Nano Security AI - alerta critico',
      message
    })
  });

  return {
    provider: 'email-webhook',
    status: response.ok ? 'sent' : 'failed'
  };
}

async function listNotifications(_req, res, next) {
  try {
    const notifications = await readJson('notifications.json');

    res.json({
      success: true,
      total: notifications.length,
      data: notifications
    });
  } catch (error) {
    next(error);
  }
}

async function sendNotification(req, res, next) {
  try {
    const settings = await readJson('settings.json', {});
    const notifications = await readJson('notifications.json');
    const message = req.body.message || 'Ameaca critica detectada pela Nano Security AI.';

    const deliveries = await Promise.allSettled([
      sendTelegram(message),
      sendEmailWebhook(message)
    ]);
    const deliveryStatus = deliveries.map((item) => (
      item.status === 'fulfilled' ? item.value : { provider: 'unknown', status: 'failed' }
    ));
    const wasSent = deliveryStatus.some((item) => item.status === 'sent');

    const notification = {
      id: Date.now(),
      type: req.body.type || 'security-alert',
      channel: req.body.channel || settings.alertChannel || 'WhatsApp + E-mail',
      message,
      status: wasSent ? 'enviado' : 'simulado',
      deliveryStatus,
      createdAt: new Date().toISOString()
    };

    notifications.unshift(notification);
    await writeJson('notifications.json', notifications.slice(0, 50));

    res.status(201).json({
      success: true,
      data: notification
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listNotifications,
  sendNotification
};

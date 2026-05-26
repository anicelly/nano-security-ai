window.NANO_API_BASE = window.location.protocol.startsWith('http')
  ? `${window.location.origin}/api`
  : 'http://localhost:3000/api';

const terminal = document.getElementById('terminal');
const alertsTable = document.getElementById('alertsTable');
const cards = document.querySelectorAll('.card');
const online = document.querySelector('.status-online span');
const settingsForm = document.getElementById('settingsForm');
const onboardingModal = document.getElementById('onboardingModal');
const onboardingForm = document.getElementById('onboardingForm');
const userForm = document.getElementById('userForm');
const deviceForm = document.getElementById('deviceForm');
const ruleForm = document.getElementById('ruleForm');
let currentSettings = {};

const logs = [
  '> Firewall atualizado.',
  '> IA analisando comportamento.',
  '> QR Code validado.',
  '> Login suspeito detectado.',
  '> Escaneando acessos.',
  '> Sistema protegido.',
  '> Tentativa bloqueada.',
  '> Dispositivo autorizado.',
  '> IA monitorando trafego.',
  '> Nenhuma ameaca critica.',
  '> Reconhecimento facial ativo.',
  '> Criptografia validada.',
  '> Rede protegida.',
  '> IA detectando padroes.',
  '> Scanner executado com sucesso.'
];

const simulatedAlerts = [
  {
    event: 'Tentativa de invasao',
    origin: 'IP 10.0.0.45',
    risk: 'Alto',
    class: 'high',
    status: 'Bloqueado'
  },
  {
    event: 'Dispositivo desconhecido',
    origin: 'Rede interna',
    risk: 'Medio',
    class: 'medium',
    status: 'Monitorando'
  },
  {
    event: 'QR Code autorizado',
    origin: 'Portaria 01',
    risk: 'Baixo',
    class: 'low',
    status: 'Liberado'
  },
  {
    event: 'Scanner facial',
    origin: 'Entrada principal',
    risk: 'Baixo',
    class: 'low',
    status: 'Validado'
  },
  {
    event: 'Acesso suspeito',
    origin: 'IP 192.168.0.88',
    risk: 'Alto',
    class: 'high',
    status: 'Em analise'
  }
];

let demoMode = false;
let demoInterval;

function appendTerminalLog(message) {
  const log = document.createElement('p');
  log.textContent = message;
  terminal.appendChild(log);
  terminal.scrollTop = terminal.scrollHeight;

  if (terminal.children.length > 12) {
    terminal.removeChild(terminal.children[0]);
  }
}

function renderAlert(alert) {
  const row = document.createElement('tr');

  row.innerHTML = `
    <td>${alert.event}</td>
    <td>${alert.origin}</td>
    <td><span class="${alert.class || 'medium'}">${alert.risk}</span></td>
    <td>${alert.status}</td>
  `;

  return row;
}

function syncKpis(metrics) {
  if (!metrics) return;

  document.getElementById('alertsCount').textContent = metrics.alerts;
  document.getElementById('riskCount').textContent = `${metrics.risk}%`;
  document.getElementById('devicesCount').textContent = metrics.devices;
  document.getElementById('maturityCount').textContent = metrics.maturity || 82;
}

function getAuthToken() {
  try {
    return JSON.parse(sessionStorage.getItem('nanoUser') || '{}').token;
  } catch (_error) {
    return '';
  }
}

function authHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${window.NANO_API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...authHeaders()
    }
  });

  if (!response.ok) {
    throw new Error('Falha na requisicao');
  }

  return response.json();
}

function applySettings(settings) {
  currentSettings = settings || {};

  const productName = currentSettings.companyName || 'Nano Security AI';
  const clientName = currentSettings.clientName || 'Cliente Demo';
  const logoText = currentSettings.logoText || productName.split(' ').map((word) => word[0]).join('').slice(0, 2);

  document.documentElement.style.setProperty('--brand-primary', currentSettings.primaryColor || '#00D9FF');
  document.documentElement.style.setProperty('--brand-accent', currentSettings.accentColor || '#00FF9D');

  document.querySelectorAll('.logo').forEach((logo) => {
    logo.innerHTML = `<span>${logoText}</span> ${productName}`;
  });

  document.getElementById('dashboardTitle').textContent = `${clientName} Control Center`;
  document.getElementById('clientBadge').textContent = `${currentSettings.sector || 'Sistema'} online`;

  ['companyName', 'clientName', 'sector', 'alertChannel', 'logoText'].forEach((field) => {
    const input = document.getElementById(field);
    if (input) input.value = currentSettings[field] || '';
  });

  if (!currentSettings.onboardingComplete) {
    onboardingModal.hidden = false;
  } else {
    onboardingModal.hidden = true;
  }
}

async function loadDashboard() {
  try {
    const response = await fetch(`${window.NANO_API_BASE}/security/dashboard`);
    if (!response.ok) throw new Error('API indisponivel');

    const payload = await response.json();
    const { metrics, alerts, settings } = payload.data;

    applySettings(settings);
    syncKpis(metrics);
    alertsTable.innerHTML = '';
    alerts.forEach((alert) => alertsTable.appendChild(renderAlert(alert)));

    appendTerminalLog('> API conectada. Dados reais carregados.');
  } catch (_error) {
    appendTerminalLog('> Modo offline: simulacao local ativa.');
  }
}

async function saveSettings(event) {
  event.preventDefault();

  const formData = new FormData(settingsForm);
  const settings = Object.fromEntries(formData.entries());

  try {
    const response = await fetch(`${window.NANO_API_BASE}/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders()
      },
      body: JSON.stringify(settings)
    });

    if (!response.ok) throw new Error('Sem autenticacao');

    const payload = await response.json();
    applySettings(payload.data);
    appendTerminalLog('> Configuracao do cliente atualizada.');
  } catch (_error) {
    applySettings(settings);
    appendTerminalLog('> Configuracao aplicada no modo local. Faca login para salvar no backend.');
  }
}

async function saveOnboarding(event) {
  event.preventDefault();

  const settings = Object.fromEntries(new FormData(onboardingForm).entries());

  try {
    const response = await fetch(`${window.NANO_API_BASE}/settings/onboarding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders()
      },
      body: JSON.stringify(settings)
    });

    if (!response.ok) throw new Error('Sem autenticacao');

    const payload = await response.json();
    applySettings(payload.data);
    appendTerminalLog('> Onboarding concluido. Central pronta para apresentacao.');
  } catch (_error) {
    applySettings({ ...settings, onboardingComplete: true });
    appendTerminalLog('> Onboarding aplicado localmente.');
  }
}

async function generateAlert() {
  const random = simulatedAlerts[Math.floor(Math.random() * simulatedAlerts.length)];

  try {
    const response = await fetch(`${window.NANO_API_BASE}/alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(random)
    });

    if (!response.ok) throw new Error('Falha ao salvar alerta');

    const payload = await response.json();
    alertsTable.prepend(renderAlert(payload.data));
  } catch (_error) {
    alertsTable.prepend(renderAlert(random));
  }

  if (alertsTable.children.length > 8) {
    alertsTable.removeChild(alertsTable.lastElementChild);
  }

  updateKPIs();
}

async function sendCriticalNotification() {
  const feed = document.getElementById('notificationFeed');
  const message = `Ameaca critica enviada para ${currentSettings.alertChannel || 'WhatsApp + E-mail'}.`;

  try {
    const response = await fetch(`${window.NANO_API_BASE}/notifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders()
      },
      body: JSON.stringify({
        type: 'critical-alert',
        message
      })
    });

    if (!response.ok) throw new Error('Falha no envio');

    const payload = await response.json();
    feed.innerHTML = `<strong>${payload.data.channel}</strong><span>${payload.data.message}</span>`;
  } catch (_error) {
    feed.innerHTML = `<strong>Simulado</strong><span>${message}</span>`;
  }

  appendTerminalLog('> Notificacao critica disparada.');
}

function startGuidedDemo() {
  appendTerminalLog('> Modo apresentacao iniciado: apresentando SOC inteligente.');

  setTimeout(() => document.getElementById('ai-module').scrollIntoView({ behavior: 'smooth' }), 700);
  setTimeout(() => {
    document.getElementById('riskUser').value = currentSettings.clientName || 'Visitante suspeito';
    document.getElementById('riskAccess').value = 'unknown';
    analyzeSecurityRisk();
  }, 1500);
  setTimeout(() => document.getElementById('threat-map').scrollIntoView({ behavior: 'smooth' }), 3200);
  setTimeout(() => {
    generateAlert();
    toggleMapPulse();
  }, 4100);
  setTimeout(() => document.getElementById('alerts').scrollIntoView({ behavior: 'smooth' }), 5600);
  setTimeout(() => {
    sendCriticalNotification();
    generateAIReport();
  }, 6500);
}

function openPrintableReport() {
  const alerts = document.getElementById('alertsCount').textContent;
  const risk = document.getElementById('riskCount').textContent;
  const devices = document.getElementById('devicesCount').textContent;
  const reportWindow = window.open('', '_blank');

  reportWindow.document.write(`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <title>Relatorio Nano Security AI</title>
      <style>
        body{font-family:Arial,sans-serif;background:#050816;color:#E2E8F0;padding:40px;}
        h1{color:#00D9FF;} strong{color:#00FF9D;}
        section{border:1px solid #1E293B;padding:20px;margin:18px 0;border-radius:8px;}
        button{background:#00D9FF;color:#050816;border:0;padding:12px 18px;border-radius:8px;font-weight:700;}
        @media print{button{display:none;} body{background:white;color:#111827;} h1,strong{color:#0F766E;}}
      </style>
    </head>
    <body>
      <h1>${currentSettings.companyName || 'Nano Security AI'}</h1>
      <p>Relatorio de seguranca para <strong>${currentSettings.clientName || 'Cliente Demo'}</strong></p>
      <section><strong>Alertas:</strong> ${alerts}</section>
      <section><strong>Risco medio:</strong> ${risk}</section>
      <section><strong>Dispositivos monitorados:</strong> ${devices}</section>
      <section><strong>Recomendacao:</strong> manter MFA, monitoramento continuo e revisao de acessos criticos.</section>
      <button onclick="window.print()">Salvar como PDF</button>
    </body>
    </html>
  `);

  reportWindow.document.close();
}

function openBackendPdf() {
  window.open(`${window.NANO_API_BASE}/security/reports/pdf`, '_blank');
}

function renderAdminList(title, items, formatter, type) {
  const content = items.length
    ? items.map((item) => `
      <p>
        ${formatter(item)}
        <span class="admin-item-actions">
          <button onclick="editAdminItem('${type}', ${item.id})">Editar</button>
          <button onclick="deleteAdminItem('${type}', ${item.id})">Excluir</button>
        </span>
      </p>
    `).join('')
    : '<p>Nenhum item cadastrado.</p>';

  return `<div class="admin-list"><h3>${title}</h3>${content}</div>`;
}

async function loadAdminPanel() {
  const adminLists = document.getElementById('adminLists');

  try {
    const payload = await apiRequest('/admin/overview');
    const { users, devices, rules } = payload.data;

    adminLists.innerHTML = [
      renderAdminList('Usuarios', users, (user) => `${user.name} - ${user.role}`, 'users'),
      renderAdminList('Dispositivos', devices, (device) => `${device.name} - ${device.status} - risco ${device.risk}`, 'devices'),
      renderAdminList('Regras', rules, (rule) => `${rule.name} - ${rule.risk} - ${rule.action}`, 'rules')
    ].join('');

    appendTerminalLog('> Painel admin sincronizado.');
  } catch (_error) {
    adminLists.innerHTML = '<div class="admin-list"><h3>Admin bloqueado</h3><p>Entre pelo login admin/admin123 para carregar dados administrativos.</p></div>';
  }
}

async function deleteAdminItem(type, id) {
  try {
    await apiRequest(`/admin/${type}/${id}`, { method: 'DELETE' });
    await loadAdminPanel();
    appendTerminalLog(`> Item removido de ${type}.`);
  } catch (_error) {
    appendTerminalLog('> Nao foi possivel excluir. Verifique permissao.');
  }
}

async function editAdminItem(type, id) {
  const value = prompt('Digite o novo nome para este item:');
  if (!value) return;

  const payload = type === 'rules' ? { name: value } : { name: value };

  try {
    await apiRequest(`/admin/${type}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    await loadAdminPanel();
    appendTerminalLog(`> Item atualizado em ${type}.`);
  } catch (_error) {
    appendTerminalLog('> Nao foi possivel editar. Verifique permissao.');
  }
}

async function submitAdminForm(event, path) {
  event.preventDefault();

  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());

  try {
    await apiRequest(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    form.reset();
    await loadAdminPanel();
  } catch (_error) {
    appendTerminalLog('> Nao foi possivel salvar no admin. Verifique login/permissao.');
  }
}

function updateKPIs() {
  const alertsCount = document.getElementById('alertsCount');
  const riskCount = document.getElementById('riskCount');
  const devicesCount = document.getElementById('devicesCount');

  alertsCount.textContent = Number(alertsCount.textContent) + 1;

  const currentRisk = parseInt(riskCount.textContent, 10);
  riskCount.textContent = `${Math.min(99, currentRisk + Math.floor(Math.random() * 4))}%`;

  devicesCount.textContent = Number(devicesCount.textContent) + Math.floor(Math.random() * 3);
}

function toggleMapPulse() {
  const points = document.querySelectorAll('.map-point');

  points.forEach((point) => {
    point.style.background = '#EF4444';
    point.style.boxShadow = '0 0 20px #EF4444';

    setTimeout(() => {
      point.style.background = '#00D9FF';
      point.style.boxShadow = '0 0 20px #00D9FF';
    }, 1000);
  });
}

function toggleDemoMode() {
  const btn = document.getElementById('demoBtn');

  if (!demoMode) {
    demoMode = true;
    btn.textContent = 'Parar monitoramento';
    btn.style.background = 'linear-gradient(135deg,#00FF9D,#00D9FF)';

    demoInterval = setInterval(() => {
      generateAlert();
      appendTerminalLog('> IA detectou atividade suspeita na rede.');
      toggleMapPulse();
    }, 4000);

    return;
  }

  demoMode = false;
  clearInterval(demoInterval);
  btn.textContent = 'Iniciar monitoramento';
  btn.style.background = 'linear-gradient(135deg,#EF4444,#FACC15)';
}

async function resetPresentation() {
  try {
    await apiRequest('/admin/reset-presentation', { method: 'POST' });
    appendTerminalLog('> Ambiente de apresentacao restaurado.');
    await loadDashboard();
    await loadAdminPanel();
  } catch (_error) {
    appendTerminalLog('> Entre com admin/admin123 para restaurar o ambiente.');
  }
}

cards.forEach((card, index) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(20px)';

  setTimeout(() => {
    card.style.transition = '0.7s';
    card.style.opacity = '1';
    card.style.transform = 'translateY(0)';
  }, index * 150);
});

cards.forEach((card) => {
  card.addEventListener('mouseenter', () => {
    card.style.boxShadow = '0 0 35px rgba(0,217,255,0.15)';
  });

  card.addEventListener('mouseleave', () => {
    card.style.boxShadow = 'none';
  });
});

setInterval(() => {
  appendTerminalLog(logs[Math.floor(Math.random() * logs.length)]);
}, 2000);

setInterval(() => {
  online.style.opacity = '0.3';
  setTimeout(() => {
    online.style.opacity = '1';
  }, 500);
}, 1200);

window.addEventListener('load', () => {
  [
    '> Inicializando Nano Security AI...',
    '> Carregando IA...',
    '> Firewall online.',
    '> Scanner biometrico ativo.',
    '> Dashboard protegido.',
    '> Sistema operacional seguro.'
  ].forEach((msg, index) => {
    setTimeout(() => appendTerminalLog(msg), index * 600);
  });

  loadDashboard();
});

settingsForm.addEventListener('submit', saveSettings);
onboardingForm.addEventListener('submit', saveOnboarding);
userForm.addEventListener('submit', (event) => submitAdminForm(event, '/admin/users'));
deviceForm.addEventListener('submit', (event) => submitAdminForm(event, '/admin/devices'));
ruleForm.addEventListener('submit', (event) => submitAdminForm(event, '/admin/rules'));

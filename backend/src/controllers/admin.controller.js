const { readJson, writeJson } = require('../data/store');
const { hashPassword } = require('../utils/password');

const demoState = {
  settings: {
    companyName: 'Nano Security AI',
    clientName: 'Cliente Demo',
    sector: 'Portaria inteligente',
    primaryColor: '#00D9FF',
    accentColor: '#00FF9D',
    alertChannel: 'Central de notificacoes',
    supportPlan: 'MVP Comercial',
    logoText: 'NS',
    onboardingComplete: true
  },
  alerts: [
    {
      id: 1,
      event: 'Login suspeito',
      origin: 'IP 192.168.0.44',
      risk: 'Alto',
      class: 'high',
      status: 'Em analise'
    },
    {
      id: 2,
      event: 'Dispositivo desconhecido',
      origin: 'Rede interna',
      risk: 'Medio',
      class: 'medium',
      status: 'Monitorando'
    },
    {
      id: 3,
      event: 'QR Code autorizado',
      origin: 'Portaria 01',
      risk: 'Baixo',
      class: 'low',
      status: 'Liberado'
    }
  ],
  devices: [
    { id: 1, name: 'Core Firewall', type: 'firewall', status: 'online', risk: 12 },
    { id: 2, name: 'Portaria 01', type: 'access-control', status: 'online', risk: 18 },
    { id: 3, name: 'Camera Facial A', type: 'biometric', status: 'online', risk: 9 },
    { id: 4, name: 'Notebook desconhecido', type: 'endpoint', status: 'quarantine', risk: 83 }
  ],
  rules: [
    {
      id: 1,
      name: 'Login fora do horario',
      condition: 'access_time = night',
      risk: 'Alto',
      action: 'Exigir MFA e notificar analista'
    },
    {
      id: 2,
      name: 'Dispositivo desconhecido',
      condition: 'device_status = unknown',
      risk: 'Medio',
      action: 'Colocar dispositivo em monitoramento'
    }
  ],
  notifications: []
};

function publicUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

async function overview(_req, res, next) {
  try {
    const [users, devices, rules, notifications] = await Promise.all([
      readJson('users.json'),
      readJson('devices.json'),
      readJson('rules.json'),
      readJson('notifications.json')
    ]);

    res.json({
      success: true,
      data: {
        users: users.map(publicUser),
        devices,
        rules,
        notifications: notifications.slice(0, 5)
      }
    });
  } catch (error) {
    next(error);
  }
}

async function createUser(req, res, next) {
  try {
    const { name, username, password, role = 'viewer' } = req.body;

    if (!name || !username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Nome, usuario e senha sao obrigatorios'
      });
    }

    const users = await readJson('users.json');
    if (users.some((user) => user.username === username)) {
      return res.status(409).json({
        success: false,
        error: 'Usuario ja cadastrado'
      });
    }

    const user = {
      id: Date.now(),
      name,
      username,
      password: hashPassword(password),
      role
    };

    users.push(user);
    await writeJson('users.json', users);

    res.status(201).json({
      success: true,
      data: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const users = await readJson('users.json');
    const id = Number(req.params.id);
    const index = users.findIndex((user) => Number(user.id) === id);

    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Usuario nao encontrado' });
    }

    const nextUser = {
      ...users[index],
      name: req.body.name || users[index].name,
      username: req.body.username || users[index].username,
      role: req.body.role || users[index].role
    };

    if (req.body.password) {
      nextUser.password = hashPassword(req.body.password);
    }

    users[index] = nextUser;
    await writeJson('users.json', users);

    res.json({ success: true, data: publicUser(nextUser) });
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const users = await readJson('users.json');
    const id = Number(req.params.id);
    const nextUsers = users.filter((user) => Number(user.id) !== id);

    if (nextUsers.length === users.length) {
      return res.status(404).json({ success: false, error: 'Usuario nao encontrado' });
    }

    await writeJson('users.json', nextUsers);
    res.json({ success: true, data: { id } });
  } catch (error) {
    next(error);
  }
}

async function createDevice(req, res, next) {
  try {
    const { name, type = 'endpoint', status = 'online', risk = 20 } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Nome do dispositivo e obrigatorio'
      });
    }

    const devices = await readJson('devices.json');
    const device = {
      id: Date.now(),
      name,
      type,
      status,
      risk: Number(risk)
    };

    devices.push(device);
    await writeJson('devices.json', devices);

    res.status(201).json({
      success: true,
      data: device
    });
  } catch (error) {
    next(error);
  }
}

async function updateDevice(req, res, next) {
  try {
    const devices = await readJson('devices.json');
    const id = Number(req.params.id);
    const index = devices.findIndex((device) => Number(device.id) === id);

    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Dispositivo nao encontrado' });
    }

    devices[index] = {
      ...devices[index],
      ...req.body,
      risk: req.body.risk === undefined ? devices[index].risk : Number(req.body.risk)
    };

    await writeJson('devices.json', devices);
    res.json({ success: true, data: devices[index] });
  } catch (error) {
    next(error);
  }
}

async function deleteDevice(req, res, next) {
  try {
    const devices = await readJson('devices.json');
    const id = Number(req.params.id);
    const nextDevices = devices.filter((device) => Number(device.id) !== id);

    if (nextDevices.length === devices.length) {
      return res.status(404).json({ success: false, error: 'Dispositivo nao encontrado' });
    }

    await writeJson('devices.json', nextDevices);
    res.json({ success: true, data: { id } });
  } catch (error) {
    next(error);
  }
}

async function createRule(req, res, next) {
  try {
    const { name, condition, risk = 'Medio', action } = req.body;

    if (!name || !condition || !action) {
      return res.status(400).json({
        success: false,
        error: 'Nome, condicao e acao sao obrigatorios'
      });
    }

    const rules = await readJson('rules.json');
    const rule = {
      id: Date.now(),
      name,
      condition,
      risk,
      action
    };

    rules.push(rule);
    await writeJson('rules.json', rules);

    res.status(201).json({
      success: true,
      data: rule
    });
  } catch (error) {
    next(error);
  }
}

async function updateRule(req, res, next) {
  try {
    const rules = await readJson('rules.json');
    const id = Number(req.params.id);
    const index = rules.findIndex((rule) => Number(rule.id) === id);

    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Regra nao encontrada' });
    }

    rules[index] = {
      ...rules[index],
      ...req.body
    };

    await writeJson('rules.json', rules);
    res.json({ success: true, data: rules[index] });
  } catch (error) {
    next(error);
  }
}

async function deleteRule(req, res, next) {
  try {
    const rules = await readJson('rules.json');
    const id = Number(req.params.id);
    const nextRules = rules.filter((rule) => Number(rule.id) !== id);

    if (nextRules.length === rules.length) {
      return res.status(404).json({ success: false, error: 'Regra nao encontrada' });
    }

    await writeJson('rules.json', nextRules);
    res.json({ success: true, data: { id } });
  } catch (error) {
    next(error);
  }
}

async function resetPresentation(_req, res, next) {
  try {
    await Promise.all([
      writeJson('settings.json', demoState.settings),
      writeJson('alerts.json', demoState.alerts),
      writeJson('devices.json', demoState.devices),
      writeJson('rules.json', demoState.rules),
      writeJson('reports.json', []),
      writeJson('notifications.json', demoState.notifications)
    ]);

    res.json({
      success: true,
      data: demoState
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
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
};

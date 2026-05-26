const crypto = require('crypto');

const JWT_SECRET = process.env.JWT_SECRET || 'nano-security-ai-demo-secret';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 8;

function base64Url(input) {
  return Buffer.from(input).toString('base64url');
}

function sign(data) {
  return crypto
    .createHmac('sha256', JWT_SECRET)
    .update(data)
    .digest('base64url');
}

function createToken(user) {
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64Url(JSON.stringify({
    sub: user.id,
    name: user.name,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS
  }));
  const signature = sign(`${header}.${payload}`);

  return `${header}.${payload}.${signature}`;
}

function readToken(token) {
  try {
    const [header, payload, signature] = token.split('.');
    const expectedSignature = sign(`${header}.${payload}`);

    if (!signature || signature !== expectedSignature) return null;

    const user = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (user.exp && Date.now() > user.exp) return null;

    return user;
  } catch (_error) {
    return null;
  }
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  const user = readToken(token);

  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Token invalido ou ausente'
    });
  }

  req.user = user;
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Permissao insuficiente'
      });
    }

    next();
  };
}

module.exports = {
  createToken,
  requireAuth,
  requireRole
};

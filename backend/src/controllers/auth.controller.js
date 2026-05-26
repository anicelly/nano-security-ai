const { readJson } = require('../data/store');
const { createToken } = require('../middleware/auth');
const { verifyPassword } = require('../utils/password');

async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Usuario e senha sao obrigatorios'
      });
    }

    const users = await readJson('users.json');
    const user = users.find((item) => (
      item.username === username && verifyPassword(password, item.password)
    ));

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Credenciais invalidas'
      });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        role: user.role,
        token: createToken(user)
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  login
};

const form = document.getElementById('loginForm');
const statusText = document.getElementById('statusText');
const API_BASE = window.location.protocol.startsWith('http')
  ? `${window.location.origin}/api`
  : 'http://localhost:3000/api';

function setStatus(message, color = '#94A3B8') {
  statusText.textContent = message;
  statusText.style.color = color;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!username || !password) {
    setStatus('Preencha todos os campos.', '#EF4444');
    return;
  }

  setStatus('Verificando autenticacao...', '#00D9FF');

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) throw new Error('Credenciais invalidas');

    const payload = await response.json();
    sessionStorage.setItem('nanoUser', JSON.stringify(payload.data));

    setStatus('Scanner facial aprovado.', '#00FF9D');
    setTimeout(() => setStatus('IA analisando comportamento...', '#00FF9D'), 900);
    setTimeout(() => setStatus('Acesso autorizado.', '#00FF9D'), 1800);
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 2400);
  } catch (_error) {
    if (username === 'admin' && password === 'admin123') {
      sessionStorage.setItem('nanoUser', JSON.stringify({
        name: 'Security Admin',
        role: 'analyst',
        token: btoa(JSON.stringify({ sub: 1, name: 'Security Admin', role: 'analyst' }))
      }));

      setStatus('Modo demo autenticado.', '#00FF9D');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1200);
      return;
    }

    setStatus('API offline ou credenciais invalidas. Use admin/admin123.', '#EF4444');
  }
});

const scanCircle = document.querySelector('.scan-circle');

setInterval(() => {
  scanCircle.style.boxShadow = '0 0 35px rgba(0,217,255,0.35)';

  setTimeout(() => {
    scanCircle.style.boxShadow = '0 0 10px rgba(0,217,255,0.10)';
  }, 500);
}, 2000);

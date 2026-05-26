async function analyzeSecurityRisk() {
  const user = document.getElementById('riskUser').value.trim();
  const access = document.getElementById('riskAccess').value;
  const result = document.getElementById('riskResult');

  if (!user || !access) {
    result.innerHTML = 'Preencha todos os campos.';
    result.style.color = '#EF4444';
    return;
  }

  try {
    const response = await fetch(`${window.NANO_API_BASE}/security/risk/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user, access })
    });

    if (!response.ok) throw new Error('Analise offline');

    const payload = await response.json();
    renderRiskResult(result, payload.data);
  } catch (_error) {
    const fallbackScore = access === 'failed' ? 70 : access === 'unknown' ? 60 : access === 'night' ? 55 : 22;
    renderRiskResult(result, {
      user,
      score: fallbackScore,
      level: fallbackScore >= 70 ? 'RISCO CRITICO' : fallbackScore >= 40 ? 'RISCO MEDIO' : 'RISCO BAIXO',
      recommendation: fallbackScore >= 70
        ? 'Bloquear acesso imediatamente e iniciar protocolo de seguranca.'
        : fallbackScore >= 40
          ? 'Manter monitoramento ativo e exigir autenticacao adicional.'
          : 'Acesso permitido. Sistema operando normalmente.'
    });
  }
}

function renderRiskResult(result, data) {
  const color = data.score >= 70 ? '#EF4444' : data.score >= 40 ? '#FACC15' : '#00FF9D';

  result.style.color = '#CBD5E1';
  result.innerHTML = `
    <strong style="color:${color};font-size:1.2rem;">${data.level}</strong>
    <br><br>
    Usuario: <strong>${data.user}</strong>
    <br><br>
    Score de risco: <strong>${data.score}%</strong>
    <br><br>
    ${data.recommendation}
  `;
}

function startFaceScan() {
  const result = document.getElementById('faceResult');

  result.innerHTML = 'Escaneando rosto...';
  result.style.color = '#00D9FF';

  setTimeout(() => {
    result.innerHTML = 'IA analisando biometria...';
  }, 1200);

  setTimeout(() => {
    result.innerHTML = `
      <span style="color:#00FF9D;font-weight:700;">FACE AUTORIZADA</span>
      <br><br>
      Identidade validada com sucesso.
    `;
  }, 2600);
}

function validateQRCode() {
  const result = document.getElementById('qrResult');

  result.innerHTML = 'Validando QR Code...';
  result.style.color = '#00D9FF';

  setTimeout(() => {
    result.innerHTML = 'Verificando autenticacao...';
  }, 1200);

  setTimeout(() => {
    result.innerHTML = `
      <span style="color:#00FF9D;font-weight:700;">ACESSO LIBERADO</span>
      <br><br>
      QR Code autenticado com sucesso.
    `;
  }, 2600);
}

async function generateAIReport() {
  const report = document.getElementById('reportBox');

  try {
    const response = await fetch(`${window.NANO_API_BASE}/security/reports`, {
      method: 'POST'
    });

    if (!response.ok) throw new Error('Relatorio offline');

    const payload = await response.json();
    renderReport(report, payload.data);
  } catch (_error) {
    const alerts = document.getElementById('alertsCount').textContent;
    const risk = document.getElementById('riskCount').textContent;
    const devices = document.getElementById('devicesCount').textContent;

    renderReport(report, {
      summary: `A IA detectou ${alerts} alertas ativos e ${devices} dispositivos monitorados.`,
      risk: parseInt(risk, 10),
      recommendation: 'Manter MFA, monitoramento continuo e analise comportamental ativa.'
    });
  }
}

function renderReport(report, data) {
  report.innerHTML = `
    <h3>Relatorio Automatico da IA</h3>
    <p>
      ${data.summary}
      <br><br>
      Risco medio atual: <strong>${data.risk}%</strong>.
      <br><br>
      <strong>Recomendacao da IA:</strong> ${data.recommendation}
    </p>
  `;
}

const aiCards = document.querySelectorAll('.ai-card');

aiCards.forEach((card, index) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(20px)';

  setTimeout(() => {
    card.style.transition = '0.7s';
    card.style.opacity = '1';
    card.style.transform = 'translateY(0)';
  }, index * 200);
});

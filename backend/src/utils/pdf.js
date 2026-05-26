function escapePdfText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '');
}

function line(text, x, y, size = 12) {
  return `BT /F1 ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`;
}

function createSecurityReportPdf(report, alerts = [], devices = []) {
  const lines = [
    line(report.companyName || 'Nano Security AI', 48, 780, 22),
    line(`Relatorio de seguranca - ${report.clientName || 'Cliente Demo'}`, 48, 748, 14),
    line(`Data: ${new Date(report.createdAt || Date.now()).toLocaleString('pt-BR')}`, 48, 724, 10),
    line('Resumo executivo', 48, 686, 16),
    line(report.summary || 'Monitoramento concluido.', 48, 660, 11),
    line(`Risco medio: ${report.risk}%`, 48, 632, 13),
    line(`Maturidade de seguranca: ${report.maturity || 82}/100`, 48, 608, 13),
    line(`Recomendacao: ${report.recommendation}`, 48, 584, 11),
    line('Prioridades executivas', 48, 540, 16),
    line('1. Manter autenticacao multifator nos acessos criticos.', 58, 514, 10),
    line('2. Revisar dispositivos com risco alto ou em quarentena.', 58, 492, 10),
    line('3. Acompanhar alertas recorrentes em reunioes operacionais.', 58, 470, 10),
    line('Alertas recentes', 48, 426, 16),
    ...alerts.slice(0, 6).map((alert, index) => (
      line(`${index + 1}. ${alert.event} | ${alert.origin} | ${alert.risk} | ${alert.status}`, 58, 398 - (index * 22), 10)
    )),
    line('Dispositivos monitorados', 48, 250, 16),
    ...devices.slice(0, 6).map((device, index) => (
      line(`${index + 1}. ${device.name} | ${device.type} | ${device.status} | risco ${device.risk}`, 58, 222 - (index * 22), 10)
    )),
    line('Nano Security AI - SOC inteligente com IA, automacao e alertas.', 48, 78, 10)
  ];

  const stream = lines.join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

  return Buffer.from(pdf, 'binary');
}

module.exports = {
  createSecurityReportPdf
};

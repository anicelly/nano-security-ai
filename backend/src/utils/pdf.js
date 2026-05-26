function escapePdfText(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '');
}

function text(value, x, y, size = 12, font = 'F1', color = '0.08 0.10 0.16') {
  return `${color} rg BT /${font} ${size} Tf ${x} ${y} Td (${escapePdfText(value)}) Tj ET`;
}

function rect(x, y, width, height, color) {
  return `${color} rg ${x} ${y} ${width} ${height} re f`;
}

function strokeRect(x, y, width, height, color, lineWidth = 1) {
  return `${color} RG ${lineWidth} w ${x} ${y} ${width} ${height} re S`;
}

function line(x1, y1, x2, y2, color, lineWidth = 1) {
  return `${color} RG ${lineWidth} w ${x1} ${y1} m ${x2} ${y2} l S`;
}

function card(title, value, subtitle, x, y, width, accent = '0 0.85 1') {
  return [
    rect(x, y, width, 82, '0.96 0.98 1'),
    strokeRect(x, y, width, 82, '0.82 0.88 0.95', 0.8),
    line(x, y + 80, x + width, y + 80, accent, 2),
    text(title, x + 14, y + 56, 9, 'F2', '0.38 0.45 0.55'),
    text(value, x + 14, y + 30, 22, 'F2', '0.03 0.05 0.12'),
    text(subtitle, x + 14, y + 14, 8, 'F1', '0.38 0.45 0.55')
  ].join('\n');
}

function logo(x, y) {
  return [
    rect(x, y, 66, 50, '0.02 0.03 0.09'),
    strokeRect(x, y, 66, 50, '0 0.85 1', 1.2),
    rect(x + 9, y + 9, 48, 32, '0.06 0.09 0.16'),
    text('NS', x + 17, y + 19, 20, 'F2', '0 1 0.62'),
    line(x + 10, y + 43, x + 56, y + 43, '0 0.85 1', 1.5),
    line(x + 10, y + 7, x + 56, y + 7, '0 0.85 1', 1.5)
  ].join('\n');
}

function tableRow(columns, x, y, widths, shaded = false) {
  const bg = shaded ? [rect(x, y - 5, widths.reduce((sum, width) => sum + width, 0), 21, '0.96 0.98 1')] : [];
  const values = columns.map((column, index) => {
    const offset = widths.slice(0, index).reduce((sum, width) => sum + width, 0);
    return text(column, x + offset + 6, y, 8.5, 'F1', '0.12 0.16 0.24');
  });

  return [...bg, ...values, line(x, y - 8, x + widths.reduce((sum, width) => sum + width, 0), y - 8, '0.87 0.91 0.96', 0.5)].join('\n');
}

function createSecurityReportPdf(report, alerts = [], devices = []) {
  const maturity = report.maturity || 82;
  const risk = report.risk || 0;
  const date = new Date(report.createdAt || Date.now()).toLocaleString('pt-BR');

  const content = [
    rect(0, 700, 612, 92, '0.02 0.03 0.09'),
    logo(42, 720),
    text(report.companyName || 'Nano Security AI', 124, 754, 22, 'F2', '1 1 1'),
    text(`Relatorio executivo de seguranca - ${report.clientName || 'Cliente Demo'}`, 124, 732, 11, 'F1', '0.79 0.84 0.91'),
    text(`Emitido em ${date}`, 124, 714, 9, 'F1', '0.58 0.65 0.75'),
    rect(470, 724, 84, 28, '0 0.85 1'),
    text('SOC AI', 490, 733, 12, 'F2', '0.02 0.03 0.09'),

    text('Resumo executivo', 42, 660, 17, 'F2', '0.03 0.05 0.12'),
    text(report.summary || 'Monitoramento concluido com sucesso.', 42, 638, 10.5, 'F1', '0.20 0.25 0.33'),
    text(report.recommendation || 'Manter monitoramento continuo e revisao de acessos criticos.', 42, 620, 10.5, 'F1', '0.20 0.25 0.33'),

    card('Maturidade', `${maturity}/100`, 'Score executivo', 42, 500, 155, '0 1 0.62'),
    card('Risco medio', `${risk}%`, risk >= 70 ? 'Atencao imediata' : 'Controlado', 224, 500, 155, risk >= 70 ? '0.94 0.27 0.27' : '0 0.85 1'),
    card('Ativos', `${devices.length}`, 'Dispositivos monitorados', 406, 500, 155, '0.98 0.80 0.08'),

    text('Prioridades recomendadas', 42, 460, 15, 'F2', '0.03 0.05 0.12'),
    text('1. Manter MFA nos acessos administrativos e portarias digitais.', 58, 438, 10, 'F1', '0.20 0.25 0.33'),
    text('2. Revisar dispositivos em quarentena ou com risco acima de 70.', 58, 420, 10, 'F1', '0.20 0.25 0.33'),
    text('3. Acompanhar alertas recorrentes em reunioes operacionais.', 58, 402, 10, 'F1', '0.20 0.25 0.33'),

    text('Alertas recentes', 42, 364, 15, 'F2', '0.03 0.05 0.12'),
    rect(42, 337, 520, 22, '0.02 0.03 0.09'),
    text('Evento', 48, 345, 8.5, 'F2', '1 1 1'),
    text('Origem', 232, 345, 8.5, 'F2', '1 1 1'),
    text('Risco', 378, 345, 8.5, 'F2', '1 1 1'),
    text('Status', 456, 345, 8.5, 'F2', '1 1 1'),
    ...alerts.slice(0, 5).map((alert, index) => tableRow(
      [alert.event, alert.origin, alert.risk, alert.status],
      42,
      316 - (index * 25),
      [184, 146, 78, 112],
      index % 2 === 0
    )),

    text('Dispositivos monitorados', 42, 168, 15, 'F2', '0.03 0.05 0.12'),
    rect(42, 141, 520, 22, '0.02 0.03 0.09'),
    text('Dispositivo', 48, 149, 8.5, 'F2', '1 1 1'),
    text('Tipo', 232, 149, 8.5, 'F2', '1 1 1'),
    text('Status', 378, 149, 8.5, 'F2', '1 1 1'),
    text('Risco', 456, 149, 8.5, 'F2', '1 1 1'),
    ...devices.slice(0, 4).map((device, index) => tableRow(
      [device.name, device.type, device.status, String(device.risk)],
      42,
      120 - (index * 23),
      [184, 146, 78, 112],
      index % 2 === 0
    )),

    rect(0, 0, 612, 34, '0.02 0.03 0.09'),
    text('Nano Security AI - SOC inteligente com IA, automacao e alertas executivos.', 42, 17, 8.5, 'F1', '0.79 0.84 0.91'),
    text('Criado por Anicely Cruz', 430, 17, 8.5, 'F2', '0 1 0.62')
  ].join('\n');

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`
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

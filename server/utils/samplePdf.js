const fs = require('fs');
const path = require('path');

/**
 * Build a minimal valid single-page PDF file containing ASCII text lines
 * so seeded sample PDF materials open cleanly in any PDF viewer.
 */
function buildSamplePdfBuffer(title, lines) {
  const escapePdfText = (text) =>
    String(text)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[()\\]/g, '\\$&');

  const textOps = [
    'BT',
    '/F1 16 Tf',
    '50 760 Td',
    `(${escapePdfText(title)}) Tj`,
    '/F1 11 Tf',
    '0 -28 Td',
  ];

  lines.forEach((line, idx) => {
    if (idx > 0) textOps.push('0 -18 Td');
    textOps.push(`(${escapePdfText(line)}) Tj`);
  });
  textOps.push('ET');

  const streamContent = textOps.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

function ensureSamplePdfFile(fileName, title, lines) {
  const dir = path.join(__dirname, '..', 'uploads', 'materials');
  fs.mkdirSync(dir, { recursive: true });
  const targetPath = path.join(dir, fileName);
  fs.writeFileSync(targetPath, buildSamplePdfBuffer(title, lines));
  return `/uploads/materials/${fileName}`;
}

module.exports = { ensureSamplePdfFile };

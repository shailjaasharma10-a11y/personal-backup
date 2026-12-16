/* Builds an uncompressed, text-extractable PDF used as the sample policy
   on the "Upload your policy" screen. Uncompressed on purpose so the
   in-browser parser has a guaranteed-good file to demonstrate against. */
const fs = require('fs');
const path = require('path');

const LINES = [
  ['ACME CORP - EMPLOYEE RECOGNITION POLICY', 16, 1],
  ['Effective 1 April 2026 | Version 3.1 | People Operations', 9, 0],
  ['', 10, 0],
  ['1. PURPOSE', 12, 1],
  ['This policy sets out how Acme Corp recognises and rewards its employees,', 10, 0],
  ['what each award is worth, and who may approve it.', 10, 0],
  ['', 10, 0],
  ['2. AWARD TYPES AND VALUES', 12, 1],
  ['Spot Award - INR 3,000', 10, 0],
  ['Employee of the Month - INR 15,000', 10, 0],
  ['Long Service Award - INR 25,000', 10, 0],
  ['Kudos - no monetary value', 10, 0],
  ['', 10, 0],
  ['3. APPROVAL', 12, 1],
  ['Any award above INR 5,000 requires HR owner approval before it is issued.', 10, 0],
  ['Managers may grant up to 4 awards per quarter without further sign-off.', 10, 0],
  ['', 10, 0],
  ['4. BUDGET', 12, 1],
  ['The company-wide quarterly budget is INR 15,00,000.', 10, 0],
  ['The Engineering quarterly budget is INR 7,00,000.', 10, 0],
  ['Unspent budget does not carry over and lapses at quarter end.', 10, 0],
  ['', 10, 0],
  ['5. ELIGIBILITY', 12, 1],
  ['Employees are eligible after 6 months of continuous service.', 10, 0],
  ['Employees serving notice are not eligible to receive an award.', 10, 0],
  ['', 10, 0],
  ['6. NOMINATIONS', 12, 1],
  ['Employee of the Month runs monthly. Nominations close on the 25th.', 10, 0],
  ['', 10, 0],
  ['7. POINTS', 12, 1],
  ['1 point equals INR 1. Points expire after 12 months.', 10, 0],
];

const esc = s => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

let y = 780;
let content = 'BT\n';
for (const [text, size, bold] of LINES) {
  if (text) {
    content += `/F${bold ? 2 : 1} ${size} Tf\n1 0 0 1 60 ${y} Tm\n(${esc(text)}) Tj\n`;
  }
  y -= size + 8;
}
content += 'ET\n';

const objs = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] ' +
    '/Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
  `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}endstream`,
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
];

let pdf = '%PDF-1.4\n';
const offsets = [];
objs.forEach((body, i) => {
  offsets.push(Buffer.byteLength(pdf, 'latin1'));
  pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
});

const xrefAt = Buffer.byteLength(pdf, 'latin1');
pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
offsets.forEach(o => { pdf += String(o).padStart(10, '0') + ' 00000 n \n'; });
pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;

const out = path.join(__dirname, 'recognition-live', 'sample-recognition-policy.pdf');
fs.writeFileSync(out, Buffer.from(pdf, 'latin1'));
console.log('wrote', out, Buffer.byteLength(pdf, 'latin1'), 'bytes');

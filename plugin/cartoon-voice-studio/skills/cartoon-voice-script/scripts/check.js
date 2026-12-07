#!/usr/bin/env node
// parser.js holo extension/parser.js er copy; format bodlale duitai update korte hobe.
const fs = require('fs');
const path = require('path');
const { parseScript } = require(path.join(__dirname, 'parser.js'));

const file = process.argv[2];
if (!file) { console.error('Usage: node check.js <script.txt>'); process.exit(2); }

const { title, lines, errors } = parseScript(fs.readFileSync(file, 'utf8'));
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const words = (text) => text.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
const total = lines.reduce((sum, l) => sum + words(l.text), 0);
const voices = new Map(lines.map((l) => [l.name, l.voice]));

// Protiti dialog: mood + expression tag thakbe, kotha-y kono biramchinno thakbe na.
const problems = [];
let inScript = false;
fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((raw, i) => {
  const row = raw.trim();
  if (/^@script$/i.test(row)) { inScript = true; return; }
  if (/^@cast$/i.test(row)) { inScript = false; return; }
  if (!inScript || !row || row.startsWith('#') || row.startsWith('//')) return;
  const [, mood, text] = row.match(/^[^:(]+?\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/);
  const no = `Line ${i + 1}`;
  if (!mood?.trim()) problems.push(`${no}: (mood) nei`);
  if (!/<[^<>]+>/.test(text)) problems.push(`${no}: <expression> tag nei`);
  const marks = text.replace(/<[^<>]*>/g, ' ').match(/[\p{P}\p{S}]/gu);
  if (marks) problems.push(`${no}: biramchinno ache: ${[...new Set(marks)].join(' ')}`);
});
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

console.log(`OK: ${title}`);
console.log(`Lines (requests): ${lines.length}`);
console.log(`Words: ${total} (~${(total / 130).toFixed(1)} min)`);
console.log(`Cast: ${[...voices].map(([n, v]) => `${n}=${v}`).join(', ')}`);

if (new Set(voices.values()).size < voices.size) console.log('Warning: ekoi voice ekadhik character-e');
lines.forEach((l, i) => {
  if (!/ Grouped$/.test(title) && words(l.text) > 40) console.log(`Warning: dialog ${i + 1} onek boro (${words(l.text)} words)`);
});

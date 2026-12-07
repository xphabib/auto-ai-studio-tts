#!/usr/bin/env node
// Main script theke voice generation er group file banay: ek character er kotha ek line e.
const fs = require('fs');
const path = require('path');
const { parseScript, safeName } = require(path.join(__dirname, 'parser.js'));

const MAX_WORDS = 150; // er beshi hole oi character er porer bhag
const MOOD = 'natural storytelling with the feeling changing at each part';

const file = process.argv[2];
if (!file) { console.error('Usage: node group.js <main-script.txt>'); process.exit(2); }

const source = fs.readFileSync(file, 'utf8');
const { title, lines, errors } = parseScript(source);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const words = (text) => text.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
const chunks = [];
const open = new Map(); // character -> cholti bhag
lines.forEach((line, i) => {
  let chunk = open.get(line.name);
  if (!chunk || chunk.words + words(line.text) > MAX_WORDS) {
    chunk = { name: line.name, words: 0, parts: [], numbers: [] };
    chunks.push(chunk);
    open.set(line.name, chunk);
  }
  chunk.words += words(line.text);
  chunk.parts.push(line.text);
  chunk.numbers.push(i + 1);
});

// Eki character er bhag gulo pashapashi
const names = [...new Set(lines.map((l) => l.name))];
chunks.sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));

const where = [];
chunks.forEach((chunk, c) => {
  const audio = `${String(c + 1).padStart(3, '0')}_${safeName(chunk.name)}.wav`;
  chunk.numbers.forEach((n, part) => { where[n - 1] = `# ${n} = ${audio} part ${part + 1}`; });
});

const cast = source.split(/^\s*@script\s*$/im)[0]
  .split(/\r?\n/)
  .filter((row) => row.includes('=') && !/^\s*(#|\/\/)/.test(row));

const output = [
  `# title: ${title} Grouped`,
  '',
  '@cast',
  ...cast,
  '',
  '# Golpo r kromo (video edit er somoy), file er vitore part gulo <long pause> diye alada',
  ...where,
  '',
  '@script',
  ...chunks.map((c) => `${c.name} (${MOOD}): ${c.parts.join(' <long pause> ')}`),
  '',
].join('\n');

const target = file.replace(/(\.[^./\\]*)?$/, '-grouped.txt');
fs.writeFileSync(target, output);
console.log(`${target}\nRequests: ${lines.length} -> ${chunks.length}`);

// Script format:
//   # title: Golpo-r naam
//   @cast
//   Mina = Zephyr | cheerful little girl
//   @script
//   Mina (excited): <gasps> Dadu, dekho!
function parseScript(source) {
  const cast = new Map();
  const lines = [];
  const errors = [];
  let title = 'cartoon';
  let section = '';

  source.split(/\r?\n/).forEach((raw, i) => {
    const row = raw.trim();
    const no = i + 1;
    if (!row) return;

    const titleMatch = row.match(/^#\s*title\s*:\s*(.+)$/i);
    if (titleMatch) { title = titleMatch[1].trim(); return; }
    if (row.startsWith('#') || row.startsWith('//')) return;
    if (/^@cast$/i.test(row)) { section = 'cast'; return; }
    if (/^@script$/i.test(row)) { section = 'script'; return; }

    if (section === 'cast') {
      const m = row.match(/^([^=]+?)\s*=\s*([^|]+?)\s*(?:\|\s*(.*))?$/);
      if (!m) { errors.push(`Line ${no}: cast hobe "Naam = Voice | style"`); return; }
      cast.set(m[1], { voice: m[2], style: m[3] || '' });
    } else if (section === 'script') {
      const m = row.match(/^([^:(]+?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/);
      if (!m) { errors.push(`Line ${no}: dialog hobe "Naam (mood): kotha"`); return; }
      const [, name, mood, text] = m;
      const actor = cast.get(name);
      if (!actor) { errors.push(`Line ${no}: "${name}" @cast e nei`); return; }
      lines.push({
        name,
        voice: actor.voice,
        style: [actor.style, mood].filter(Boolean).join(', '),
        text,
      });
    } else {
      errors.push(`Line ${no}: age @cast ba @script din`);
    }
  });

  if (!lines.length && !errors.length) errors.push('Kono dialog paoa jay ni');
  return { title, lines, errors };
}

function safeName(value) {
  return value.replace(/[\\/:*?"<>|~\x00-\x1f]/g, '').replace(/^\.+|[. ]+$/g, '').trim().slice(0, 60) || 'file';
}

if (typeof module !== 'undefined') module.exports = { parseScript, safeName };

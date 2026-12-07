const el = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let stopped = false;
let tabId = null;

chrome.storage.local.get('script').then(({ script }) => { if (script) { el('script').value = script; preview(); } });

el('script').addEventListener('input', () => {
  chrome.storage.local.set({ script: el('script').value });
  el('from').value = 1;
  preview();
});

el('file').addEventListener('change', async () => {
  const file = el('file').files[0];
  if (!file) return;
  el('script').value = await file.text();
  el('script').dispatchEvent(new Event('input'));
});

function preview() {
  const parsed = parseScript(el('script').value);
  el('list').replaceChildren(...parsed.lines.map((l) => {
    const li = document.createElement('li');
    li.textContent = `${l.name} [${l.voice}]: ${l.text}`;
    return li;
  }));
  el('status').textContent = parsed.errors.join('\n') || `${parsed.lines.length} ta dialog ready`;
  return parsed;
}

async function findTab() {
  const tabs = await chrome.tabs.query({ url: 'https://aistudio.google.com/*' });
  const tab = tabs.find((t) => t.url.includes('generate-speech') && t.active)
    || tabs.find((t) => t.url.includes('generate-speech'))
    || tabs.find((t) => t.active);
  if (!tab) throw new Error('Age https://aistudio.google.com/generate-speech khulun');
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'ping' });
  } catch {
    throw new Error('AI Studio tab ta ekbar reload korun, tarpor abar chalan');
  }
  return tab.id;
}

el('start').addEventListener('click', async () => {
  const { title, lines, errors } = preview();
  if (errors.length) return;

  stopped = false;
  el('start').disabled = true;
  el('stop').disabled = false;
  el('script').disabled = true;
  el('file').disabled = true;
  const items = el('list').children;
  const first = Math.max(1, Number(el('from').value) || 1) - 1;
  let current = first;

  try {
    tabId = await findTab();
    for (; current < lines.length && !stopped; current++) {
      const line = lines[current];
      items[current].className = 'run';
      items[current].scrollIntoView({ block: 'nearest' });
      el('status').textContent = `${current + 1}/${lines.length} generate hocche...`;

      const res = await chrome.tabs.sendMessage(tabId, { type: 'generate', line });
      if (!res?.ok) throw new Error(res?.error || 'AI Studio theke kono uttor nei');

      const number = String(current + 1).padStart(3, '0');
      await chrome.downloads.download({
        url: res.audio,
        filename: `${safeName(title)}/${number}_${safeName(line.name)}.wav`,
        conflictAction: 'uniquify',
        saveAs: false,
      });
      items[current].className = 'done';
      el('from').value = current + 2;

      if (current < lines.length - 1 && !stopped) await sleep((Number(el('delay').value) || 0) * 1000);
    }
    el('status').textContent = stopped ? 'Thamano hoyeche' : `Shesh! Downloads/${safeName(title)} folder dekhun`;
  } catch (e) {
    if (items[current]) items[current].className = 'fail';
    el('status').textContent = stopped ? 'Thamano hoyeche' : `Line ${current + 1}: ${e.message}`;
  } finally {
    el('start').disabled = false;
    el('stop').disabled = true;
    el('script').disabled = false;
    el('file').disabled = false;
  }
});

el('stop').addEventListener('click', () => {
  stopped = true;
  el('status').textContent = 'Thamchi...';
  if (tabId) chrome.tabs.sendMessage(tabId, { type: 'cancel' }).catch(() => {});
});

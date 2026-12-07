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
  el('list').replaceChildren(...parsed.lines.map((l, i) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.textContent = '▶ Run';
    button.className = 'one';
    button.addEventListener('click', () => runLines(i, i + 1));
    li.append(button, ` ${l.name} [${l.voice}]: ${l.text}`);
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
  const pong = await chrome.tabs.sendMessage(tab.id, { type: 'ping' }).catch(() => null);
  if (pong?.protocol !== 2) {
    throw new Error('Extension reload korun, tarpor AI Studio tab reload kore abar chalan');
  }
  return tab.id;
}

// Chrome-er download list theke dekhe file nemeche kina.
async function waitForDownload(since) {
  for (let i = 0; i < 80; i++) {
    const items = await chrome.downloads.search({ startedAfter: since, orderBy: ['-startTime'] });
    const item = items.find((d) => /\.wav$/i.test(d.filename) && d.state === 'complete');
    if (item) return item.filename;
    await sleep(250);
  }
  throw new Error('Download shuru hoyni. Chrome-e "multiple downloads" Allow korun');
}

function setBusy(busy) {
  el('start').disabled = busy;
  el('stop').disabled = !busy;
  el('script').disabled = busy;
  el('file').disabled = busy;
  for (const li of el('list').children) li.querySelector('button').disabled = busy;
}

el('start').addEventListener('click', () => {
  runLines(Math.max(1, Number(el('from').value) || 1) - 1);
});

// end na dile first theke shesh porjonto; ekta line er jonno end = first + 1
async function runLines(first, end) {
  // preview() abar daki na, tahole ager ✅ chinho muche jeto
  const { title, lines, errors } = parseScript(el('script').value);
  if (errors.length) return;
  const single = end !== undefined;
  const last = single ? end : lines.length;

  stopped = false;
  setBusy(true);
  const items = el('list').children;
  let current = first;
  let unnamed = 0;

  try {
    tabId = await findTab();
    for (; current < last && !stopped; current++) {
      const line = lines[current];
      items[current].className = 'run';
      items[current].scrollIntoView({ block: 'nearest' });
      el('status').textContent = `${current + 1}/${lines.length} generate hocche...`;

      const folder = safeName(title);
      const number = String(current + 1).padStart(3, '0');
      await chrome.storage.session.set({ pending: `${folder}/${number}_${safeName(line.name)}.wav` });
      const since = new Date().toISOString();
      const res = await chrome.tabs.sendMessage(tabId, { type: 'generate', line });
      if (!res?.ok) throw new Error(res?.error || 'AI Studio theke kono uttor nei');

      const saved = await waitForDownload(since);
      if (!saved.replace(/\\/g, '/').includes(`/${folder}/${number}_`)) unnamed++;
      items[current].className = 'done';
      if (!single) el('from').value = current + 2;

      if (current < last - 1 && !stopped) await sleep((Number(el('delay').value) || 0) * 1000);
    }
    el('status').textContent = stopped ? 'Thamano hoyeche'
      : `${single ? `Line ${first + 1} shesh` : 'Shesh'}! Downloads/${safeName(title)} folder dekhun`;
    if (unnamed) el('status').textContent += `\n${unnamed} ta file-er naam bodlano jay ni (Downloads-e "Generated Audio...")`;
  } catch (e) {
    if (items[current]) items[current].className = 'fail';
    el('status').textContent = stopped ? 'Thamano hoyeche' : `Line ${current + 1}: ${e.message}`;
  } finally {
    chrome.storage.session.remove('pending');
    setBusy(false);
  }
}

el('stop').addEventListener('click', () => {
  stopped = true;
  el('status').textContent = 'Thamchi...';
  if (tabId) chrome.tabs.sendMessage(tabId, { type: 'cancel' }).catch(() => {});
});

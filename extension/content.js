// AI Studio TTS page ke chalay. AI Studio-r UI bodlale shudhu ei file-er selector bodlate hobe.
(() => {
  const SEL = {
    block: 'ms-speech-block',
    text: 'ms-speech-block textarea',
    voiceChip: 'ms-speech-block button.voice-chip',
    voiceLabel: 'ms-speech-block .voice-chip-label',
    voiceSearch: 'input[aria-label="Search voices"]',
    voiceCard: 'button.voice-card-content',
    closePanel: 'button[aria-label="Close panel"]',
    styleChip: 'ms-speech-block ms-voice-style-dropdown button',
    styleText: 'textarea.daikon-custom-style-textarea',
    backdrop: '.cdk-overlay-backdrop',
    run: 'ms-run-button button',
    audio: 'audio[src^="data:audio"]',
  };

  const MIN_AUDIO_CHARS = 20000; // faka/adha placeholder 700-2700 char; 1 sec audio ~64000
  const STABLE_MS = 4000;
  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let cancelled = false;

  async function waitFor(get, what, timeout = 15000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      if (cancelled) throw new Error('Stopped');
      const found = get();
      if (found) return found;
      await sleep(250);
    }
    throw new Error(`Pawa jay ni: ${what}`);
  }

  // Angular jeno value ta dhorte pare, tai native setter + input event.
  function setValue(el, value) {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
    Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  async function ensureEditor() {
    if (!$(SEL.block)) {
      const create = [...document.querySelectorAll('button, [role="button"]')]
        .find((b) => b.innerText.includes('Create new dialog'));
      create?.click();
      await waitFor(() => $(SEL.block), 'speech block (AI Studio-r speech page khulun)');
    }
    if (document.querySelectorAll(SEL.block).length > 1) {
      throw new Error('Ekadhik speech block ache. AI Studio-te "+" (New chat) chepe abar chalan.');
    }
  }

  async function selectVoice(voice) {
    const wanted = voice.toLowerCase();
    const current = () => $(SEL.voiceLabel)?.textContent.split(' - ').pop().trim().toLowerCase();
    if (current() === wanted) return;

    $(SEL.voiceChip).click();
    const search = await waitFor(() => $(SEL.voiceSearch), 'voice search box');
    setValue(search, voice);
    try {
      const card = await waitFor(
        () => [...document.querySelectorAll(SEL.voiceCard)]
          .find((c) => c.getAttribute('aria-label')?.toLowerCase() === wanted),
        `"${voice}" voice`,
      );
      card.click();
      await waitFor(() => current() === wanted, `"${voice}" voice select`);
    } finally {
      $(SEL.closePanel)?.click();
    }
    await waitFor(() => !$(SEL.voiceSearch), 'voice panel bondho howa');
  }

  async function setStyle(style) {
    $(SEL.styleChip).click();
    const box = await waitFor(() => $(SEL.styleText), 'style box');
    setValue(box, style);
    await sleep(300);
    box.dispatchEvent(new Event('blur'));
    $(SEL.backdrop)?.click();
    await waitFor(() => !$(SEL.styleText), 'style menu bondho howa');
  }

  async function generate({ voice, style, text }) {
    cancelled = false;
    await ensureEditor();
    await selectVoice(voice);
    await setStyle(style);
    setValue($(SEL.text), text);
    await sleep(500);

    const old = new Set([...document.querySelectorAll(SEL.audio)].map((a) => a.src));
    const run = await waitFor(() => {
      const b = $(SEL.run);
      return b && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && /Run/.test(b.innerText) && b;
    }, 'Run button');
    run.click();

    // Shurute AI Studio ekta faka WAV boshay, ar audio boro hote thakte pare.
    // Tai Run button idle ar audio STABLE_MS dhore na bodlano porjonto opekkha.
    let last = '';
    let since = 0;
    return waitFor(() => {
      const error = [...document.querySelectorAll('.mat-mdc-snack-bar-label, ms-toast, [role="alert"]')]
        .map((e) => e.innerText.trim())
        .find((t) => /quota|rate limit|failed|error|permission/i.test(t));
      if (error) throw new Error(`AI Studio: ${error}`);
      const src = [...document.querySelectorAll(SEL.audio)]
        .map((a) => a.src)
        .find((s) => !old.has(s) && s.length > MIN_AUDIO_CHARS);
      if (!src || src !== last || !/Run/.test($(SEL.run)?.innerText)) {
        last = src;
        since = Date.now();
        return null;
      }
      return Date.now() - since >= STABLE_MS && src;
    }, 'audio (quota shesh kina dekhun)', 180000);
  }

  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (msg.type === 'ping') { reply({ ok: true }); return; }
    if (msg.type === 'cancel') { cancelled = true; reply({ ok: true }); return; }
    if (msg.type !== 'generate') return;
    generate(msg.line)
      .then((audio) => reply({ ok: true, audio }))
      .catch((e) => reply({ ok: false, error: e.message }));
    return true; // reply pore ashbe
  });
})();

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
    download: 'button[aria-label="Download"]',
  };

  const AFTER_RUN_MS = 2000; // Run button thamar koto pore download
  const PROTOCOL = 2; // side panel er sathe milte hobe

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

  function isIdle() {
    const b = $(SEL.run);
    return !!b && !b.disabled && b.getAttribute('aria-disabled') !== 'true'
      && /Run/.test(b.innerText) && !/Stop/.test(b.innerText);
  }

  const alerts = () => [...document.querySelectorAll('.mat-mdc-snack-bar-label, ms-toast, [role="alert"]')];

  // Run chapar age je error popup chilo, seta dhora hobe na.
  function checkError(old) {
    const error = alerts()
      .filter((e) => !old.has(e))
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .find((t) => /quota|rate limit|failed|error|permission/i.test(t));
    if (error) throw new Error(`AI Studio: ${error}`);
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

    const run = await waitFor(() => isIdle() && $(SEL.run), 'Run button');
    const old = new Set(alerts());
    run.click();

    // Button ghurte shuru korle "Stop" dekhay; ghora thamle generation shesh.
    await waitFor(() => { checkError(old); return /Stop/.test($(SEL.run)?.innerText); }, 'generation shuru howa', 20000);
    await waitFor(() => { checkError(old); return isIdle(); }, 'generation shesh howa (quota dekhun)', 180000);

    await sleep(AFTER_RUN_MS);
    checkError(old);
    // AI Studio-r nijer download; background.js file-er naam bodle dey.
    (await waitFor(() => $(SEL.download), 'Download button')).click();
  }

  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (msg.type === 'ping') { reply({ ok: true, protocol: PROTOCOL }); return; }
    if (msg.type === 'cancel') { cancelled = true; reply({ ok: true }); return; }
    if (msg.type !== 'generate') return;
    generate(msg.line)
      .then(() => reply({ ok: true }))
      .catch((e) => reply({ ok: false, error: e.message }));
    return true; // reply pore ashbe
  });
})();

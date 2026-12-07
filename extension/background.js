chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

// AI Studio-r download-e side panel-er thik kora naam boshay.
// "pending" sudhu generate cholar somoy thake, tai onno download-e hat pore na.
chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
  chrome.storage.session.get('pending').then(async ({ pending }) => {
    const audio = /\.wav$/i.test(item.filename) || item.mime?.startsWith('audio/');
    if (!pending || !audio) { suggest(); return; }
    await chrome.storage.session.remove('pending');
    suggest({ filename: pending, conflictAction: 'uniquify' });
  }).catch(() => suggest());
  return true; // suggest pore daka hobe
});

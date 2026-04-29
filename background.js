const CHECK_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
  `<circle cx="16" cy="16" r="16" fill="#dc2626"/>` +
  `<path d="M8.5 16.5l5 5 10-10" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
  `</svg>`
);
const CHECK_ICON = `data:image/svg+xml,${CHECK_SVG}`;

function isTrackable(url) {
  if (!url) return false;
  return !url.startsWith('chrome://') &&
    !url.startsWith('chrome-extension://') &&
    !url.startsWith('edge://') &&
    !url.startsWith('about:') &&
    !url.startsWith('devtools://');
}

function normalizeUrl(url) {
  try {
    const u = new URL(url);
    return u.hostname + u.pathname.replace(/\/$/, '');
  } catch { return url; }
}

async function handleVisit(tabId, url) {
  if (!isTrackable(url)) return;

  const { enabled } = await chrome.storage.local.get('enabled');
  if (enabled === false) return;

  const { visitedUrls = {} } = await chrome.storage.local.get('visitedUrls');
  const key = normalizeUrl(url);
  if (!visitedUrls[key]) {
    visitedUrls[key] = Date.now();
    await chrome.storage.local.set({ visitedUrls });
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (icon) => {
        document.querySelectorAll('link[rel*="icon"]').forEach(el => el.remove());
        const link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/svg+xml';
        link.href = icon;
        document.head.appendChild(link);
      },
      args: [CHECK_ICON]
    });
  } catch {}
}

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  const tab = await chrome.tabs.get(tabId);
  if (tab.status === 'complete') {
    await handleVisit(tabId, tab.url);
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.active) return;
  await handleVisit(tabId, tab.url);
});

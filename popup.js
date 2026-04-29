const toggle = document.getElementById('mainToggle');
const statusText = document.getElementById('statusText');
const visitedCountEl = document.getElementById('visitedCount');
const todayCountEl = document.getElementById('todayCount');
const clearBtn = document.getElementById('clearBtn');

function isToday(ts) {
  const d = new Date(ts), now = new Date();
  return d.toDateString() === now.toDateString();
}

async function loadState() {
  const { enabled, visitedUrls = {} } = await chrome.storage.local.get(['enabled', 'visitedUrls']);
  const on = enabled !== false;
  toggle.checked = on;
  statusText.textContent = on ? 'Aktif' : 'Pasif';

  const timestamps = Object.values(visitedUrls);
  visitedCountEl.textContent = timestamps.length;
  todayCountEl.textContent = timestamps.filter(isToday).length;
}

toggle.addEventListener('change', async () => {
  const on = toggle.checked;
  statusText.textContent = on ? 'Aktif' : 'Pasif';
  await chrome.storage.local.set({ enabled: on });
});

clearBtn.addEventListener('click', async () => {
  await chrome.storage.local.set({ visitedUrls: {} });
  visitedCountEl.textContent = '0';
  todayCountEl.textContent = '0';
  clearBtn.textContent = 'Temizlendi ✓';
  setTimeout(() => { clearBtn.textContent = 'Geçmişi Temizle'; }, 1800);
});

loadState();

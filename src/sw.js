/*
 * sw.js — opens the website without a connection.
 *
 * vite.config.js writes this file to dist/sw.js for the website build only
 * (never the Android app), filling in the list of this version's own files
 * and a version made from their contents. Any change to the site changes the
 * version, so every deploy is picked up.
 *
 * What it may touch, and nothing else:
 *   - only the files listed in FILES, all from this site;
 *   - records, settings and profiles live in localStorage, which a service
 *     worker cannot even read; exports and backups never pass through here.
 *
 * Online, the page itself always comes from the network, so a new version is
 * used straight away. The new files wait until the old version's tabs are
 * closed, so an open tab never loses the files it still needs.
 */
const PREFIX = 'workroaster-files-';
const CACHE = PREFIX + '__VERSION__';
const FILES = __FILES__;
const SLOW_MS = 4000; // a connection this slow counts as offline when a saved copy exists
let slowUntil = 0; // …and for the next half a minute, so the wait happens once per opening

self.addEventListener('install', (event) => {
  // 'no-cache' checks each file with the server, so a bad copy in the
  // browser's own cache is never saved. One failure cancels the install.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'no-cache' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

const saved = (path) => caches.open(CACHE).then((cache) => cache.match(path, { ignoreVary: true }));

/** Newest from the network; the saved copy if offline, failing or very slow. */
async function networkFirst(request, path) {
  if (Date.now() < slowUntil) {
    const copy = await saved(path);
    if (copy) return copy;
  }
  const fromNetwork = fetch(request);
  fromNetwork.catch(() => {}); // handled below, even when the timer wins
  const slow = new Promise((done) => setTimeout(done, SLOW_MS, null));
  try {
    const response = await Promise.race([fromNetwork, slow]);
    if (response && response.status < 500) return response;
    if (!response) slowUntil = Date.now() + 30000;
  } catch { /* offline */ }
  return (await saved(path)) || fromNetwork;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.cache === 'reload' || request.cache === 'no-store') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // The site is a single page, always at "/".
  if (request.mode === 'navigate') {
    if (url.pathname === '/') event.respondWith(networkFirst(request, '/'));
    return;
  }
  if (url.search || !FILES.includes(url.pathname)) return;
  // Built files have their contents in their name: the saved copy is the file.
  if (url.pathname.startsWith('/assets/')) event.respondWith(saved(url.pathname).then((hit) => hit || fetch(request)));
  else event.respondWith(networkFirst(request, url.pathname));
});

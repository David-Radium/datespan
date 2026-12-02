// Offline provoz DateSpan: po prvním otevření funguje i bez internetu.
// Při každé nové verzi aplikace se mění VERZE (dělá build.ps1), telefon si pak stáhne novou.
const VERZE = 'datespan-202612021632';
const SOUBORY = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERZE).then(c => c.addAll(SOUBORY)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERZE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});

// Nejdřív zkusí síť (aby byla vždy nejnovější verze), bez internetu vezme uloženou kopii.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        const kopie = r.clone();
        caches.open(VERZE).then(c => c.put(e.request, kopie));
      }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});

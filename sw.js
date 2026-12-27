/* Keeps the whole window on the iPad so it opens without a connection. */
const NAME = 'nativity-window-b4c1429c19';
const FILES = [
  './',
  'app.js',
  'hits.js',
  'index.html',
  'manifest.webmanifest',
  'scripture.js',
  'style.css',
  'art/land-bloom.webp',
  'art/land-glass.jpg',
  'art/land-glow.webp',
  'art/land-lead.webp',
  'art/land-still.jpg',
  'art/port-bloom.webp',
  'art/port-glass.jpg',
  'art/port-glow.webp',
  'art/port-lead.webp',
  'art/port-still.jpg',
  'fonts/cinzel-latin-500-normal.woff2',
  'fonts/eb-garamond-latin-500-italic.woff2',
  'fonts/eb-garamond-latin-500-normal.woff2',
  'fonts/eb-garamond-latin-600-normal.woff2',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png'
];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nativity-window-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(async c => await c.match(e.request, {ignoreSearch: true}) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});

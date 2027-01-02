/* Version the whole offline game together, including unplayed voice clips. */
'use strict';

importScripts('./voice_manifest.js');
const CACHE_NAME = 'hold-and-hustle-v10.0.0-r3';
const CORE_ASSETS = [
  './encore.css', './bosses.js', './comedy.js', './trials.css', './challenges.js', './access.js', './access.css',
  './edition.css', './LilitaOne-Regular.ttf', './art/cover.webp', './art/cast.webp',
  ...Array.from({length:13}, (_,i) => './art/scene' + (i+1) + '.webp'),
  './', './index.html', './style.css', './runs.css', './data.js',
  './voice_manifest.js', './art.js', './audio.js', './runs.js', './expansion.js', './signatures.js', './combat.js',
  './engine.js', './main.js', './manifest.webmanifest', './icons/icon-192.png',
  './icons/icon-512.png', './icons/icon-512-maskable.png', './icons/apple-touch-icon.png',
  ...new Set(Object.values(self.HH_VOICE_MANIFEST.byKey))
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(k => k.startsWith('hold-and-hustle-v') && k !== CACHE_NAME)
    .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function serve(request) {
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(request.url, { ignoreSearch: true });
  if (!response) return fetch(request);
  // Some mobile HTMLAudio implementations require a byte-range response.
  const range = request.headers.get('Range');
  if (!range || !request.url.endsWith('.mp3')) return response;
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) return response;
  const blob = await response.blob();
  const first = Number(match[1]);
  const last = match[2] ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1;
  if (first > last) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + blob.size } });
  return new Response(blob.slice(first, last + 1), { status: 206, headers: {
    'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes',
    'Content-Length': String(last - first + 1),
    'Content-Range': 'bytes ' + first + '-' + last + '/' + blob.size
  }});
}
self.addEventListener('fetch', event => {
  if (event.request.method === 'GET' && event.request.url.startsWith(self.registration.scope)) {
    event.respondWith(serve(event.request));
  }
});

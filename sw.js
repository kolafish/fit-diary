'use strict';

// Bump the version whenever bundled content changes. Old tabs keep their
// complete release until the new worker can activate.
const scope = self.registration.scope;
const prefix = 'fit-diary:' + scope + ':';
const version = prefix + 'v1';
const routines = [
  'dumbbell-thruster', 'standing-goalpost', 'standing-lateral-raise',
  'standing-overhead-extension', 'standing-shoulder-rotation',
  'seated-cross-crunch', 'seated-double-knee-lift', 'seated-knee-press', 'seated-open-tuck',
  'seated-scapula-stretch', 'seated-neck-stretch', 'seated-hand-foot-stretch'
];
const assets = [
  './', 'style.css', 'app.js', 'back.js', 'chair.js', 'knee.js', 'records.js', 'manifest.webmanifest',
  'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png',
  ...['back', 'core', 'hero', 'knee', 'stretch', 'upper'].map(id => `assets/photos/${id}.webp`),
  ...['brace', 'scapula', 'thoracic', 'wall-slide'].map(id => `assets/back/${id}.svg`),
  ...['curl', 'glutes', 'heels', 'lateral', 'march', 'pelvis', 'press'].map(id => `assets/chair/${id}.svg`),
  ...['band-side-step', 'box-squat', 'heel-raise', 'quad-set', 'side-hip-abduction',
    'single-leg-balance', 'single-leg-hinge', 'step-up', 'straight-leg-raise'].map(id => `assets/knee/${id}.svg`),
  ...routines.flatMap(id => [`assets/routines/${id}.svg`, `assets/routines/${id}.mp4`])
];
const urls = new Set(assets.map(path => new URL(path, scope).href));
const types = {
  html: ['text/html'], css: ['text/css'], js: ['text/javascript', 'application/javascript'],
  webmanifest: ['application/manifest+json', 'application/json'],
  svg: ['image/svg+xml'], png: ['image/png'], webp: ['image/webp'], mp4: ['video/mp4']
};

async function precache() {
  const cache = await caches.open(version);
  await Promise.all([...urls].map(async url => {
    const response = await fetch(url, {mode: 'same-origin', redirect: 'error', cache: 'reload'});
    const type = (response.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    const extension = url === scope ? 'html' : url.split('.').pop();
    if (response.status !== 200 || response.type !== 'basic' || response.url !== url ||
        /private|no-store/i.test(response.headers.get('Cache-Control')) ||
        /cookie|authorization/i.test(response.headers.get('Vary')) ||
        !types[extension].includes(type) ||
        (type === 'text/html' && !(await response.clone().text()).includes('<script defer src="app.js">'))) {
      throw new Error('Cannot cache ' + url);
    }
    await cache.put(url, response);
  }));
}

self.addEventListener('install', event => event.waitUntil(precache()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key)));
  await self.clients.claim();
})()));

// Safari probes MP4s with a small byte range before requesting playback data.
async function videoRange(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
  if (!match || (!match[1] && !match[2])) return response;
  const file = await response.blob();
  const size = file.size;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end) {
    return new Response(null, {status: 416, headers: {'Content-Range': `bytes */${size}`}});
  }
  return new Response(file.slice(start, end + 1), {status: 206, headers: {
    'Accept-Ranges': 'bytes', 'Content-Type': 'video/mp4',
    'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1)
  }});
}

async function serve(request, url) {
  const cache = await caches.open(version);
  const response = await cache.match(url);
  if (!response) return fetch(request);
  const range = request.headers.get('Range');
  return range && url.endsWith('.mp4') ? videoRange(response, range) : response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Authorization')) return;
  const path = request.url.split('#')[0];
  const url = path === scope + 'index.html' ? scope : path;
  if (urls.has(url)) event.respondWith(serve(request, url));
});

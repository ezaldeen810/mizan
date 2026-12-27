// ميزان: يفتح من الجهاز مباشرة، وكل ملفات الإصدار تنزل سوة قبل ما يتفعّل
const CACHE = 'mizan-v1';
const FB = 'https://www.gstatic.com/firebasejs/12.19.0/';
const CORE = ['./', './index.html', './config.js', './manifest.json', './icon.png',
  ...['arabic', 'latin'].flatMap(k => [400, 600, 700].map(w => `./font-${k}-${w}.woff2`)),
  ...['app', 'auth', 'firestore'].map(n => `${FB}firebase-${n}.js`)];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})));
  if (!self.registration.active) await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('mizan-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !u.href.startsWith(FB))) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE); // كاش ميزان فقط، حتى ما يختلط ويّا الدفتر
    const hit = await c.match(e.request.mode === 'navigate' ? './index.html' : e.request, {ignoreSearch: true});
    return hit || fetch(e.request);
  })());
});

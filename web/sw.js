// A small public shell survives slow or offline session restores.
// Private pages, documents, remote URLs, videos, models and audio are never put in Cache Storage.
const VERSION = 'v23-466eb06f',
  CACHE = 'gagadodo-shell-' + VERSION;
const paths = [
  '/',
  '/theme.css',
  '/motion.css',
  '/v19.css',
  '/v20.css',
  '/v21.css',
  '/v22.css',
  '/v23.css',
  '/js/ambience.v23.js',
  '/js/profile.v23.js',
  '/js/start.v23.js',
  '/js/core.js',
  '/js/archive.v23.js',
  '/js/workshop.v23.js',
  '/js/audio.js',
  '/js/person.v23.js',
  '/js/board.v23.js',
  '/js/frame.v23.js',
  '/js/signals.js',
  '/media/account.jpg',
  '/media/characters/wu-hero.webp',
  '/media/characters/guga-icon.webp',
  '/media/characters/guga-wall.webp',
  '/media/characters/creator.webp',
  '/media/placeholders/guga-thinking.webp',
  '/media/space.woff2',
  '/data/videos.json',
  '/data/inventions.json',
  '/data/film-notes.json',
  '/data/messages.json',
];
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      await self.skipWaiting();
      const c = await caches.open(CACHE);
      // Avoid saturating a weak connection with parallel revalidation.
      for (let i = 0; i < paths.length; i += 3) {
        const group = paths.slice(i, i + 3);
        await Promise.all(
          group.map(async (p) => {
            try {
              await c.add(new Request(p, { cache: p.startsWith('/media/') ? 'force-cache' : 'no-cache' }));
            } catch {
              await c.add(new Request(p, { cache: 'reload' }));
            }
          }),
        );
      }
    })(),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith('gagadodo-shell-') && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const req = event.request,
    u = new URL(req.url),
    p = u.pathname;
  if (req.method !== 'GET' || u.origin !== location.origin || req.headers.has('range')) return;
  const nav = req.mode === 'navigate' && p === '/';
  const data = /^\/data\/(videos|inventions|lab-i18n|titles|film-notes|messages)\.json$/.test(p);
  if (
    !nav &&
    !(p !== '/' && paths.includes(p)) &&
    !data &&
    !/^\/media\/(covers(-douyin)?|inventions|studio|views)\/[a-zA-Z0-9_-]+\.webp$/.test(p)
  )
    return;
  const cache = caches.open(CACHE).catch(() => null);
  const hit = cache.then((c) => c?.match(p)).catch(() => null);
  const net = async () => {
    const r = await fetch(req);
    if (r.status === 200 && !r.redirected && (!nav || r.headers.get('Content-Type')?.includes('text/html'))) {
      const c = await cache;
      if (c) await c.put(p, r.clone()).catch(() => {});
    }
    return r;
  };
  if (nav || data) {
    // The network gets a short head start. A late response refreshes the next visit.
    const result = net().catch(() => null);
    event.waitUntil(result.then(() => {}));
    event.respondWith(
      (async () => {
        const old = await hit;
        const fresh = old
          ? await Promise.race([result, new Promise((r) => setTimeout(r, nav ? 950 : 600))])
          : await result;
        return fresh?.ok ? fresh : old || fresh || Response.error();
      })(),
    );
  } else event.respondWith(hit.then((r) => r || net()));
});

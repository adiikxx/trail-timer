'use strict';
const PAGE = '__PAGE__', FILES = __FILES__, NAME = 'trail-timer-__VERSION__';
const fill = async () => {
  const box = await caches.open(NAME);
  await Promise.all(FILES.map(async f => {
    const have = await caches.match(f); if (have) return box.put(f, have);
    const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(`${f} answered ${r.status}`); return box.put(f, r);
  }));
};
const tidy = async () => { for (const k of await caches.keys()) if (k.startsWith('trail-timer-') && k !== NAME) await caches.delete(k); await clients.claim(); };
addEventListener('install', e => e.waitUntil(fill().then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(tidy()));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), home = new URL(registration.scope); if (r.method !== 'GET' || u.origin !== home.origin || !u.pathname.startsWith(home.pathname)) return;
  const name = u.pathname.slice(home.pathname.length), want = r.mode === 'navigate' && (name === '' || name === 'index.html') ? PAGE : FILES.includes(name) ? name : ''; if (want) e.respondWith(caches.match(want).then(hit => hit || fetch(r)));
});

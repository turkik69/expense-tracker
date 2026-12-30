const CACHE = "masroufi-v20261230-1";
const SHELL = ["./", "index.html", "app.css?v=20261230-1", "app.js?v=20261230-1", "manifest.webmanifest?v=20261230-1", "bank-logos.js?v=20261230-1", "icon-180.png?v=20261230-1", "icon-192.png?v=20261230-1", "icon-512.png?v=20261230-1", "icon-maskable-512.png?v=20261230-1", "favicon-64.png?v=20261230-1", "icon-symbol-512.png?v=20261230-1"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  const title = d.title || "مصروفي: عملية بنكية جديدة";
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || "وصلت عملية جديدة بانتظار مراجعتك",
    icon: "icon-192.png?v=20261230-1",
    badge: "icon-192.png?v=20261230-1",
    dir: "rtl",
    lang: "ar",
    tag: d.tag || "masroufi-bank",
    data: { url: d.url || "./?review=1" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || "./?review=1", self.location.href).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) {
      if (new URL(w.url).origin === self.location.origin) {
        await w.focus();
        w.postMessage({ type: target.includes("summary=1") ? "open-summary" : "open-review" });
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});

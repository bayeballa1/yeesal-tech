// YSL Commerce — fonctionnement hors ligne.
// Garde une copie de l'application sur l'appareil. Aucune donnée du commerçant ne passe ici :
// ses ventes, stocks et clients restent dans le stockage local du téléphone.
const VERSION = 'ysl-commerce-v1';
const FICHIERS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png',
  './apple-touch-icon.png', './fonts/inter.woff2', './fonts/bricolage-grotesque.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(cles => Promise.all(cles.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Réponse immédiate depuis la copie locale, puis mise à jour en arrière-plan quand internet est là.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const enCache = await cache.match(req, { ignoreSearch: true });
    const reseau = fetch(req).then(rep => {
      if (rep && rep.ok) cache.put(req, rep.clone());
      return rep;
    }).catch(() => enCache);
    return enCache || reseau;
  }));
});

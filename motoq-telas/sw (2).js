/* Service worker do APP MOTOQUEIRO (teste): guarda o app no aparelho para abrir sem internet.
   Sempre que o index.html mudar, aumente o número em CACHE para os aparelhos pegarem a versão nova. */
const CACHE = 'motoq-teste-v9';
const ARQUIVOS = ['./', './index.html', './config.js', './manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(ARQUIVOS.map(function (a) { return c.add(a).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   // chamadas ao Apps Script e fontes não passam pelo cache
  e.respondWith(caches.match(req).then(function (hit) {
    const rede = fetch(req).then(function (r) {
      if (r && r.ok) { const copia = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copia); }); }
      return r;
    }).catch(function () { return hit; });
    return hit || rede;
  }));
});

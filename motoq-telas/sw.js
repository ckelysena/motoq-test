// Guarda as telas no aparelho para o app abrir sem internet.
var CACHE = 'motoq-teste-v1';
var ARQUIVOS = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-apple.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.filter(function (n) { return n.indexOf('motoq-teste-') === 0 && n !== CACHE; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

// Responde com a cópia guardada e atualiza por trás; os dados (Apps Script) não passam por aqui.
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  var fonte = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !fonte)) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: !fonte }).then(function (guardado) {
      var rede = fetch(e.request, fonte ? {} : { cache: 'no-cache' }).then(function (r) {
        if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
        return r;
      });
      if (guardado) { e.waitUntil(rede.catch(function () {})); return guardado; }
      return rede;
    });
  }));
});

const CACHE = 'medicalfield-cliente-v2';
const ARQUIVOS = ['index.html', 'styles.css', 'app.js', 'api.js', 'banco.js', 'modelo.js', 'repositorio.js', 'conexao.js', 'sincronizacao.js', 'manifest.webmanifest', 'icon.svg'];
const base = new URL('./', self.location.href);
const permitidos = new Set(ARQUIVOS.map(a => new URL(a, base).href));
self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...permitidos])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', evento => {
  evento.waitUntil(Promise.all([
    caches.keys().then(chaves => Promise.all(chaves.filter(k => k.startsWith('medicalfield-cliente-') && k !== CACHE).map(k => caches.delete(k)))),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch', evento => {
  const req = evento.request;
  // Só a interface é armazenada em cache. Login e APIs clínicas seguem pela rede.
  if (req.method !== 'GET' || !permitidos.has(req.url)) return;
  evento.respondWith(caches.match(req).then(cache => cache || fetch(req)));
});

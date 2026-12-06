const VERSAO = '20261130.3';
const CACHE = `medicalfield-cliente-${VERSAO}`;
const ARQUIVOS = ['index.html', '../favicon.svg', '../favicon.ico', 'cores.css', 'styles.css', 'app.js', 'api.js', 'acesso.js', 'banco.js', 'modelo.js', 'validacao.js', 'repositorio.js', 'conexao.js', 'sincronizacao.js', 'reconexao.js', 'seletor-medicamento.js', 'catalogo-medicamentos.js', 'auditoria.js', 'manifest.webmanifest', 'icon.svg'];
const base = new URL('./', self.location.href);
const permitidos = new Set(ARQUIVOS.map(nome => new URL(nome + (/\.(js|css)$/.test(nome) ? `?v=${VERSAO}` : ''), base).href));
const pagina = new URL('index.html', base);
self.addEventListener('install', evento => {
  // A atualização só fica disponível quando todos os arquivos da mesma versão chegaram.
  evento.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...permitidos].map(url => new Request(url, { cache: 'reload' })))));
});
self.addEventListener('message', evento => {
  if (evento.data?.tipo === 'ATIVAR_ATUALIZACAO') evento.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', evento => {
  evento.waitUntil(caches.keys().then(chaves => Promise.all(chaves.filter(chave => chave.startsWith('medicalfield-cliente-') && chave !== CACHE)
    .map(chave => caches.delete(chave)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', evento => {
  const req = evento.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' && url.origin === pagina.origin && url.pathname === pagina.pathname) {
    // Online recebe a página atual; sem rede reabre a interface completa já instalada.
    evento.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try { const resposta = await fetch(req); if (resposta.ok) return resposta; return await cache.match(pagina.href) || resposta; }
      catch { return await cache.match(pagina.href) || Response.error(); }
    })());
  } else if (permitidos.has(req.url)) {
    evento.respondWith(caches.open(CACHE).then(async cache => await cache.match(req) || fetch(req)));
  }
  // Login, APIs e registros clínicos nunca entram no cache de arquivos da interface.
});

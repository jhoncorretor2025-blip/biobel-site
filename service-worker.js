// Service Worker do painel Biobel — permite abrir o sistema mesmo sem internet.
//
// IMPORTANTE: usa estratégia "rede primeiro, cache por último recurso". Isso é de propósito —
// esse sistema recebe atualizações com frequência, e um cache "cache primeiro" deixaria as
// pessoas presas numa versão antiga sem perceber. Com essa estratégia, sempre que tiver
// internet, a versão mais nova é buscada e exibida; o cache só entra em ação quando o
// aparelho está genuinamente sem conexão.

const CACHE_NAME = 'biobel-cache-v12.28';
const ARQUIVOS_ESSENCIAIS=[
 './dashboard.html','./ideias.html','./login.html','./operacao.html','./equipe.html',
 './vendas.html','./analises.html','./alertas.html','./biobel-equipe-fotos.js','./biobel-vendedoras-visual.js','./biobel-equipe-fotos-admin.js','./equipe/fotos.json','./config.html','./administracao.html','./administracao/fornecedor.html',
 './biobel-app.css','./biobel-app.js','./biobel-app.min.js','./biobel-vendor-loader.js','./biobel-shell-v1168.js','./biobel-recognition.js','./biobel-planilha-leitura.js','./biobel-planilha-processamento.js','./biobel-planilha-comparacao.js','./inteligencia-operacional.js','./biobel-design-system.css','./biobel-ux-refinement.css','./biobel-governanca.js','./minhas-vendas.js','./biobel-melhores-vendedoras.js'
];

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('install', (event) => {
 event.waitUntil((async()=>{const c=await caches.open(CACHE_NAME);await Promise.all(ARQUIVOS_ESSENCIAIS.map(async p=>{try{const r=await fetch(p,{cache:'reload'});if(r&&r.ok&&r.status===200&&r.type==='basic')await c.put(p,r)}catch(_){}}));await self.skipWaiting()})());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(
      nomes.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))
    );
    await self.clients.claim();
    // O painel já cuida de recarregar a página uma única vez no "controllerchange".
    // Não force navigate() aqui: isso podia gerar duas navegações seguidas e deixar a tela travando.
  })());
});

self.addEventListener('fetch',(event)=>{const q=event.request;if(q.method!=='GET'||new URL(q.url).origin!==self.location.origin)return;const p=new URL(q.url).pathname;if(!ARQUIVOS_ESSENCIAIS.some(x=>new URL(x,self.registration.scope).pathname===p))return;event.respondWith((async()=>{try{const r=await fetch(new Request(q,{cache:'reload'}));if(r&&r.ok&&r.status===200&&r.type==='basic'&&!r.redirected){const c=await caches.open(CACHE_NAME);await c.put(q,r.clone())}return r}catch(e){const c=await caches.match(q)||await caches.match(p);if(c)return c;throw e}})())});

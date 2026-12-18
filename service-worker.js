// Service Worker do painel Biobel — permite abrir o sistema mesmo sem internet.
//
// IMPORTANTE: usa estratégia "rede primeiro, cache por último recurso". Isso é de propósito —
// esse sistema recebe atualizações com frequência, e um cache "cache primeiro" deixaria as
// pessoas presas numa versão antiga sem perceber. Com essa estratégia, sempre que tiver
// internet, a versão mais nova é buscada e exibida; o cache só entra em ação quando o
// aparelho está genuinamente sem conexão.

const CACHE_NAME = 'biobel-cache-v12.17';
const ARQUIVOS_ESSENCIAIS=[
 './dashboard.html','./ideias.html','./login.html','./operacao.html','./equipe.html',
 './vendas.html','./analises.html','./alertas.html','./config.html','./administracao.html','./administracao/fornecedor.html',
 './biobel-app.css','./biobel-app.js','./biobel-app.min.js','./biobel-vendor-loader.js','./biobel-shell-v1168.js','./biobel-shell-v1161.js','./biobel-recognition.js','./biobel-planilha-leitura.js','./biobel-planilha-processamento.js','./biobel-planilha-comparacao.js','./inteligencia-operacional.js','./biobel-design-system.css','./biobel-ux-refinement.css'
];

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARQUIVOS_ESSENCIAIS).catch(() => {}))
  );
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

self.addEventListener('fetch', (event) => {
  // Só mexe em pedidos GET pras páginas do próprio site — tudo que for de outro domínio
  // (Google Sheets, CDNs de bibliotecas, etc.) passa direto, sem interferência nenhuma.
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;

  // IMPORTANTE: 'cache: reload' força o navegador a ignorar o próprio cache HTTP dele e buscar
  // sempre uma cópia fresca de verdade na rede — sem isso, o navegador podia devolver uma versão
  // salva ANTES mesmo desse código rodar, fazendo a pessoa ficar presa numa versão antiga mesmo
  // com internet e mesmo com essa estratégia "rede primeiro" no Service Worker.
  const pedidoSemCache = new Request(event.request, { cache: 'reload' });

  event.respondWith(
    fetch(pedidoSemCache)
      .then((resposta) => {
        // Conseguiu buscar online — guarda uma cópia fresca no cache, pra ficar disponível
        // se um dia faltar internet, e devolve a versão mais nova de verdade.
        const respostaClone = resposta.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, respostaClone));
        return resposta;
      })
      .catch(() => {
        // Sem internet — tenta achar uma cópia salva antes, pra não ficar com a tela em branco.
        return caches.match(event.request).then((direto)=>{
          if(direto) return direto;
          // As páginas usam ?v=12.17 para cache-busting, mas os arquivos essenciais
          // são pré-cacheados sem query string. No modo offline, tenta também a URL normalizada.
          const u=new URL(event.request.url);
          u.searchParams.delete('v');
          const normalizada=new Request(u.toString(),{method:'GET',headers:event.request.headers});
          return caches.match(normalizada);
        });
      })
  );
});

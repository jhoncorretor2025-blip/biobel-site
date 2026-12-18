## v1.0.10 — 18/12/2026
- 🖥️ Menu e filtros sincronizados com o breakpoint de 700px via matchMedia/resize: navegação e filtros permanecem utilizáveis em tablet, paisagem e desktop; controles mobile fechados ficam hidden/inert apenas no mobile.
- 🖼️ Modal de produto: imagem contida em wrapper com overflow hidden, sem transform scale, preservando texto e evitando overflow.
- 📏 Cabeçalho mobile com safe-area-top e altura estrutural definida em 113px; scroll-padding-top usa a mesma medida mais a safe area para posicionar âncoras abaixo do header.
- 📱 Inputs, buscas e selects com fonte mínima de 16px em telas mobile para evitar zoom automático no iPhone.
- 🛍️ “Limpar sacola” com alvo mínimo de 44px; “Enviar pedido no WhatsApp” desabilitado e marcado aria-disabled quando a sacola está vazia.
- 🔎 Atalho “Buscar” rola até o catálogo e só então foca o campo, com suporte a reduced motion e fallback de conclusão da rolagem.
- ♿ Sacola exposta como dialog modal com role=dialog/aria-modal; HTML recebe instrução adicional de revalidação e todos os recursos públicos passam para v1.0.10.
- 🔒 Produtos, preços, links/destino do WhatsApp e layout desktop preservados.

# Changelog — Site público Biobel
## v1.0.2 — 18/12/2026
- Cache-busting com query de versão nos CSS, JS e JSON, metatags de revalidação e versão pública atualizada.
- Enquadramento individual das imagens de Siàge, Ana Glow e TRUSS, sem trocar por fotos de produtos não existentes no acervo.
- Seção de avaliações substituída por convite para avaliar a Biobel no Google; removido texto de rascunho.
- Placeholder da busca do cabeçalho encurtado e largura ajustada para desktop.
- Botão Detalhes disponível também no cartão TRUSS sem preço, mantendo consulta pelo WhatsApp.
- Documentação de cadastro futuro de produtos sem adicionar itens fictícios.

## v1.0.1 — 17/12/2026
- Ajuste de precisão do subtotal estimado da sacola e preservação da condição publicada “no Pix” no Combo Siàge.
- Revisão dos testes de ordenação A–Z.

## v1.0.0 — 17/12/2026
- Catálogo público orientado a dados em produtos.json, mantendo somente os três produtos que já constavam no site e seus preços publicados.
- Busca, filtros por categoria/marca, marcas clicáveis e ordenação.
- Sacola persistente no navegador, quantidades, subtotal estimado e envio de pedido pelo WhatsApp.
- Detalhe de produto, hero Biobel, ofertas calculadas a partir do preço antigo, layout responsivo e informações comerciais/FAQ.
- Avaliações sem transcrição: estrutura preparada, sem criar depoimentos.
- Site público separado do painel administrativo; removido link de administrador da área pública.


## v1.0.3 — 18/12/2026
- Reforçada a identificação da marca: “Nova Biobel” e “Há mais de 15 anos valorizando a beleza e a vida”.
- Adicionado destaque do Grupo VIP de promoções exclusivas na página inicial e no rodapé, com o convite oficial do WhatsApp.
- Adicionado selo social “+5 mil seguidoras no Instagram” com link para @biobel.cosmeticos.
- Marcas-âncora TRUSS, Wella e Eudora: filtro ativo apenas quando existem produtos cadastrados; Wella aparece indisponível até haver item real no catálogo.
- Adicionado botão secundário “Fale conosco” com link de conversa do perfil; pedidos da sacola continuam direcionados ao WhatsApp (51) 3488-2810.
- Ajustado novamente o enquadramento das fotos Siàge e Ana Glow; mantidos os arquivos originais e nenhum produto/preço/depoimento novo.
- Atualizados os identificadores de versão dos recursos públicos para 1.0.3.


## v1.0.4 — 18/12/2026
- Reenquadramento da foto Combo Siàge para priorizar os três produtos e retirar do quadro as faixas promocionais/textuais da imagem original.
- Foto Ana Glow com quadro vertical mais alto e recorte deslocado para o frasco, reduzindo a presença das faixas e do item secundário; fundo branco mantido.
- TRUSS ampliada no card e no detalhe, preservando o modo contain.
- Seção “Explore por marca” agora é gerada automaticamente com todas as marcas presentes no produtos.json, sem lista fixa.
- Logo do cabeçalho ampliado e com mistura de fundo para reduzir o retângulo rosa.
- Ícones coloridos substituídos por marcadores numéricos uniformes.
- Foto do hero reenquadrada para dar maior destaque à fachada Biobel.
- Recursos públicos atualizados para v1.0.4.


## v1.0.5 — 18/12/2026
- Cadastrados seis produtos reais informados a partir dos posts do Instagram, preservando os três produtos já existentes.
- Novidades identificadas no catálogo; descontos calculados para os itens com preço anterior informado.
- Suporte a faixas de preço “a partir de” e botão de escolha pelo WhatsApp para presentes e lembrancinhas.
- Produtos sem arquivo de imagem ficam identificados como foto pendente; nenhum visual genérico foi apresentado como foto do produto.
- Sacola, busca, filtros, modal e envio ao WhatsApp adaptados aos novos registros.
- Recursos públicos atualizados para v1.0.5.


## v1.0.6 — 18/12/2026
- Vinculadas as imagens reais de Beach Waves TRUSS, Kit Malbec e Kiss Me Cabernet Eudora aos respectivos produtos em produtos.json.
- Removido o estado de foto pendente desses três produtos.
- Apresentação quadrada 1:1 com fundo claro via CSS e object-fit: contain nos cards e no modal, preservando a arte inteira sem cortar os produtos.
- Mantidas como pendentes as imagens de Combo Bronze, Presentes masculinos de Natal e Lembrancinhas de Natal.
- Atualizados os identificadores de cache e versão para v1.0.6.


## v1.0.7 — 18/12/2026
- Vinculadas as imagens reais de Combo Hidra Mais Bronze, Presentes masculinos de Natal e Lembrancinhas de Natal aos respectivos produtos.
- Removido o estado de foto pendente dos três produtos; os seis produtos adicionados na rodada 5/6 agora têm imagem vinculada.
- Aplicado enquadramento 1:1 com fundo claro e object-fit: contain nos cards e modal, sem recortar a imagem.
- Nenhum produto ou preço foi criado ou alterado.
- Atualizados os identificadores de cache e versão para v1.0.7.


## v1.0.8 — 17/12/2026
- 💰 Cards, modal e sacola: desconto calculado apenas quando o preço antigo é maior que o atual; preço antigo riscado, selo percentual e economia total da sacola.
- 💳 Incluído suporte opcional ao campo `precoPix`; o preço no Pix só aparece quando houver valor numérico cadastrado.
- 📅 Incluído o campo opcional `validadeOferta` no catálogo. Todos os registros ficaram sem data (`null`) porque nenhuma validade foi confirmada pela loja.
- ⭐ Criada a seção “O que nossas clientes dizem” com os quatro comentários públicos fornecidos, atribuídos como “Cliente no Instagram”, além dos links para avaliações do Google.
- 🔎 SEO: title/description locais, Open Graph, Twitter Card, dados estruturados Store, sitemap, robots e textos alternativos descritivos para as fotos dos produtos.
- 🧾 Mantidos os 9 produtos, preços, condições existentes, selo +5 mil seguidoras e frase dos 15 anos; nenhuma condição Pix/cartão/parcelamento ou avaliação Google foi inventada.
- ♻️ Atualizados os identificadores de cache e versão para v1.0.8.


## v1.0.9 — 18/12/2026
- ♿ Menu mobile com aria-controls/expanded, rótulo dinâmico Abrir/Fechar, alvos de toque ampliados e fechamento ao navegar.
- 📱 Cabeçalho sticky mobile compacto; âncoras compensadas pela altura do cabeçalho.
- 🔒 Sacola e modal inertes quando fechados; foco inicial, trap Tab/Shift+Tab, Escape, retorno de foco e bloqueio da rolagem do fundo.
- ✕ Botão fechar do modal sticky; sacola com controles de quantidade de 44px e botão explícito Remover por item.
- 👆 Alvos de toque ampliados para menu, filtros, marcas, quantidade, ações de produto e barra inferior; imagem do card virou botão acessível com nome do produto.
- 🔎 Busca do cabeçalho rola para o catálogo e atualiza a contagem; atalho Buscar da barra inferior não abre o teclado.
- 🧰 Filtros recolhíveis no mobile, sem truncar rótulos e opções.
- 📐 Cards em uma coluna até 390px; exceção de imagem Ana Glow corrigida no mobile.
- 🍏 Barra inferior, sacola e toast respeitam safe-area; toast responsivo; proteção contra overflow horizontal.
- 🎨 Foco visível, contraste reforçado e suporte a prefers-reduced-motion.
- 🧪 CSS, HTML e JS versionados para v1.0.9; catálogo de 9 produtos, preços e WhatsApp preservados.

## v12.36
- Corrigido o editor de fotos: a foto atual do Drive é exibida em um elemento `<img>` separado e não é desenhada no canvas de exportação.
- A prévia da foto atual usa `crossOrigin='anonymous'`; ao selecionar uma imagem local, o canvas é recriado (320×320) antes do desenho.
- Preservado o fluxo v12.35 de confirmação por `arquivoId`/`atualizadoEm`, polling de até 60 segundos, cache protegido e diagnóstico.

## v12.35
- Corrigida a confirmação do salvamento/remoção de fotos pelo JSON cru da ponte, comparando `arquivoId` e `atualizadoEm` sem depender do carregamento da imagem.
- Polling de confirmação a cada 2 segundos por até 60 segundos, com status no editor e erros específicos.
- Cache local preservado quando a ponte falha ou a imagem não carrega; incluído `BiobelEquipeFotos.diagnostico()`.
- Atualizados selo do cabeçalho, barra superior, referências dos scripts e cache do Service Worker para v12.35.

## v12.34
- Corrigida a leitura das fotos da equipe: links de visualização do Google Drive são convertidos em URLs diretas candidatas e cada opção é testada antes de aparecer no painel.
- O editor carrega a foto atual para pré-visualização; o salvamento só confirma após a ponte retornar uma imagem que realmente abre.
- A remoção agora pede confirmação dentro do editor, sem diálogo externo.
- Atualizados versão global, cache do Service Worker e referências das páginas para v12.34.

## v12.33
- Corrigido fallback de versão no indicador principal: todos os estados usam a versão global do shell, sem fallback antigo v12.31.
- Corrigido clique nos avatares: captura no `window` antes dos listeners do `document`; o editor permanece montado se um renderer remover o modal.
- A conferência de leitura local agora termina em estado explícito de falha sem confirmação após 40 segundos, salvo se a leitura online concluir antes.
- Atualizados os parâmetros de cache e o Service Worker para v12.33.

## v12.32 — 20/12/2026
- 📸 **Fotos compartilhadas da equipe:** os avatares de Destaques, ranking e Minhas Vendas agora abrem um editor simples ao clicar, sem redirecionar para a Gerência.
- ✂️ **Editor de imagem:** seleção de arquivo, recorte quadrado, zoom, reposicionamento, salvar e remover foto.
- ☁️ **Sincronização:** leitura do índice público via Google Apps Script (`GET ?acao=listar`, resposta `success: true`) e envio por `POST` com `{nome, acao, base64, mimeType}` e `Content-Type: text/plain`, evitando preflight; confirmação após nova leitura da ponte.
- 💾 **Cache local:** mantém as fotos já conhecidas durante a abertura e atualiza os avatares quando a ponte responde, sem polling nem re-render periódico.
- 🔒 **Preservação:** sem mudanças em login, topo, layout dos Destaques, gráficos, fórmulas, dados da planilha ou tela da Gerência. O login compartilhado continua sendo a única barreira de acesso às ações de foto.
- ♻️ Shell, páginas principais e cache do Service Worker alinhados à v12.32.

## v12.31 — 20/12/2026
- 🏷️ Cabeçalho compartilhado: a versão do sistema aparece em destaque como **Biobel v12.31** no indicador superior; o horário de sincronização permanece menor ao lado.
- 🛡️ Preservação: sem alterações em login, fotos da equipe, layout dos Destaques, gráficos, fórmulas ou lógica de carregamento da v12.30.

## v12.30 — 20/12/2026
- ⏱️ Leitura da planilha: o timeout agora cobre a transferência e o consumo completo do corpo HTTP (JSON, texto ou XLSX), não apenas a chegada dos cabeçalhos.
- 🧊 Visão Geral: corrigido o trecho JavaScript inválido que interrompia o script de KPIs; removido o agendamento periódico de renderização.
- 💾 Backup automático: exclui auditoria, lixeira, log de alterações, cache regenerável e o próprio arquivo de backup; evita cópia recursiva e crescimento do snapshot.
- 🧾 Governança: gravações técnicas e chaves internas deixam de gerar eventos de auditoria; módulo deixa de registrar um segundo Service Worker com versão diferente.
- 🎯 Meta N2: não regrava a meta nem altera o horário de salvamento quando valor e aba continuam iguais.
- ♻️ Versão do shell e cache offline atualizados para v12.30.

## v12.29 — 20/12/2026
- 🔒 A leitura online da planilha passa a respeitar uma única execução em andamento; não invalida nem duplica requisições ativas.
- ⏱️ Timeout de segurança reduzido para encerrar a leitura sem deixar o estado de verificação preso.
- 🧊 A Visão Geral deixa de re-renderizar os KPIs em intervalo fixo; atualiza quando os dados mudam ou a data é alterada.
- 🔄 A conferência automática posterior foi espaçada para 10 minutos; troca de aba não dispara uma nova leitura imediatamente.
- 💾 O cache da planilha não é regravado quando os dados permanecem iguais, evitando avançar o horário de salvamento sem mudança.
- 🧹 O indicador de salvamento ignora gravações técnicas do cache e do backup automático.
- ♻️ Atualizados a versão do sistema e o cache offline para v12.29.

## v12.28 — 20/12/2026
- 🔄 **Atualização sem piscar:** KPIs preservam os últimos valores válidos durante leituras periódicas; os novos dados só substituem os anteriores quando a leitura termina.
- ⏳ **Carregamento:** indicador e esqueleto aparecem apenas na primeira leitura sem dados; atualizações silenciosas não exibem o banner de leitura.
- 📶 **Status de conexão:** leituras periódicas mantêm o último estado confirmado; sucesso, erro e timeout encerram o estado de carregamento com informação clara e opção de tentar novamente.
- 📊 **Independência dos gráficos:** a leitura da planilha inicia sem aguardar a biblioteca de gráficos.
- ♻️ **Service Worker:** cache v12.28, atualização imediata do worker pendente, limpeza do cache anterior e recarga única quando o novo worker assume o controle.
- 🔒 **Preservação:** sem mudanças em login, fórmulas, dados da planilha, ordem dos KPIs, destaques ou gráficos de vendedoras.

## v12.27 — 20/12/2026
- 🏅 **Destaques das vendedoras (Dashboard):** novo módulo `biobel-melhores-vendedoras.js` e contêiner `#biobelMelhoresVendedoras` logo abaixo do bloco de KPIs, com 5 cards compactos: melhor vendedora do dia, da semana (segunda até hoje), do mês, da manhã (até 12h) e da tarde (12h em diante), estas duas calculadas sobre as vendas de hoje.
- 📊 **Dados:** lê o `daysData` real do app (mesmas fontes do ranking: `vendedoras`/`vendedorasDetalhe`, com `registrosVendas` como alternativa; manhã/tarde usam o horário exato ou o turno). Sem venda no período: mensagem explicada; sem horário na planilha: aviso próprio; planilha que não chega em 12 s: erro explicado.
- 🔒 O topo (Meta do mês, Venda hoje, Líder do dia com Top 3 e botões), login, planilha, fórmulas e gráficos não foram alterados.
- ♻️ **Versão/cache:** shell, páginas e Service Worker alinhados à v12.27; módulo novo incluído no cache offline.

## v12.26 — 20/12/2026
- 🐞 **Causa raiz do "Aguardando dados..." eterno na aba Vendedoras:** `biobel-vendedoras-visual.js` lia `window.daysData`, mas o app declara `let daysData` (variável global lexical), que nunca vira propriedade de `window`. O módulo enxergava sempre uma lista vazia. Agora lê `daysData` diretamente.
- 🏆 **Vendedoras:** ranking com avatar/inicial, medalha, barra e % do total; gráficos com rótulos (R$ nas barras, % na pizza); insight 💡 do app preservado.
- ⏱️ **Timeout e fallback:** se os dados não chegam em 12 s (`window.BIOBEL_VENDEDORAS_TIMEOUT_MS` ajusta), aparece erro explicado com botão "Tentar de novo"; falha do Chart.js e planilha sem vendedoras também têm mensagem própria.
- 📊 **Minhas Vendas:** gráficos sem animação (não ficam em zero ao redesenhar), eixos legíveis, mensagem quando Chart.js não carrega ou não há vendas, e barras no ranking da semana.
- 🔒 Nenhuma fórmula, valor de venda, login, chave de armazenamento ou rotina de sincronização foi alterada.
- ♻️ **Versão/cache:** shell, páginas, fotos e Service Worker alinhados à v12.26.

## v12.25 — 20/12/2026
- 📸 **Fotos da equipe:** carregamento do índice sem cache antigo, busca de nomes sem diferença entre maiúsculas/minúsculas e acentos, cache-busting para fotos atualizadas e fallback com orientação para cadastrar a imagem.
- 🏆 **Ranking de vendedoras:** renderização acionada após a leitura real da planilha e após a disponibilidade do Chart.js; ranking com foto/avatar, medalhas e barras, com estados explicativos quando não houver dados.
- 📊 **Gráficos:** corrigida a inicialização tardia dos gráficos de vendas, participação e evolução; altura dos canvas definida e falhas exibidas como mensagem, sem painel vazio.
- 🧑‍💼 **Administração:** prévia da foto, validação de formato/tamanho, instruções do token temporário e retorno de sucesso/erro. O token é apagado após o envio.
- 🔒 **Segurança e integridade:** nenhuma fórmula, valor de venda, chave de armazenamento ou rotina de sincronização foi alterada. Fotos reais continuam dependendo de upload autorizado da equipe.
- ♻️ **Versão/cache:** shell, páginas do painel e Service Worker alinhados à v12.25.

## v12.24 — Foto da vendedora selecionada em Minhas vendas
- O cabeçalho do modal agora exibe uma foto circular ampliada da vendedora escolhida no seletor “Quem está acompanhando?”.
- A imagem é consultada pelo índice `equipe/fotos.json`; quando não existe foto, aparece avatar circular com inicial e cor determinística.
- A foto acompanha imediatamente a troca de nome e é atualizada quando o índice de fotos termina de carregar; cálculos, planilha, login e persistência da seleção permanecem inalterados.

## v12.23 — Visuais de vendedoras e fotos da equipe
- Ranking com fotos ou iniciais coloridas, medalhas 🥇🥈🥉 e barras individuais coloridas.
- Gráficos de comparação, participação no faturamento e evolução diária por vendedora na aba Vendedoras.
- Painel Minhas Vendas passa a mostrar avatares e gráficos de vendas da equipe.
- Gerência pode publicar fotos em `equipe/fotos/`; o índice `equipe/fotos.json` alimenta os rankings.
- Upload usa token Fine-grained temporário (não armazenado no navegador); métricas e dados da planilha não foram alterados.

## v12.22 — Ranking e dia da semana em Acima ou Abaixo da Média
- Cada dia agora exibe sua posição global de faturamento do mês (1º, 2º, 3º...), à esquerda da data, nas colunas Acima, Perto da média e Muito abaixo, além dos dias atípicos.
- A data passa a mostrar também o dia da semana por extenso, por exemplo: 16.12 (quarta).
- Classificações, média mensal, meta diária e valores permanecem com os cálculos existentes.

## v12.21 — 19/12/2026
- 🎟️ **Ticket médio pessoal:** hoje, semana e mês, pelo faturamento individual dividido pelos atendimentos/vendas identificados.
- 🧾 **Atendimentos e produtos:** quantidade de vendas/atendimentos por período e itens vendidos no mês, incluindo média de itens por venda quando a quantidade está preenchida na planilha.
- 🕒 **Melhor horário:** vendas e atendimentos por manhã, meio-dia, tarde e noite; usa horário exato quando existente e o turno informado como alternativa. Dados ausentes são sinalizados, não estimados.
- 🔄 Mantida a leitura da planilha e os módulos existentes; versão e cache PWA atualizados.

## v12.20 — 19/12/2026
- 📊 **Minhas vendas:** botão na tela inicial abre um painel individual com vendas pessoais de hoje/semana/mês, ranking semanal, vendas por vendedora no dia, comparativos hoje × ontem e semana × semana anterior, meta individual com barra e valor diário necessário, distância para a próxima posição e projeção de fechamento.
- 💰 A estimativa de comissão/premiação reaproveita os níveis por pessoa já configurados na Administração; o painel informa que a regra atual é por nível da loja, não percentual individual.
- 🔒 Mantidos login geral, origem de dados na planilha e telas existentes. A vendedora escolhe seu nome, salvo localmente neste navegador; isso não cria autenticação individual.
- 🧩 Novo módulo isolado `minhas-vendas.js`; atualização do cache PWA e da versão exibida.

## v12.19 — 18/12/2026
- 🧾 **Proveniência:** painel de integridade informa ID da planilha, abas/dias identificáveis, horário da última leitura e versão do sistema; sinaliza explicitamente quando o total oficial não pode ser reconciliado a partir do snapshot disponível.
- 🗑️ **Lixeira e auditoria:** registro local de alterações/exclusões com horário, ator de sessão quando disponível, valor anterior e desfazer por até 30 dias; exclusão é cancelada se não for possível registrar a cópia na lixeira.
- 💾 **IndexedDB:** banco versionado v1 recebe cópia automática em transações por lotes; localStorage permanece intacto, ativo e como fonte primária nesta etapa reversível.
- 📶 **Offline:** Service Worker v12.19 usa allowlist de rotas, armazena somente respostas same-origin HTTP 200 basic, apresenta aviso de nova versão e indicador online/offline.
- 🛡️ **Compatibilidade:** módulo aditivo carregado pelo shell, sem bloquear o núcleo legado se falhar; cache-busting alinhado em todas as páginas validadas pelo workflow.

## v12.18 — 18/12/2026
- 🧭 **Cabeçalho compartilhado:** busca, upload Excel/CSV e status de conexão permanecem visíveis; backup, versão, status de salvamento, planilha ativa, fonte, tema, modo compacto, tour e saída ficam em menu textual "Mais opções".
- 📱 **Mobile:** alvos de toque mínimos de 44 px, texto auxiliar de pelo menos 12 px, tabelas com rolagem horizontal indicada e primeira coluna fixa, sem reescrever os dados.
- ♿ **Acessibilidade:** foco visível global, respeito a prefers-reduced-motion e plugin Chart.js que expõe resumo textual e tabela com categorias, séries e valores dos gráficos.
- 🔎 **Filtros de fornecedores:** chips removíveis, botão "Limpar tudo", contagem de resultados, estado vazio orientado e persistência de busca/filtro por aba durante a sessão via sessionStorage.
- 🛡️ **Compatibilidade:** preservados os IDs usados pelo app, o input de upload, os handlers existentes, os dados e as chaves de salvamento; cache do Service Worker atualizado.
- 🧪 **QA:** testes automatizados para estrutura do cabeçalho, filtro, resumo de gráficos, foco, movimento reduzido e validação de páginas.

## v12.17 — 18/12/2026
- ⚡ **XLSX sob demanda:** a biblioteca só é baixada ao importar/exportar arquivos Excel ou quando a leitura/comparação precisa do fallback XLSX; os caminhos Google Visualization e Apps Script continuam sem depender dela.
- 📊 **Chart.js sob demanda:** o carregador verifica se a página contém gráficos e solicita a biblioteca somente nesses casos; a inicialização do painel aguarda a disponibilidade para não tentar desenhar antes do carregamento.
- 🧩 **Núcleo minificado:** build Terser sem compressão e sem renomeação de identificadores; o arquivo-fonte `biobel-app.js` permanece disponível e o build verifica sintaxe, funções globais e chaves de localStorage.
- 🛡️ **Compatibilidade:** mantida a ordem dos módulos clássicos e o uso de funções globais para handlers HTML; não foram alteradas chaves nem dados salvos.
- 🧪 **Testes de regressão:** QA verifica sintaxe, API global, chaves de localStorage, ordem dos módulos e carregamento tardio de XLSX/Chart.js.
- 🔐 A validação de sintaxe do QA também inclui `login.html`, além das telas operacionais e administrativas.
- ♻️ **Cache e versão:** shell, Service Worker, carregador de bibliotecas e páginas alinhados à v12.17.

## v12.16 — 18/12/2026
- 🔐 **Tela de login:** botão mostrar senha corrigido com classe própria e alvo de 44×44 px; inputs com fonte mínima de 16 px; erro com `role="alert"`, `aria-describedby` e estado inválido; foco visível reforçado.
- ⏸️ **Timers:** intervalos de atualização periódica do Dashboard e da Administração são interrompidos quando a aba fica oculta e retomados ao voltar, sem alterar dados nem chaves do armazenamento.
- ♻️ **Versão e cache:** atualizados shell, cache do Service Worker e novidades do painel para v12.16.
- ⚠️ **Performance pendente:** divisão/minificação do núcleo e carregamento sob demanda de XLSX/Chart.js ficaram fora desta rodada para evitar alterar dependências globais e o fluxo de leitura/salvamento sem testes de navegador completos.

## v12.15 — 05/12/2026
- 🔐 **Login da gerência:** o botão Entrar agora tem evento próprio, validação de campos vazios e retorno visual em caso de falha.
- 📋 **Ideias:** os botões de copiar confirmam o sucesso e usam alternativa compatível quando a API de área de transferência não está disponível.
- 📦 **Produto parado:** adicionada a faixa de 61 a 90 dias e ajustada a opção de mais de 90 dias.
- ♻️ **Cache e versão:** páginas, scripts e Service Worker alinhados à v12.15.

## v12.14 — 05/12/2026
- 🧰 **Validação de versão:** corrigido o verificador automático para consultar o shell ativo (biobel-shell-v1168.js), em vez de uma cópia antiga que não é carregada pelo painel.
- ♻️ **Cache:** todos os arquivos HTML do painel, scripts e Service Worker alinhados à versão 12.14 após a correção do verificador.

## v12.13 — 05/12/2026
- 🧩 **Inicialização da planilha:** removida a chamada duplicada que disparava leituras concorrentes; atualizações automáticas agora são silenciosas e registradas uma única vez.
- 🗓️ **Páginas locais:** Calendário de postagens, Ideias, Backup e Fornecedores não iniciam leitura do Google Sheets sem necessidade.
- 👥 **Equipe:** datas da semana são preenchidas como segunda a sábado quando ainda não existem datas salvas; checklist informa falhas de gravação.
- 🧮 **Ideias:** filtros recebem eventos diretos e o simulador preserva os valores digitados neste navegador.
- 💾 **Backup:** o download mantém a URL temporária pelo tempo necessário para o navegador iniciar o arquivo; rótulos distinguem prontidão do backup e categorias de dados encontradas.
- 🔎 **Relatórios:** grafias “Alesandra” e “Alessandra” são consolidadas como “Alessandra”.
- 🧭 **Navegação:** reforçado o ajuste do menu em notebooks; corrigida a identificação da página Ideias.
- ♻️ **Versão e cache:** scripts, páginas e Service Worker alinhados à v12.13.

## v12.12 — 05/12/2026
- 📅 **Ano automático nas datas:** removido o ano fixo de 2026. Datas sem ano agora usam o ano atual de Brasília e tratam a virada dezembro/janeiro pelo ano mais próximo; datas com ano explícito são preservadas.
- 🔄 **Versionamento alinhado:** atualizado o cabeçalho dos módulos principais, a versão global, o cache do Service Worker e os parâmetros de atualização dos arquivos HTML para v12.12.

## v12.11 — 05/12/2026
- 🔐 **Login da gerência:** corrigida a comparação da senha digitada (antes o campo era ignorado), com retorno de erro e aviso 10 minutos antes da expiração da sessão.
- ♻️ Atualizados versão e cache para v12.11.

## v12.10 — 05/12/2026
- 🛡️ **Leitura da planilha mais resistente:** trava com limite de 45 segundos, invalidação de respostas atrasadas, liberação dos botões no erro e mensagem clara com nova tentativa.
- 💵 **Fechamento de caixa:** mostra separadamente vendas totais e dinheiro na gaveta, com a conferência calculada a partir do saldo inicial, vendas em dinheiro, reposições e saídas.
- 🎄 **Calendário comercial:** Natal aparece como próxima data quando está a até 30 dias; Black Friday calculada pela quarta sexta-feira de novembro (26/11/2027).
- 👥 **Sessão da gerência:** corrigida a checagem da página administrativa, adicionada mensagem antes da expiração e tratamento de falha no botão Entrar.
- 📐 **Menu desktop:** navegação passa a quebrar em linhas em telas intermediárias, evitando transbordamento.
- ♻️ Atualizados versão e cache para v12.10.

## v12.09 — 04/12/2026
- 📅 Adicionado seletor de data de referência na Visão Geral, com opção de voltar rapidamente para hoje.
- 🔎 Indicadores diários passam a consultar o dia selecionado: faturamento, atendimentos, ticket, líder, Top 3, último atendimento, horário de pico, comparativo e alertas do dia.
- 📈 O acumulado da meta na consulta histórica considera apenas os dias até a data escolhida; a projeção diária de hoje fica desativada nesse modo.
- 🛡️ A seleção fica salva neste navegador; operações de registro e fechamento de caixa continuam vinculadas à data real.
- ♻️ Atualizados versionamento e cache para v12.09.

## v12.08 — 03/12/2026
- 🕒 Adicionado à Visão Geral o horário de maior movimento, identificado pela quantidade de vendas registradas em cada hora.
- 📊 Adicionado um resumo do faturamento em comparação com o dia útil anterior, com diferença em reais e percentual; domingos continuam fora da comparação.
- 📈 Mantido o comparativo diário detalhado já existente; atualizados versão, cache das páginas e cache offline para v12.08.

## v12.07 — 03/12/2026
- 🔧 Corrigida a leitura das colunas da planilha de dezembro: o sistema agora identifica os campos pelo cabeçalho, em vez de depender de posições antigas.
- 👥 Restaurada a identificação das vendedoras e corrigidos os dados de tipo de venda, produtos, quantidades, gênero, turnos e horários.
- 💳 Pix máquina e Pix QR Code agora são somados corretamente nos totais e nos detalhes por vendedora.
- ♻️ Mantida a compatibilidade com os formatos das planilhas dos meses anteriores; atualizados versão, cache das páginas e cache offline para v12.07.

## v12.06 — 01/12/2026
- 📊 Dezembro/2026 passa a ser a planilha principal do painel Biobel, usando o link informado para o mês.
- 🗂️ Novembro/2026 permanece cadastrado como histórico, junto com outubro, setembro e agosto; nenhum dado da planilha anterior é apagado.
- 🔄 Migração automática troca a configuração local somente quando ela ainda aponta para a antiga planilha padrão de novembro, preservando links personalizados.
- ♻️ Atualizados a versão visível, os parâmetros de cache das páginas e o cache offline para v12.06.

## v12.05 — 12/11/2026
- 🔧 Corrigida a leitura do total de vendas do dia: a célula oficial da planilha passou de P2 para Q2 após a inclusão de uma coluna.
- 🧮 Q2 é priorizada; quando a fórmula não retorna valor, o painel usa a soma das formas de pagamento como alternativa.
- ♻️ Atualizados a versão do sistema, os parâmetros de cache das páginas e o cache offline para v12.05.

## v12.04 — 05/11/2026
- ⭐ Adicionada a área **Meus favoritos** na Visão Geral, com acesso rápido às tarefas da gerência e ao Controle da Meta.
- ⚙️ A gerente pode personalizar até seis atalhos, escolhendo páginas e recursos mais utilizados.
- 💾 A lista fica salva neste navegador e pode ser alterada a qualquer momento.
- ♻️ Atualizados a versão do sistema e o cache offline para v12.04.

## v12.03 — 05/11/2026
- 📊 Novembro/2026 passa a ser a planilha principal padrão do painel Biobel.
- 🗂️ Outubro, setembro e agosto continuam cadastrados como fontes secundárias para consulta e comparação.
- 🔄 Adicionada migração automática única da antiga planilha padrão para novembro, respeitando escolhas de meses feitas depois da migração.
- ♻️ Atualizados versão, cache das páginas e Service Worker para v12.03.

## v12.00 — 16/10/2026
- ⏳ Adicionado ao shell compartilhado um lembrete após 30 minutos sem interação: “Está sem atividades? Não sabe o que fazer agora?” com atalho direto para as atividades da equipe.
- 🔁 O lembrete reinicia após interação do usuário e pode ser adiado; volta a aparecer se houver novo período de inatividade.
- 🔢 Atualizada a versão oficial do shell para v12.00 e invalidado o cache do Service Worker.
- 🔄 Atualizada a referência de cache do shell nas páginas principais do sistema.
- ⚠️ A mensagem aparece enquanto o sistema estiver aberto; notificações com o navegador fechado exigem serviço push/backend e permissão do usuário.

## v11.99 — 16/10/2026
- 👤 Adicionada seção **Dados do administrador** com nome, usuário e e-mail de recuperação.
- 🔑 Adicionado formulário para alterar a senha, confirmar a nova senha e exigir no mínimo 10 caracteres.
- ⚠️ A alteração de senha nesta versão estática é local ao navegador; o aviso explica que a sincronização entre dispositivos exige autenticação segura no backend.
- ♻️ Atualizadas as referências de cache da Administração para v11.99.

## v11.98 — 16/10/2026
- 🚪 Adicionado atalho destacado e persistente **Sair da conta** na área autenticada da Administração, com identificação da conta conectada.
- ♻️ Atualizadas as referências de cache dos scripts da Administração para v11.98.

## v11.97 — 16/10/2026
- 🔐 Adicionado painel de Segurança e Acessos à Administração.
- 🧾 Registrados neste navegador os logins, tentativas malsucedidas, saídas e expirações de sessão, com histórico limitado aos 100 eventos mais recentes.
- 👤 Documentados os perfis Master, Gerência e Funcionária e suas permissões previstas; a conta Master existente foi preservada.
- ⏱️ Exibido o limite de sessão administrativa de 2 horas e registrado o encerramento automático.
- ♻️ Atualizadas as referências de cache dos scripts da Administração para v11.97.

## v11.96 — 16/10/2026
- 🔐 Adicionado o botão **Esqueci minha senha** na tela da Área da Gerência.
- ✉️ O botão explica o limite da hospedagem estática e oferece um link para solicitar recuperação ao e-mail autorizado, sem enviar nem revelar a senha atual.
- ♻️ Atualizadas as referências de cache dos scripts da administração para v11.96.

## v11.95 — 10/10/2026
- 🔗 Adicionados links de continuidade no final da Central de Ideias e da área Vendas — Campanhas, conectando as páginas nos dois sentidos.
- 📱 Os atalhos usam cartões responsivos com explicação clara do próximo passo e botões de navegação.
- ♻️ Atualizadas as referências de cache dos scripts dessas páginas para v11.95.

## v11.94 — 10/10/2026
- 🧹 Removidos da Visão Geral os painéis “Projeção do mês / Previsão de faturamento” e “Pesquisa de satisfação com QR Code”, conforme solicitado.
- 🧩 Removido o JavaScript exclusivo desses painéis, sem alterar os indicadores principais, vendas, metas ou demais áreas do dashboard.
- ♻️ Atualizada a versão visível e a referência de cache do dashboard para v11.94.

## v11.91 — 09/10/2026
- 👩‍💼 **Nome opcional para a funcionária em teste:** se Alessandra não preencher o nome, o posto aparece como **CLT**. Quando preencher o nome em Equipe → Rotina, as telas da rotina, folha de ponto e lista PIX passam a mostrar o nome informado.
- 🔄 Mantida a chave interna da rotina/folha de ponto para não perder checklists e registros ao trocar de CLT para o nome da funcionária.
- 🧾 O nome histórico de Gabriela continua separado; as vendas e os valores já importados da planilha não foram reescritos.
- ♻️ Alinhados os arquivos e o cache para v11.91.

## v11.90 — 09/10/2026
- 👥 Rotinas diárias e semanais identificam o posto atual como **CLT**, removendo o nome da ex-funcionária das tarefas ativas e migrando personalizações antigas.
- 🧾 A folha de ponto abre em **CLT**; registros antigos de Gabriela continuam acessíveis como histórico.
- 💳 A chave PIX da CLT tem cadastro separado para não reutilizar a chave da ex-funcionária.
- 📊 O rótulo **CLT** das vendas na planilha/Excel foi mantido; nenhuma venda ou histórico de faturamento foi reescrito.
- ♻️ Atualizados versão e cache para v11.90.

## v11.89 — 09/10/2026
- 🔎 **Busca de campanhas:** pesquisa por palavras-chave, sinônimos e termos relacionados.
- 🎨 **Sugestão visual por campanha:** conceito, formato recomendado, paleta Biobel e botão para copiar o briefing de arte de Instagram.
- 💰 **Filtro de orçamento de divulgação:** classifica sugestões em sem custo extra, baixo investimento e orçamento maior, conforme os recursos normalmente envolvidos. São estimativas orientativas.
- 🎯 **Objetivos ampliados:** vender, atrair, recuperar clientes, aumentar o valor por compra, divulgar lançamentos, fidelizar e gerar engajamento.
- 🏷️ Exibição de etiquetas de objetivo e orçamento nos cartões e aviso quando nenhum resultado corresponde aos filtros.
- ♻️ Atualizados versão e cache para v11.89.

## v11.88 — 09/10/2026
- 🧭 **Organização da Central de Ideias:** os 16 cartões de ideias agora aparecem imediatamente abaixo dos filtros; os recursos para campanhas, WhatsApp, ranking e favoritos foram movidos para uma seção separada, mais abaixo.
- 👀 Novo título e texto explicativo para orientar a equipe e evitar confusão entre ideias e ferramentas.
- ♻️ Atualizados versão e cache para v11.88.

## v11.87 — 09/10/2026
- 🧰 **Correção reforçada dos filtros da Central de Ideias:** os cliques são capturados no documento em fase de captura; cada categoria atualiza a lista e oculta cartões não correspondentes com prioridade de estilo, evitando conflitos com outros scripts e regras de CSS.
- ♻️ Atualizados versão e cache para v11.87.

## v11.86 — 09/10/2026
- 🛠️ **Correção dos filtros da Central de Ideias:** clique nos botões agora aplica o filtro de categoria de forma explícita, atualiza o estado visual e oculta os cartões fora da categoria selecionada.
- ♻️ Atualizados versão e cache para v11.86.

## v11.85 — 09/10/2026
- 💰 **Gerador de campanha para produto parado:** campos separados para preço original e promocional; calcula automaticamente economia em reais e percentual de desconto.
- ✅ Validação para impedir destaque de desconto quando o preço promocional não é menor; sem preço promocional, o texto informa apenas o preço atual.
- ♻️ Atualizados versão e cache para v11.85.

## v11.84 — 09/10/2026
- 🎨 **Melhoria visual na Central de Ideias:** adicionados emojis aos 16 títulos de cartões para facilitar a leitura e identificação rápida de cada ação.
- ♻️ **Versão/cache:** página de ideias, dashboard, shell e service worker atualizados para v11.84.

## v11.83 — 09/10/2026
- 📦 **Campanha para produtos parados:** gera uma sugestão a partir do nome, estoque, tempo parado e preço informado, com lembrete para validar margem e disponibilidade.
- 💬 **WhatsApp por situação:** modelos para primeiro contato, reativação, pós-venda, novidades, consulta de produto e aniversário.
- 📊 **Ranking de campanhas:** registra vendas, custo e quantidade vendida; ordena pelo saldo estimado. Dados ficam salvos no navegador.
- ⭐ **Favoritas:** salva e remove ideias para reutilização no mesmo navegador.
- ♻️ **Versão/cache:** página de ideias, dashboard, shell e service worker atualizados para v11.83.

## v11.82 — 09/10/2026
- 💡 **Novas ideias comerciais:** clube de vantagens, indicação de amigas, enquete nos Stories, demonstração de produto, combo complementar, pós-venda e benefício de aniversário.
- ⚠️ **Pix premiado — alerta de conformidade:** a página explica que não se deve oferecer Pix/dinheiro como prêmio em promoção comercial e sugere alternativas de descontos ou benefícios objetivos. Fonte oficial: Ministério da Fazenda.
- 🧭 **Novos filtros:** Fidelização e Engajamento.
- ♻️ **Versão/cache:** ideias, dashboard, shell e service worker atualizados para v11.82.

## v11.81 — 09/10/2026
- 🛠️ **Correção da Central de Ideias:** as ideias agora ficam presentes diretamente no HTML, sem depender de uma montagem dinâmica que poderia deixar a página vazia.
- 🧭 **Filtros simplificados:** categorias filtram os cartões diretamente.
- 📋 **Cópia de textos mais robusta:** botão com alternativa para navegadores que bloqueiam a área de transferência.
- ♻️ **Versão/cache:** dashboard, navegação compartilhada e cache atualizados para v11.81.

## v11.80 — 09/10/2026
- 💡 “Preciso de ideias” agora abre uma página dedicada com sugestões práticas para a campanha escolhida, filtros por categoria e textos prontos para copiar para WhatsApp/Instagram.
- 🛍️ Central de ideias da Biobel: promoções, kits, reativação de clientes, organização da loja/estoque e conteúdo para Stories, com lembrete para conferir estoque, preços e margem.
- ♻️ Navegação e cache: dashboard direciona para ideias.html?evento=...; página incluída nos arquivos essenciais do service worker e versão compartilhada atualizada para v11.80.

## v11.79 — 09/10/2026
- 🗓️ **Calendário comercial proativo:** abre automaticamente durante a janela de preparação e mostra contagem regressiva do Dia das Crianças (3 dias antes até o dia do evento).
- 🧠 **Acompanhamento após a data:** nos 5 dias seguintes ao Dia das Crianças, direciona o foco para a Black Friday, com contagem regressiva e pergunta diária sobre ofertas, estoque e divulgação.
- ✅ **Status dos preparativos:** botões “Já está pronto”, “Em andamento” e “Preciso de ideias” salvam a resposta no navegador e exibem o estado registrado.
- ♻️ **Versão/cache:** dashboard e service worker atualizados para v11.79.

## v11.78 — 09/10/2026
- 🧠 **Alertas inteligentes:** ocorrências repetidas de “Horário ausente na coluna L” agora são agrupadas em uma única linha, somando as vendas afetadas e listando as datas; o resumo conta tipos de alerta, não repetições.
- 📈 **Comparativo diário em destaque:** o card foi movido para cima de “Alertas e ações críticas”, facilitando a leitura dos indicadores antes das pendências.
- ♻️ **Cache atualizado:** versão do dashboard e do service worker incrementada para v11.78.

## v11.77 — 08/10/2026
Cinco melhorias gráficas simples, e correções que apareceram ao testar cada uma.
- 📱 **Celular — cabeçalho enxuto.** O título "Visão Geral" começava a 410 px do topo (tela de ~844 px); agora começa a ~265 px. Sumiram o subtítulo de 3 linhas, o menu de abas (a barra Início/Operação/Equipe/Vendas/Mais já leva a tudo, e o "Mais" foi testado) e, na Visão Geral, o "Você está em...". O subtítulo agora é **certo por página** ("Ponto, rotina e pagamentos da equipe", "Fechamento do caixa do dia"...) e a linha técnica "🧭 Páginas independentes com dados compartilhados" foi removida.
- 🐞 **Celular — a Visão Geral estava com 601 px de largura numa tela de 390 px.** Causa: o seletor de mês do "Movimento da loja" (`label.biobel-atendimento-v2-monthselect`, 470 px). Corrigido (página = 390 px).
- 🐞 **Celular — "📊 Visão Geral" em 2 linhas dentro da barra de ícones, em TODAS as páginas:** resto do desenho antigo (`nav.no-print::before` com texto fixo). Removido.
- 👀 **Contraste (WCAG AA 4,5:1) no modo escuro:** textos cinza-azulados pequenos (títulos do menu, legendas, detalhe do semáforo, "Segunda a sexta", `.text-slate-500`) ficaram legíveis; o select de mês tinha fundo cinza do navegador (4,2:1). Medido com axe: dashboard 11 → 0 textos fracos. Só no escuro (`body:not(.light-mode)`); o modo claro não foi alterado.
- 🎯 **Barra de progresso no cartão "Meta do mês":** enche conforme o vendido e usa **a mesma cor e o mesmo estado do 🚦 Semáforo da Meta** (verde "No ritmo"/"Meta batida", amarelo "Atenção", vermelho "Risco"). Acessível: `role="progressbar"` com `aria-valuetext` ("22% da meta — No ritmo"). Testado com 6 metas diferentes.
- ✨ **Esqueleto brilhante enquanto a planilha carrega** nos cartões Meta, Venda hoje e Líder (some quando chegam os dados; se o Google falhar, aparece a mensagem "Sem dados…" e não o esqueleto; respeita `prefers-reduced-motion`).
- 🌸 **Logo padrão = logo do próprio site (`logo_biobel_gravatai_256.jpg`, 16 KB)**, no cabeçalho e no login. O link de miniatura do Google, que era gravado sozinho como "logo personalizada" de todo mundo, foi aposentado: quem o tinha gravado volta à logo do site; **logo enviada ou outro link escolhido pela loja não são mexidos**. O ícone da aba só é trocado se houver logo própria (antes virava a miniatura do Google).
- ⚠️ **Qual shell vale?** As páginas carregam `biobel-shell-v1168.js`; `biobel-shell.js`, `-v1161` e `-v1167` não são carregados por nenhuma página (editar neles não muda nada). Veja `docs/PENDENCIAS.md`.

## v11.72 — 08/10/2026
- 🎯 Configuração passa a ter o botão **Usar informação da planilha** ligado por padrão.
- 📊 Ligado: a Meta da Loja vem da célula **N2** da planilha.
- ✍️ Desligado: aparece a opção de informar e salvar a **Meta da Loja manualmente**.
- 🔥 Super Meta continua configurável separadamente e alimenta o segundo nível de comissão.

## v11.69 — 08/10/2026
- 🎯 Meta da loja automática pela planilha: a célula N2 da planilha ativa passa a ser a fonte oficial da meta mensal.
- 🔄 Google Sheets, ponte Apps Script e upload de Excel usam o mesmo leitor de N2.
- 📴 O último valor real de N2 fica salvo localmente apenas como contingência quando a planilha estiver temporariamente indisponível.
- 🖥️ Dashboard e Central Operacional passam a usar a mesma meta, sem leitura paralela de localStorage.
- ⚙️ Configuração deixa a meta como campo somente leitura, identificando a origem N2.

## v11.61 — 07/10/2026
- Correção definitiva do cabeçalho da tela inicial: publicado um novo arquivo de shell `biobel-shell-v1161.js` para impedir que versões antigas do shell quebrado continuem sendo servidas pelo cache.
- Todas as páginas agora carregam o shell novo com `?v=11.61`.
- Dashboard corrigido para exibir `v11.61`.
- Service Worker atualizado para pré-carregar o shell novo e o cache `biobel-cache-v11.61`.

## v11.60 — 07/10/2026
- Corrigido o cabeçalho da tela inicial: atributos HTML da busca não apareciam mais como texto na página.
- Separado corretamente o link de Backup e o botão “Instalar app”.
- Atualizados os arquivos das páginas e o cache do Service Worker para v11.60.

## v11.59 — 06/10/2026
- Planilhas oficiais: Outubro/2026 e Setembro/2026 passam a ficar definidas no código como fontes de respaldo, para não depender apenas do armazenamento do navegador.
- A escolha de Setembro/2026 deixa de ser sobrescrita automaticamente ao abrir o sistema.
- Atualização automática da planilha agora respeita a visibilidade da aba: páginas operacionais atualizam mais frequentemente; outras áreas reduzem a frequência e a consulta é pausada quando a aba fica em segundo plano.
- Service Worker: fallback offline também tenta a URL sem o parâmetro de cache-busting, evitando falha ao abrir arquivos versionados sem internet.
- Adicionado `tools/check-version.js` e workflow `Biobel QA` para validar versionamento, sintaxe, referências, handlers e estrutura das páginas em cada push/PR.

## v11.58 — 06/10/2026
- Dashboard: removida a faixa de “Acesso rápido” duplicada; mantida uma única área principal de ações.
- Cabeçalho: título passa a acompanhar a página atual.
- Acessibilidade: busca global ganhou rótulo acessível; versão do sistema virou botão para interação por teclado.
- Corrigido o aninhamento de link dentro de botão no cabeçalho.
- Sincronizados os arquivos HTML e o cache do Service Worker para v11.58.

## v11.57 — 06/10/2026
- Planilha secundária de **Setembro/2026** integrada diretamente no código como fonte de respaldo, para não depender apenas da lista de planilhas salva no navegador.
- O seletor de mês do painel “Movimento da loja” agora mostra a planilha secundária com ⭐ e carrega os dados dela quando selecionada.
- A seleção continua separando Seg–Sex x Sábado e recalcula gráfico, médias, mínimo/máximo e resumo do mês selecionado.
- A planilha principal continua sendo a fonte padrão; a secundária é usada somente quando o mês correspondente é escolhido no seletor.
- Cache atualizado para biobel-cache-v11.57.

## v11.56 — 06/10/2026
- Adicionado seletor de mês diretamente no painel “Movimento da loja” da tela inicial.
- O mês atual continua sendo o padrão, mas agora é possível selecionar qualquer mês que esteja disponível nos dados carregados, como setembro/2026 quando houver abas desse período.
- Ao selecionar um mês anterior, o painel troca automaticamente o destaque de “Hoje” para “Resumo do mês”, mantendo a separação Seg–Sex x Sábado.
- O gráfico, médias, mínimo, máximo, média de sábado e projeção/total passam a acompanhar o mês selecionado.
- A escolha do mês fica salva no navegador para manter o período selecionado ao voltar à tela.
- Cache atualizado para biobel-cache-v11.56.

## v11.55 — 06/10/2026
- Painel “Movimento da loja” aprimorado: separa explicitamente segunda a sexta de sábado. Sábados (03, 10, 17, 24 e 31/10/2026) não entram nas médias, mínimo ou máximo de dias úteis.
- Hoje x média: o cartão principal mostra a diferença em atendimentos e em percentual contra a média do mesmo tipo de dia.
- Evolução diária: novo gráfico com séries separadas para Seg–Sex e Sábado.
- Faixas e sábado: a faixa configurada 15–25 fica identificada como Seg–Sex; sábados têm média e faixa automática próprias e a tela reforça o funcionamento até 16h.
- Projeção do mês: estima o total usando separadamente as médias de dias úteis e sábados e mostra quantos dias de cada tipo ainda restam.
- Cache: service worker atualizado para biobel-cache-v11.55.

## v11.53 — 06/10/2026
Correção dos 5 problemas 🟠 ALTOS da auditoria crítica (#4 a #8). Versão unificada em v11.53 (a v11.52 tinha ficado só no cache do service worker e em 4 scripts).
- **#4 Dados de exemplo nunca mais aparecem como reais.** Removido o `embeddedData` (9 dias de agosto) que preenchia o painel enquanto a planilha carregava ou quando o Google falhava ("Meta R$ 23.009,95 · 46% · até 11/08", líder "alesandra", "Tudo certo"). `daysData` agora começa **vazio**. Sem dados, os cartões dizem "Aguardando a planilha…" ou "Sem dados: não consegui ler a planilha." e o painel de alertas diz "Sem dados" (não "Tudo certo"). Planilha sem nenhum dia do mês atual: "⚠️ Dados de setembro: a planilha ainda não tem dias de outubro."
- **A "última leitura salva" voltou a funcionar** (`salvarUltimaLeituraPlanilha` tinha perdido a chamada no v11.33): toda leitura real é guardada; se o Google falhar, o painel mostra os últimos números REAIS com o selo "🔴 Sem conexão · dados de 12:10" (com o dia quando não é hoje: "dados de 05/10 18:30"). Ao abrir a página mostra "🟡 Dados salvos às 12:10 · atualizando...". A restauração guarda os dados na hora, mas **desenha só depois que a página termina de montar** (desenhar cedo dava erro mudo).
- **#5 Folha de ponto:** o formulário recusa saída antes da entrada, intervalo fora do expediente, intervalo só com início ou só com fim, e fim antes do início (na criação E na edição). O cálculo desconta só a parte do intervalo que cai dentro do expediente (09–18 com "intervalo" 20–21h = 9,0h, antes 8,0h). Registros antigos inválidos aparecem como "⚠️ Horário inválido — corrija" e ficam fora dos totais (antes: "0,0h" calado contando como dia trabalhado).
- **#6 Lembrete das 9h30 acessível:** o diálogo agora tem nome (`aria-labelledby`), o resto da página fica `inert` enquanto ele está aberto e o Tab circula só dentro (antes, 14 Tabs saíam para a página de trás). O balão de parabéns **espera** o lembrete fechar (antes ficava por cima e interceptava o clique na 1ª atividade) e aparece logo depois.
- **#7 "🏠 Planilha padrão" (Análises)** volta a funcionar: a função preenchia um campo que só existe na Configuração (erro `Cannot set properties of null`).
- **#8 Peso:** logo de 2,4 MB → `logo_biobel_gravatai_256.jpg` (16 KB) e `_512.jpg` (41 KB); fachada do site 953 KB → `fachada_rosa_so_ela.webp` (66 KB). Peso por página: painel ~3,4 MB → ~1 MB; site público 4,1 MB → 0,86 MB. O código usava `/logo_biobel_gravatai.png` (barra inicial = raiz do domínio) → 404 no GitHub Pages; agora `caminhoLogoPadrao()` devolve caminho relativo à página. O PNG original continua no repositório (usado só no `og:image`/histórico).
- **`esc()` definida no núcleo:** a Administração chamava `esc()` (detalhe dos gastos semanais) mas ela só existia na página de Fornecedores → "esc is not defined".
- Pendente (grupo 🟡/🔴 da auditoria): XSS por texto da planilha, senhas e CPFs no código público, link do Google (`gstatic`) como logo padrão, aviso falso "leitura em andamento" na abertura, cabeçalho/menu do celular, acessibilidade (rótulos, contraste, `<main>`).

## v11.51 — 06/10/2026
- **O resumo do dia ("Como foi o dia?") agora abre 20 minutos ANTES DE FECHAR a loja, e não mais às 17:15 fixo.** O código tinha `min>=1035` (= 17h15) para todos os dias — por isso o resumo apareceu às 17:17 na terça e, no sábado (loja fecha 16h), só às 17:15, mais de uma hora depois do fechamento. Agora usa o horário de funcionamento da Configuração: fecha 18:00 → resumo às **17:40**; sábado fecha 16:00 → **15:40**; se o fechamento for alterado na Configuração (ex.: 19:00), o resumo acompanha (18:40).
- Continua abrindo uma vez por dia, e também se o sistema for aberto depois do horário (comportamento anterior). A antecedência (20 min) é a constante `BIOBEL_RESUMO_MIN_ANTES_DE_FECHAR` em `biobel-app.js`.
- Função renomeada `verificarResumoEquipe1715` → `verificarResumoEquipeFimDoDia` (o nome antigo tinha o horário errado embutido). A chave de armazenamento `biobel_resumo_1715_v1` foi mantida de propósito (trocar faria o resumo reaparecer no dia da mudança).
- Testado com o relógio simulado: terça 17:14/17:16/17:39 não abre, 17:40 e 17:41 abre; sábado 15:39 não, 15:41 abre; fechamento configurado para 19:00 (17:41 não, 18:41 abre); já mostrado hoje não repete; chave de ontem abre.

## v11.50 — 06/10/2026
- **"Movimento da loja" separa atendimentos da LOJA e ONLINE.** Os atendimentos online (coluna G "tipo de venda" = Online) entravam na mesma contagem dos presenciais e inflavam o "movimento da loja" (a faixa 15–25 e o status são uma referência de movimento de loja). Agora:
  - cada venda guarda o `tipo` (`'online'` | `'presencial'` | `null`) no `registrosVendas` (módulo `biobel-planilha-processamento.js`); o painel considera **online = tipo "online"** e **todo o resto (presencial ou em branco) = loja**;
  - o painel mostra a separação em cada cartão: "🏬 14 na loja · 💻 9 online"; mínimo/máximo: "dia 03.10 · 10 loja + 1 online"; média: "4 dias úteis encerrados · 13,0 loja + 5,3 online"; a faixa normal informa o que está contando;
  - **novo botão "💻 Online incluído" / "🏬 Só loja"** no cabeçalho do painel: escolhe se o online entra na conta de hoje, mínimo, média, máximo e status. **Padrão: incluído** (nenhum número mudou). A escolha fica guardada (`biobel_atendimentos_incluir_online`).
- Exemplo do efeito (dados de teste): hoje com online = 23 "🟢 Movimento normal"; só loja = 14 "🔴 Abaixo do esperado".
- Atendimentos sem vendedora continuam não contando. O cartão "Venda hoje" ainda conta online + loja juntos.

## v11.49 — 06/10/2026
- **Corrigido: "Meta do mês" mostrava o mesmo valor em "Faltam" e em "/dia"** (ex.: `Faltam R$ 40.493,84 · R$ 40.493,84/dia`). Causa: o cartão lia o número de dias restantes do TEXTO de um elemento da tela (`#metaDiasRestantes`, que guarda uma FRASE: "Hoje é dia 6 de 31. Faltam mais 22 dias úteis...") → `Number(frase)` = `NaN` → caía em "1 dia" → por dia = total. Agora usa a mesma regra do núcleo: **o que falta ÷ (dias úteis DEPOIS de hoje + a fração de hoje que ainda resta)**, sem domingos e sem feriados marcados em "dias atípicos"; a fração de hoje vem do horário da loja (abre 9h; fecha 18h, sábado 16h). Só conta o resto de hoje se a planilha aberta é do mês atual. Meta batida mostra "🎉 Meta batida!"; sem dias úteis: "sem dias úteis restantes". Passar o mouse mostra a base da conta. Verificado contra um cálculo independente em 7 situações (terça de manhã, com feriado, meio do expediente, sábado, domingo, último dia, meta batida).
- **Corrigido: cartão "Clima hoje" ficava em "—".** Dois defeitos somados: (1) `renderCompact` (a cada 60 s e a cada leitura da planilha) reescrevia o cartão com "—", apagando o que a previsão acabava de preencher; (2) a detecção automática do clima (`buscarClimaAutomaticoHoje`) **ficou sem nenhuma chamada desde a divisão em páginas (29/09)** — a chamada original ficava no fim do arquivo único. Agora o cartão tem um único "escritor" (`atualizarClimaKpiCompacto`) e mostra **condição + temperatura de agora + máx/mín + amanhã**: `☁️ Nublado · 23°` / `medido às 09:15 · máx 27° · mín 17° · amanhã ☀️ Sol 28°`. Nova função `getClimaAtualLoja()` (Open-Meteo, cache de 10 min; sem internet usa a última leitura de até 1 h). Marcação **manual** da loja continua mandando; a **automática** (feita de manhã) cede para a leitura de agora se o tempo virar (`biobel_clima_auto_marca`). Sem internet: "Sem previsão agora (internet?) · marque o clima na linha abaixo". A detecção automática roda ao abrir e a cada 30 min (marca o dia novo se a tela ficar aberta).
- **Corrigido: página de Configuração aparecia com TODOS os campos vazios**, mesmo com tudo salvo (meta do mês, meta de atendimentos, metas trimestral e anual, link "Trabalhe Conosco", e-mail da contadora). Na divisão em páginas a inicialização da aba Configuração perdeu 7 passos. Restaurada a sequência completa do arquivo único, com cada passo protegido em separado.
- **Nova ferramenta `tools/funcoes-orfas.js`:** lista funções definidas que ninguém chama (sintoma de "o liga sumiu"). Na versão anterior ela denuncia exatamente as 5 perdidas acima. Restam órfãs conhecidas, entre elas `salvarUltimaLeituraPlanilha` (perdeu a chamada no v11.33: o recurso "mostrar a última leitura salva" não funciona) — **não alterada** nesta versão.
- Observação: o dia 12/10 (feriado) só é descontado da meta se estiver marcado em Análises → "dias atípicos" (fica guardado no navegador de cada computador).

## v11.48 — 06/10/2026
- **Novas faixas dos avisos de venda** (`biobel-recognition.js`): acima de **R$ 150** → "Boa venda" (aviso pequeno, some sozinho); acima de **R$ 200** → "PARABÉNS — venda acima da média"; acima de **R$ 350** → "SUPER VENDA" (mensagem grande, dourada, com brilho). Antes eram só 2 faixas (> R$ 200 e > R$ 400 "MEGA"). "Acima de" é estritamente maior (R$ 150,00 não avisa; R$ 150,01 sim).
- **Valores e textos ficam todos na lista `FAIXAS` no topo do módulo** — para mudar um valor ou uma mensagem, edite só ali.
- **Só vendas de HOJE avisam.** Antes qualquer venda nova de qualquer dia entrava: abrir um mês antigo para comparar, ou corrigir uma venda antiga, podia disparar uma enxurrada de comemorações. Vendas de outros dias são marcadas como vistas em silêncio.
- **Fila de avisos:** vendas que chegam juntas aparecem uma de cada vez, **a maior primeiro** (antes se substituíam em menos de 1 segundo e a que sobrava na tela era a MENOR). Cada aviso fica um tempo mínimo (6 s / 8 s / 12 s); "Boa venda" some sozinha; "Parabéns" e "SUPER" ficam até fechar, a menos que haja outro esperando.
- **Sem enxurrada ao atualizar:** o histórico passou para `biobel_vendas_motivacionais_v3` (guarda também as vendas de R$ 150–200 e é acumulativo, não substituído). Aparelho que já usava a versão anterior recebe migração silenciosa. Aparelho novo comemora apenas a maior venda de hoje (antes comemorava a maior do MÊS INTEIRO, mesmo antiga).
- Só roda depois de uma leitura real da planilha (nunca com dados de exemplo). Nomes da planilha só por `textContent`. A hora saiu da assinatura da venda (preencher a hora depois não repete a comemoração).
- Interface de teste/ajuste no console: `window.biobelReconhecimento` (`faixas`, `faixaDe(valor)`, `tamanhoFila()`, `fechar()`).

## v11.47 — 06/10/2026
- **Cartão "Líder de hoje" ganhou o "Top 3 vendas do dia":** as três maiores **vendas individuais** do dia mostrado, com valor, vendedora e a hora lançada (🥇 R$ 450,00 · Alesandra · 10:20). É diferente do líder, que é quem **somou** mais no dia: ex. Clt lidera com R$ 460 (duas vendas) enquanto a maior venda foi da Alesandra (R$ 450).
- Segue o dia mostrado: "Top 3 vendas do dia" (hoje), "de ontem", "de anteontem" ou "de 03/10". Com menos de 3 vendas mostra só as que existem ("Top 2 vendas"); sem vendas, a lista some. Empate no valor: a venda mais cedo vem primeiro; venda sem hora vai por último; venda sem vendedora aparece como "sem vendedora".
- Dados já existiam (`registrosVendas`: valor, vendedora, hora); nenhum módulo foi alterado. Nomes da planilha entram só por `textContent` (testado com nome malicioso `<img onerror>`: aparece como texto, não executa). No celular o nome comprido quebra linha sem estourar o cartão.

## v11.46 — 06/10/2026
- **Cartão "Venda hoje" ganhou o "Último atendimento".** Mostra a hora da última venda lançada na coluna L ("temp") da planilha e há quanto tempo foi: "🕘 Último atendimento: 14:12 · há 48 min" ("agora há pouco" nos primeiros 2 minutos, "há 4h18" depois de 1 hora). O dado já existia (`ultimaVenda` de cada dia); faltava mostrar.
- Sem nenhuma venda lançada hoje: "🕘 Aguardando a primeira venda do dia". Se algumas vendas estão sem horário na coluna L: "· 2 sem horário" (avisa que o último pode estar mais tarde); se nenhuma tem horário: "horário não preenchido na planilha".
- Quando os números são de outro dia (ex.: ontem), mostra só a hora ("Último atendimento: 17:42"), sem o "há quanto tempo".
- A hora exibida é a que está na coluna L: reflete a hora do lançamento na planilha, não necessariamente a hora real da venda se o lançamento for feito depois.

## v11.45 — 06/10/2026
- **Corrigido: "Movimento da loja" (Visão Geral) não mostrava o histórico da planilha** (mínimo, média e máximo ficavam em "—" para sempre). Causa: `dias.reduce((a,b)=>b.n<a.n?b:a, null)` — o valor inicial `null` faz `a.n` dar `TypeError` assim que existe qualquer dia com dados, e o `catch(e){}` vazio engolia o erro sem deixar rastro.
- Segundo defeito no mesmo trecho: os rótulos "dia ..." usavam `min.d.d` (campo inexistente; o certo é `.dia`).
- **Mínimo e média agora contam só dias já encerrados** (hoje, em andamento, distorceria os dois: 3 atendimentos às 9h30 virariam o "mínimo histórico"); o máximo inclui hoje (um recorde de hoje aparece). Domingos continuam fora. O texto mostra "4 dias úteis encerrados".
- Quando **não existe aba de hoje**, o status deixa de ser o alarme "🔴 Abaixo do esperado" e passa a "⏳ Hoje ainda sem lançamentos"; o rótulo mostra o dia ("Hoje · ter 06/10"). Com a aba de hoje criada, a classificação por faixa continua igual.
- O `catch` agora registra `console.warn('Movimento da loja:', e)` em vez de calar.
- Em v11.44 foi afirmado que esse bloco "já era correto": só a parte do "Hoje" havia sido conferida, não o histórico.

## v11.44 — 06/10/2026
- **Visão Geral mostra de que dia são os números.** Antes o cartão dizia "Venda hoje" mesmo quando a aba de hoje ainda não existia: `diaHoje()` cai no último dia lançado e a tela apresentava os números de ontem como se fossem de hoje (ex.: 06/10 às 8h mostrando as vendas de 05/10).
- Cartões: "Venda de ontem · seg 05/10", "Líder de ontem · 05/10" (ou "Venda hoje · ter 06/10" quando é hoje; "Último dia lançado · sáb 03/10" quando há 3+ dias sem lançar). Quando os números não são de hoje aparece "⚠️ Hoje (06/10) ainda sem vendas lançadas". Meta do mês ganhou "· até 05/10".
- Comparativo diário: a coluna e o resumo deixam de dizer "Hoje" quando não é hoje ("Ontem · 05/10", "Ontem (05/10) acima da média").
- O bloco "Movimento da loja" já era correto (só conta a aba de hoje de verdade) e não foi alterado.
- Testado com o relógio simulado em 06/10 08:17 (abas só até 05.10), com a aba de hoje já criada, e com 3 dias sem lançar.

## v11.43 — 05/10/2026
- **Corrigido: sistema parado em "Conectando..." com tudo zerado (a planilha NÃO era o problema).** Causa: erro de sintaxe no `biobel-app.js` desde as 09:35 de hoje (commit "lembrete 09h30": `}` sobrando na linha 201; depois do v11.37, a função `iniciarAssistenteOperacional` ficou sem o `)();` final). O navegador descarta o arquivo inteiro, então nada rodava e a leitura da planilha nem era tentada. Os ~17 commits v11.25–v11.42 ("recuperação da leitura", modularização) tentaram corrigir o sintoma sem checar a sintaxe e não podiam funcionar.
- **Corrigida uma corrida de carregamento escondida atrás do erro:** o núcleo chamava `restaurarUltimaLeituraPlanilha` (que mora num módulo) já no carregamento, mas o `biobel-shell.js` injetava os módulos por JavaScript *depois*. Resultado: `is not defined`, o resto do `biobel-app.js` parava e o `render` bom nunca era instalado. Agora os 4 módulos (`biobel-recognition`, `biobel-planilha-leitura`, `-processamento`, `-comparacao`) são `<script>` no HTML, **antes** do `biobel-app.js` (10 páginas). O carregador dinâmico foi removido do shell.
- **Rede de proteção:** se o `biobel-app.js` não chegar ao fim, o shell mostra a faixa vermelha "O sistema não terminou de carregar" e o selo vira "🔴 Sistema com erro" (antes ficava "Conectando..." pra sempre).
- **`administracao.html` voltou a funcionar:** desde 01/10 16:20 (commit "refina visual da administracao") as 6 aspas `\\'` (barra dupla) nos botões de Funcionários fechavam a string cedo e todo o script da página morria. Corrigido para `\'`.
- `backup.html`: faltava carregar a biblioteca XLSX (falhava ao tentar ler a planilha); `config.html`: `</div>` sobrando removido; `dashboard.html`: linha morta (`kpiCaixaSub`, cartão que não existe mais) interrompia o `renderCompact` e deixava os atalhos do calendário comercial sem preencher.
- **Ferramentas:** novo `tools/checar-sintaxe.js` (1 segundo: sintaxe de todo `.js` e de todo `<script>` inline, ordem dos módulos, scripts inexistentes, `<style>` aninhado); novo workflow pronto em `tools/github-validar.yml` (roda sozinho a cada envio; precisa ser copiado para `.github/workflows/validar.yml` pelo site do GitHub — o token das IAs não tem permissão de workflow; ainda NÃO está ativo); `tools/validar.js` agora aceita o `?v=` no endereço dos scripts, **checa a sintaxe dos `.js` externos** (antes não checava), confere a ordem dos módulos e reconhece funções definidas por atribuição (`window.nome = ...`). `tools/mapa.js` enxerga os módulos.
- Avisos de venda (`biobel-recognition.js`) testados: > R$ 200 "PARABÉNS", > R$ 400 "MEGA PARABÉNS"; não existe aviso por "acima da média". Na primeira abertura em um aparelho, celebra a maior venda do mês inteiro.

## v11.42 — 05/10/2026
- Corrigido o selo de versão da Visão Geral, que estava fixo em v11.31 apesar do sistema já estar em v11.41.
- O selo da página agora é sincronizado automaticamente com a versão central do shell.
- Corrigido o fluxo de carregamento da planilha para que falhas no carregamento dos módulos não deixem o painel preso indefinidamente em “Conectando...”.
- Adicionado limite de 12 segundos para carregamento de módulos compartilhados e tratamento seguro do erro.
- Mantidos os dados, regras de negócio e fallbacks existentes da leitura da planilha.

## v11.41 — 05/10/2026
- Auditoria estrutural final da modularização: não restam declarações duplicadas de funções no `biobel-app.js`.
- O núcleo mantém somente a coordenação da aplicação; leitura, comparação, processamento e extratores da planilha ficam em módulos dedicados.
- Cache-busting final alinhado para v11.41 em todas as páginas e módulos compartilhados.
- Registro do Service Worker e cache PWA alinhados para v11.41.
- Mantidos os comportamentos de impressão, armazenamento, menus, formulários e regras de negócio existentes.

## v11.40 — 05/10/2026
- Unificada a conversão dos valores de pagamento das linhas de venda com `valorPagamentoDaLinha()`.
- Extratores de vendedores, quantidade de vendas, vendas individuais e tipos de venda agora aceitam tanto números quanto valores em texto, inclusive formatos monetários como `R$ 450,00`.
- O reconhecimento de vendas passa a receber a venda individual quando ela não vier como número nativo na leitura da planilha.
- Quantidade de itens por venda também passou a usar a mesma conversão segura.
- Nenhuma regra de limite do reconhecimento foi alterada: acima de R$ 200 e destaque acima de R$ 400 continuam iguais.
- Cache PWA e versão do shell atualizados para v11.40.

## v11.39 — 05/10/2026
- Carregamento dos módulos compartilhados passou a ser controlado por uma promessa de prontidão.
- `loadGoogleSheet()` agora aguarda o carregamento de leitura, processamento e comparação antes de iniciar a atualização.
- Isso elimina uma condição de corrida em conexões lentas, sem mudar o fallback Apps Script → XLSX.
- Cache PWA e registro do Service Worker atualizados para v11.39.

## v11.38 — 05/10/2026
- Versões dos scripts compartilhados alinhadas nas páginas do painel para v11.38.
- Registro do Service Worker deixou de apontar para a versão antiga v10.66 e passou a acompanhar o sistema atual.
- Mantido o cache PWA em v11.38.
- Nenhuma regra de negócio ou cálculo foi alterada nesta etapa.

## v11.37 — 05/10/2026
- Removido o bloco legado do lembrete 09:30, incluindo seus helpers e seu segundo timer.
- Mantida a implementação atual do assistente operacional 09:30, que usa as atividades escolhidas e concluídas do dia.
- Eliminada a execução periódica duplicada da verificação do popup.
- Cache PWA e versão do shell atualizados para v11.37.

## v11.36 — 05/10/2026
- Removidas declarações duplicadas antigas do núcleo `biobel-app.js`.
- Mantida a versão efetivamente ativa das rotinas de lembrete 09:30, formatação de horários, atualização automática da planilha e próxima ação.
- O comportamento executado pelo navegador permanece o da última declaração existente antes da limpeza.
- Cache PWA e versão do shell atualizados para v11.36.

## v11.35 — 05/10/2026
- Extratores de vendas, pagamentos, horários, turnos, produtos, gênero, vendedores e fechamento de caixa foram concentrados em `biobel-planilha-processamento.js`.
- Utilitários específicos da transformação das linhas da planilha também saíram do núcleo, reduzindo o acoplamento do `biobel-app.js`.
- Funções de horário usadas por outras áreas e `normalizarNomeAba()` permaneceram no núcleo para preservar dependências existentes.
- Nenhuma regra de cálculo dos extratores foi reescrita.
- Versão e cache PWA atualizados para v11.35.

## v11.34 — 05/10/2026
- Processamento diário da planilha modularizado em `biobel-planilha-processamento.js`.
- A função `processarLinhasDoDia()` foi retirada do núcleo sem alterar sua lógica, campos retornados ou chamadas existentes.
- Os extratores e utilitários usados pelo processamento permaneceram no `biobel-app.js` nesta etapa, evitando uma cadeia maior de dependências.
- Leitura, comparação, armazenamento, impressão e interface de negócio não foram reescritos.
- Cache PWA e versão do shell atualizados para v11.34.

## v11.33 — 05/10/2026
- Leitura principal da planilha modularizada em `biobel-planilha-leitura.js`, retirando do núcleo as rotinas de Apps Script, XLSX e Google Visualization.
- `loadGoogleSheet()` passa a atuar como orquestrador, preservando a ordem de fallback **Apps Script → XLSX**, o bloqueio de leituras simultâneas e os efeitos após atualização bem-sucedida.
- Ajustado o timeout explícito da ponte principal para manter os 9 segundos usados antes da modularização.
- Removida a declaração duplicada de `fetchBiobelComTimeout()`; chamadas de rede continuam com seus timeouts explícitos.
- Nenhuma lógica de `processarLinhasDoDia()`, impressão, armazenamento de vendas ou interface de negócio foi alterada nesta etapa.
- Cache PWA atualizado para v11.33.

## v11.32 — 05/10/2026
- Modularização incremental da planilha: a rotina `lerDadosPlanilhaSemAtivar()`, usada para carregar meses históricos para comparação sem trocar a planilha ativa, foi movida para `biobel-planilha-comparacao.js`.
- Mantidas as dependências e o processamento existente por `processarLinhasDoDia()`, incluindo os caminhos Apps Script e XLSX.
- O carregamento principal da planilha, `loadGoogleSheet()`, não foi alterado nesta etapa.
- Cache PWA atualizado para v11.32.

## v11.31 — 05/10/2026
- Modularização segura: reconhecimento motivacional de vendas separado do núcleo `biobel-app.js` para `biobel-recognition.js`.
- Mantidas as funções públicas `mostrarReconhecimentoVenda()` e `verificarVendasMotivacionais()` e a chave `biobel_vendas_motivacionais_v2`.
- Preservados o evento `biobel:data-updated`, limite de R$ 200, destaque acima de R$ 400 e comportamento visual existente.
- Nenhuma lógica de planilha, armazenamento, impressão, menus ou formulários foi alterada.
- Cache PWA atualizado para v11.31.

## v11.30 — 05/10/2026
- Correção do leitor da planilha: a ponte do Apps Script não bloqueia mais a leitura direta quando estiver indisponível ou travada.
- Adicionado tempo limite na ponte; ao falhar, o sistema retorna automaticamente ao leitor XLSX tradicional.
- A rotina de dados foi restaurada para o comportamento anterior às últimas tentativas de correção, preservando os demais recursos.
- Versão/cache atualizados para v11.30.

## v11.28 — 05/10/2026
- Correção da leitura dos dados do Google Sheets usando o endpoint Google Visualization como caminho principal para as abas diárias DD.MM.
- Mantidos os caminhos alternativos por XLSX e Apps Script, com proteção contra travamentos.
- O dashboard continua preservando a última leitura válida quando uma sincronização falha.
- A estrutura de cada aba diária continua sendo processada pela mesma função central processarLinhasDoDia usada nas demais leituras.
- Versão/cache atualizados para v11.28.

## v11.27 — 05/10/2026
- Correção de atualização do dashboard: os scripts compartilhados da tela inicial passaram a usar identificadores de versão na URL (?v=11.27), reduzindo o risco de o navegador/PWA executar JavaScript antigo.
- Versão e cache do PWA atualizados para v11.27.
- Mantida a leitura direta do Google Sheets como primeiro caminho, com ponte Apps Script e recuperação como alternativas.
- Mantida a proteção para nunca substituir dados válidos por zeros quando uma sincronização falhar.

## v11.26 — 05/10/2026
- **Correção de regressão na atualização da planilha.** A leitura direta do Google Sheets voltou a ser o caminho principal, preservando o comportamento que já funcionava antes das melhorias recentes.
- A ponte do Google Apps Script agora é usada como segunda alternativa, e todas as chamadas externas possuem **tempo limite**, evitando que o cabeçalho permaneça indefinidamente em “Conectando...”.
- O modo de recuperação por Google Visualization permanece como terceiro recurso.
- O sistema guarda a **última leitura bem-sucedida** no navegador e a mantém visível quando uma atualização temporária falhar; uma falha de sincronização não transforma os indicadores em zero.
- Atualização automática continua a cada 60 segundos e pode ser acionada manualmente pelo botão/atalho existente.
- Cache do PWA renovado para **v11.26**.

## v11.25 — 05/10/2026
- **Corrigida a leitura da planilha do Google no painel.** Quando o download direto do XLSX ou a ponte do Google Apps Script falhar, o sistema tenta automaticamente um modo de recuperação pelas abas diárias do Google Visualization.
- A recuperação lê as abas do mês atual, reconstrói os dados usando o mesmo processador do sistema e só substitui os dados depois que a leitura encontra informações válidas.
- O Service Worker recebeu novo identificador de cache para forçar a atualização dos arquivos da v11.25.
- A versão **v11.25** passou a ser exibida de forma consistente no cabeçalho e na tela inicial.

## v11.23 — 05/10/2026
- **Impressão do recibo refeita de forma estrutural.** Causa da folha em branco (reproduzida em teste nas versões anteriores a 05/10, em A4, Carta, térmica 80 mm e 58 mm): `body.receipt-printing > *:not(#printReceipt){display:none}` esconde todo filho direto do `<body>`, mas o `#printReceipt` ficava DENTRO de um painel — o painel era escondido e o recibo ia junto (um `display:none` no pai vence qualquer `display:block!important` no filho).
- `garantirAreaRecibo()` (biobel-app.js): o recibo é sempre filho direto do `<body>`, criado na hora em páginas que não o têm. Isso também corrige **imprimir a semana da Equipe** e **Alt+P no Dashboard (mensal)**, que davam `Cannot set properties of null` desde a divisão em páginas (o `#printReceipt` só existia em `operacao.html`).
- `startReceiptPrint()`: não move mais o recibo na hora de imprimir (nada a restaurar); `afterprint` via `addEventListener` (cliques repetidos não empilham ouvintes); se `window.print()` falhar, a classe sai sozinha.
- CSS (biobel-app.css): efeito do modo de impressão **somente em `@media print`** (a tela normal nunca é afetada, nem se a classe ficar presa); uma única regra `@page` (antes havia duas conflitantes: 4mm e 8mm); `:root{color-scheme:light}` na impressão (o `color-scheme:dark` do `<head>` pintava a moldura da página de preto com "Gráficos de fundo" ligado); `min-height`/`height` do body zerados na impressão (o `min-h-screen` gerava página extra em papel de altura curta).
- Observação: `printDaily()` (fechamento "completo") é código morto — nenhuma tela o chama e o `#daySelect` não existe mais; segue assim.

## v11.11 — 03/10/2026
- **Corrigido bug na tela inicial:** o `<head>` do `dashboard.html` tinha um `<style>` aberto duas vezes (faltava um `</style>`). O navegador ignorava em silêncio a regra principal dos cartões de "Acesso rápido", que ficavam sem fundo, sem borda e com ícone/texto desalinhados. Agora um único bloco `<style>`.
- Tela inicial: botões de clima com destaque do escolhido; previsão dos próximos dias em 5 cartões (data, máxima/mínima, chuva em azul); barra de progresso da meta visível no tema escuro; divisor vazio da meta escondido quando não há resumo de hoje; títulos da Central de Inteligência sem a numeração solta (2, 3, 5, 10); atalhos em 2×2 no celular; título e barra de clima legíveis no modo claro.
- `tools/validar.js` ganhou a checagem nº 10: `<style>` aberto dentro de outro ou desbalanceado agora **reprova** (antes passava sem aviso).

## v10.87 — 01/10/2026
- Navegação principal reforça visualmente a página atual e usa aria-current.
- Página de Fornecedores passa a carregar o shell principal, com navegação completa e caminhos corretos para a pasta interna.
- Criada trilha de navegação nas páginas internas, incluindo Administração > Fornecedores.
- Adicionado indicador visual de carregamento da planilha e aviso de erro com botão para tentar novamente.
- Menu mobile passa a ter Mais áreas com Central, Análises, Alertas, Configuração, Administração, Fornecedores e Backup.
- Ações principais de salvar/adicionar recebem feedback visual temporário.
- Campos obrigatórios passam a ter contraste visual e indicação com * nos principais formulários.

## v10.86 — 01/10/2026
- Histórico de **Compras e boletos por fornecedor** ganhou coluna **Ações**.
- Fornecedores cadastrados agora podem ser **editados** ou **excluídos** diretamente do histórico.
- A exclusão é somente do cadastro do fornecedor; os boletos históricos continuam preservados.
- Fornecedores usados em boletos mas ainda não cadastrados recebem botão **Cadastrar** no próprio histórico.

## v10.85 — 01/10/2026
- Planejamento de Gastos por Semana passa a exibir **4 blocos semanais diretamente no resumo**.
- Adicionada **Média de referência** (total mensal ÷ 4) para servir como parâmetro de planejamento.
- A divisão real continua baseada nos **dias de vencimento**; as semanas não são artificialmente igualadas.

## v10.84 — 01/10/2026
- Menu da Administração reorganizado para facilitar a navegação.
- Criado atalho direto **📅 Gastos por semana**.
- Criado atalho direto **📊 Mês a mês**.
- Os dois atalhos usam âncoras próprias para abrir somente a seção correspondente, evitando que o usuário precise procurar no meio dos outros cards.

## v10.83 — 01/10/2026
- Ativação automática do **Planejamento de Gastos por Semana** ao abrir a Administração.
- Mantidas as faixas **1–7, 8–15, 16–23 e 24–fim do mês**, com fixos e boletos/parcelas separados.

## v10.82 — 01/10/2026
- Adicionada a seção **Planejamento de Gastos por Semana** na Administração.
- Divide o mês em quatro faixas: **1–7, 8–15, 16–23 e 24–fim do mês**.
- Cada semana mostra **gastos fixos**, **boletos/parcelas**, o **total previsto** e os itens que vencem naquela faixa.
- Incluído seletor para consultar o mês atual e meses próximos.
- Gastos sem dia de vencimento ficam em uma área separada e não são atribuídos a uma semana por suposição.

## v10.81 — 01/10/2026
- Planejamento Financeiro — Mês a Mês reorganizado em **cartões por mês**, substituindo a tabela muito larga que causava sobreposição visual.
- Cada mês agora separa claramente **Custos** e **Faturamento**, com gasto previsto, faturamento mínimo, meta com lucro, faturado, falta e status.
- Adicionada barra de progresso do faturamento da meta.
- Layout adaptado para computador e celular.

## v10.80 — 01/10/2026
- Corrigido o resumo financeiro da Administração para considerar **boletos/parcelas pelo mês de vencimento**.
- Uma compra parcelada não é mais somada inteira no mês atual; cada parcela entra no respectivo mês.
- DRE simplificado passou a deixar claro que os gastos variáveis são as parcelas/boletos do mês atual.
- Resumo superior reorganizado em dois blocos: **Custos previstos do mês** e **Resultado do mês**.
- Corrigida uma duplicidade do indicador de “último salvamento” no resumo.

## v10.79 — 01/10/2026
- Área de **Funcionários** reorganizada em subtabs: **Ativos, Cadastro, Consulta, Desligamentos e Ex-funcionários**.
- A aba **Ativos** mostra rapidamente quem está na equipe e o vínculo atual.
- **Cadastro** concentra os dados das funcionárias.
- **Consulta** concentra férias, recesso e hora extra.
- **Desligamentos** reúne os registros de saída e a exportação dos PDFs.
- **Ex-funcionários** mantém o arquivo histórico separado.

## v10.78 — 01/10/2026
- Corrigida a barra de atalhos da Administração que estava posicionada como sticky e podia sobrepor visualmente os cards durante a rolagem.
- A barra agora permanece no fluxo normal da página, com fundo e borda próprios para separar os atalhos do conteúdo.

## v10.77 — 01/10/2026
- Nova aba **Análise por tipo** na área de Fornecedores.
- Mostra gasto por tipo de produto, quantidade de boletos, quantidade de fornecedores e participação em relação ao maior gasto classificado.
- Mostra quais tipos ainda não têm nenhuma compra registrada.
- Adicionado **Geral — produtos misturados** para compras com vários tipos no mesmo boleto.
- Boletos antigos sem tipo informado continuam separados como **Não informado**, sem classificação automática inventada.

## v10.76 — 01/10/2026
- Adicionado o campo **Tipo de Produto** ao cadastro de Boletos de Fornecedores, posicionado ao lado do valor.
- Incluídas as categorias usadas na planilha: cabelo / Creme e shapoo e etc, Cabelo/acessorios, shampoo, Creme, Coloração/Tinta, Perfume, Unha, maquiagem e shampoo e cond.
- O tipo de produto passa a ser salvo no boleto, carregado na edição, pesquisável e incluído na exportação CSV.

## v10.75 — 01/10/2026
- Backup completo e automático passam a verificar explicitamente Gastos Fixos (biobel_adm_gastos_fixos).
- A tela de Backup agora informa claramente que os gastos fixos fazem parte do backup.
- Conferência de dados críticos foi ampliada de 3 para 4 itens.

## v10.74 — 01/10/2026
- Criado **Planejamento Financeiro — Mês a Mês** na Administração.
- Mostra gastos fixos mensais, boletos/variáveis por mês, outros custos mensais cadastrados e gasto previsto.
- Calcula **faturamento mínimo** para cobrir os gastos cadastrados.
- Permite definir uma **meta de lucro mensal** e calcula o faturamento necessário para atingir essa meta.
- Mostra o faturamento já registrado no mês atual e quanto ainda falta faturar.
- Os boletos são distribuídos no mês pelo vencimento; quando não há vencimento, usa-se a data de criação como referência.
- Mantida a observação de que comissões sobre vendas e taxas de cartão podem aumentar o faturamento real necessário.

## v10.73 — 01/10/2026
- Boletos cadastrados na área exclusiva de Fornecedores continuam sendo a fonte do **Gasto Variável** da Biobel.
- O resumo financeiro da página de Fornecedores passa a mostrar total dos boletos, pendentes, pagos e quantidade de registros.
- Adicionar, editar, marcar como pago e excluir boleto atualizam a integração do total de gastos variáveis.
- Administração continua usando a mesma base `biobel_adm_boletos`, sem duplicação.

## v10.71 — 01/10/2026
- Cadastro de Fornecedores reorganizado na ordem solicitada: **Cadastrar Boleto → Cadastrar Fornecedor → Cadastrar Marca**.
- O formulário completo de boleto foi restaurado na página exclusiva de fornecedores, com parcelamento, vencimento, recorrência, observações e comprovante.
- Fornecedores possuem **Editar** e **Excluir** em cada registro.
- Marcas possuem **Editar** e **Excluir** em cada registro.
- Mantido o compartilhamento com as bases de dados já existentes, sem criar cadastro paralelo.

## v10.69 — 01/10/2026
- Usuário **Alesandra** passa a ser perfil **Master** da Biobel.
- Um único login da gerência agora autentica simultaneamente o painel normal e a área administrativa.
- O perfil Master mantém acesso às áreas internas, incluindo Fornecedores, sem novo login.
- Ao sair da gerência, a sessão integrada também é encerrada.

## v10.67 — 01/10/2026
- Área de **Fornecedores** separada em página própria: `administracao/fornecedor.html`.
- Cadastro, contatos, compras/boletos e conferência ficaram organizados em áreas independentes.
- Administração ganhou acesso direto para abrir a nova página de fornecedores.
- A nova página usa as mesmas bases locais existentes (`biobel_cadastros_adm` e `biobel_dados_fornecedores`), evitando duplicação de dados.
- Service Worker atualizado para incluir a nova página.

## v10.66 — 01/10/2026
- Área de Fornecedores separada em abas: **Boletos, Cadastros, Conferência e Histórico**.
- Criada conferência automática de boletos para apontar vencidos, sem marca, sem fornecedor, sem valor e possíveis duplicidades.
- Cadastros de marcas e fornecedores agora ficam estruturalmente separados do formulário de boletos.
- Registros de funcionários deixam de ser usados como fonte automática de fornecedores.

## v10.65 — 01/10/2026
- Nova aba **🏷️ Cadastros — Marcas e Fornecedores** na Administração.
- Marcas já conhecidas, marcas usadas em boletos e fornecedores já existentes são aproveitados automaticamente no cadastro.
- Novos fornecedores e marcas passam a aparecer automaticamente nas opções de boletos.
- Dados de contato do fornecedor são sincronizados com o cadastro existente.
- Interface responsiva para desktop e celular.

## v10.64 — 01/10/2026
- Criada página exclusiva **💾 Backup** em `backup.html`, acessível diretamente sem entrar em Configuração.
- Nova página reúne download de backup, restauração, backup automático e conferência dos dados protegidos.
- Adicionado acesso direto ao Backup no cabeçalho do sistema.
- UI, registro do Service Worker e cache PWA alinhados em v10.64.

## v10.63 — 01/10/2026
- Cadastro de boletos passa a explicar claramente o significado de **Quantidade do produto** e **Validade do produto**.
- Orientação fixa adicionada ao formulário para evitar dúvidas no preenchimento.
- Campos de quantidade e validade receberam exemplos e descrições acessíveis.

## v10.62 — 01/10/2026
- Backup completo e automático passam a registrar explicitamente a presença de dados de fornecedores, boletos e padrões de parcelamento.
- Tela de Backup atualizada para informar que dados de fornecedores também são preservados.
- Novo boleto em 1x recebe automaticamente vencimento sugerido para 30 dias após a data do cadastro quando o campo estiver vazio.

## v10.61 — 01/10/2026
- Novo design da área de Boletos de Fornecedores, com resumo de total, pendentes, pagos e valor pendente.
- Formulário de boletos reorganizado para facilitar o cadastro.
- Parcelamento ampliado de 1x/2x/3x para 1x/2x/3x/4x.
- Parcelas 4x usam sugestões de vencimento editáveis e divisão automática do valor total.
- Anexos de boleto/comprovante agora aceitam PDF além de JPG/PNG; PDFs anexados podem ser visualizados dentro do sistema.

## v10.60 — 01/10/2026
- Central Operacional passa a informar explicitamente a fonte dos dados e o período exibido.
- Novo bloco “Como entender” explica de onde vêm faturamento, atingimento, atendimentos e média por venda.
- Novo bloco “O que a Central está dizendo” traduz os indicadores em linguagem simples.
- Reforçada a separação visual entre dados atuais e histórico/comparações.

## v10.59 — 01/10/2026
- Central Operacional reorganizada em três níveis: Agora, Gestão e Administração.
- Novo bloco "Precisa da sua atenção" para pendências operacionais.
- Layout desktop com grid de 12 colunas e adaptação preservada para mobile.
- Formulários da Central com labels visíveis, foco acessível e campos mais claros.
- Botões de ações e estados visuais mais consistentes.
- Dados locais da Central migrados sem perder registros anteriores.
- UI, registro do Service Worker e cache PWA alinhados na mesma versão.

## v10.58 — 01/10/2026
- **Corrigido bug grave:** a Central Operacional (e o card "Central de Inteligência" do Dashboard) mostrava faturamentos astronômicos (ex.: R$ 77 quatrilhões) — as funções de conversão de número (`n()` em `central-operacional.js`, `num()` em `inteligencia-operacional.js`) foram feitas pra ler texto brasileiro ("1.923,08"), mas os valores da planilha já chegam como número puro; ao "converter" um número que já estava certo, o ponto decimal era removido, inflando cada valor em ~100x. Corrigido checando o tipo antes de converter.
- Design da Central Operacional reformulado pra usar a mesma paleta de cores, cards e botões do resto do sistema.
- Removidas duas versões antigas (v10.39, v10.48) que tinham ficado fixas no texto da própria página da Central, desatualizadas em relação à versão real do sistema.

## v10.57 — 01/10/2026
- A área de comparação passa a ser carregada automaticamente ao abrir a subaba Comparar.
- Meses históricos, como Setembro, podem ser preparados para comparação sem alterar a planilha ativa.

## v10.56 — 01/10/2026
- Meses históricos podem ser carregados em segundo plano para comparação sem trocar a planilha ativa.
- Setembro 2026 ganha ação direta “↔ Comparar”.
- Interface diferencia claramente mês em uso de mês histórico.

## v10.55 — 01/10/2026
- Redesign da área de planilhas mensais com cartões mais claros e indicação da planilha em uso.
- Remoção automática de duplicatas da mesma planilha na lista.
- Gráfico principal do dashboard com melhor hierarquia visual, legendas e tooltips.

## v10.54 — 01/10/2026
- Outubro 2026 passa a ser a planilha padrão do sistema.
- Outubro 2026 é cadastrado automaticamente na lista de planilhas salvas.
- Versão exibida no shell e cache PWA atualizados para v10.54.

## v10.53 — Restauração da Visão Geral completa
- **Correção:** a Visão Geral completa volta a aparecer por padrão no Dashboard.
- **Correção:** remove uma preferência antiga que podia deixar todo o conteúdo avançado escondido sem o usuário ter escolhido isso.
- **Mantido:** o botão permite alternar para o modo simples quando desejado.
- **Preservado:** nenhum dado de vendas, metas ou configurações é removido nessa migração; apenas a preferência de visualização antiga é limpa uma única vez.

## v10.52 — Resumo secundário no fechamento de caixa
- **Novo:** no Fechamento Rápido, acima dos valores do caixa, aparece um resumo do dia selecionado.
- **Mostra:** posição do dia no mês, quantidade de atendimentos, quem trabalhou e total vendido.
- **Dinâmico:** acompanha o dia escolhido no seletor do caixa.
- **Importante:** a equipe exibida segue a escala configurada (Alessandra manhã + Alessandra/Day à tarde; sábado juntas).

## v10.51 — Correção da posição de hoje no mês
- **Correção:** “Posição de hoje no mês” agora compara o faturamento do dia atual com os demais dias já lançados no mês.
- **Exemplo:** se 29/09 tem R$ 1.200,00 e está abaixo de outros 20 dias, mostra **21º de 25**.
- **Novo:** mostra quanto falta para ultrapassar o dia imediatamente acima no ranking.

## v10.50 — Posição acumulada do mês
- **Novo:** indicador de posição do mês conforme o faturamento acumulado atual é comparado com os meses anteriores registrados no histórico.
- **Dinâmico:** a posição é recalculada automaticamente conforme novas vendas entram.
- **Transparente:** mostra a posição no formato “Xº de Y meses” e informa quando há empate.

## v10.49 — Resumo rápido de hoje no Dashboard
- **Novo:** linha de indicadores no card de meta com vendido hoje, maior venda, menor venda, atendimentos, média entre atendimentos e ticket médio.
- **Novo:** a linha é calculada automaticamente com os registros do dia atual da planilha.
- **Importante:** “média entre atendimentos” usa os horários das vendas registradas e não representa a duração real do atendimento.

## v10.48 — Resumo executivo do dia na Central
- **Novo:** a Central passou a mostrar uma leitura gerencial simples do dia ou do último dia lançado.
- **Novo:** faturamento do dia, quantidade de atendimentos, média por venda e horário da primeira/última venda.
- **Novo:** atendimentos e valores separados por manhã, meio-dia e tarde.
- **Novo:** valores registrados por cada atendente no dia para facilitar a leitura rápida.
- **Mantido:** metas, tarefas, agenda, ocorrências, manutenção, contas, estoque e demais ferramentas da Central.
- **Importante:** os dados locais já existentes da Central continuam preservados.

## v10.47 — Filtro por dia e total da escala
- **Novo:** filtro no card de escala para alternar entre **Hoje**, qualquer dia lançado e **Total do período**.
- **Novo:** o total soma os atendimentos dos dias carregados e mantém a separação entre Alessandra e Day.
- **Mantido:** análise de ritmo, média entre registros e maiores intervalos continua disponível no comparativo.

## v10.46 — Comparativo individual de atendimentos e tempo
- **Novo:** cada turno mantém a contagem separada de atendimentos da Alessandra e da Day.
- **Novo:** além da quantidade, o card mostra a média de tempo entre os atendimentos de cada uma e o maior intervalo individual, quando há horários exatos registrados.
- **Mantido:** o comparativo da equipe continua mostrando ritmo geral, maior intervalo e divisão da carga do período.
- **Importante:** os tempos são calculados pelos horários das vendas registradas e não representam, por si só, a duração real de cada atendimento.


## v10.45 — Escala de atendimento e ritmo por atendente
- **Novo:** card "Hoje — escala e ritmo de atendimento" na Análises.
- **Novo:** seg–sex considera Alessandra sozinha pela manhã e Alessandra + Day à tarde.
- **Novo:** sábado considera Alessandra + Day juntas no mesmo turno.
- **Novo:** calcula atendimentos do período, ritmo da equipe, carga de trabalho disponível por atendimento e divisão por atendente.
- **Novo:** mostra maior e segundo maior intervalo real entre registros com horário em cada turno.
- **Importante:** o sistema não chama isso de duração real do atendimento; é uma análise de ritmo/carga baseada nos horários registrados na planilha.
- **Interno:** registros de venda passam a guardar o horário exato para permitir essa separação por turno e funcionária.
## v10.42 | 🐛🔧 Dois bugs críticos corrigidos + documentação atualizada
- **Corrigido:** código JavaScript duplicado (~70 KB, cópia do próprio biobel-app.js) que tinha
  sobrado colado por engano dentro do `<body>` das 9 páginas do painel, fora de qualquer
  `<script>` — o navegador mostrava aquele código como texto visível na tela. Removido de
  todas as 9 páginas.
- **Corrigido:** o menu de navegação só abria a página inicial. Causa: uma linha em
  `biobel-app.js`, no nível raiz do arquivo (roda ao carregar, em todas as páginas),
  assumia um elemento (`daySelect`) que só existe no Dashboard, sem proteção — o erro
  travava o carregamento do script inteiro nas outras 8 páginas, então o conteúdo delas
  nunca ficava visível. Corrigido com `?.`; verificado que não havia outros pontos com o
  mesmo risco (checado com simulação real da execução do script, página por página).
- `tools/validar.js` atualizado para entender scripts compartilhados entre páginas
  (`<script src="arquivo.js">` local) e não dar mais falso positivo de "handler não existe"
  nessa arquitetura nova.
- Documentação (`AGENTS.md`, `docs/ESTRUTURA.md`, `docs/CONVENCOES.md`, `docs/PUBLICACAO.md`)
  reescrita para refletir a divisão em 9 páginas com JS/CSS compartilhados — a versão anterior
  ainda descrevia o painel como um arquivo único.

## v10.41 | 🛠️ Correções da nova arquitetura
- Corrigidos caminhos da logo nas páginas do painel para funcionar corretamente no GitHub Pages.
- Atualizado o cache do PWA para incluir os JS/CSS compartilhados usados pelas páginas separadas.
- Mantida a estrutura de dados e a planilha existentes.

| v10.40 | 🧩 Painel dividido em páginas independentes com núcleo compartilhado: HTMLs separados por área, JavaScript/CSS compartilhados, links diretos, login de sessão mantido e PWA atualizado. |
| v10.39 | 🧩 Preparação da migração para páginas independentes e núcleo compartilhado. |
| v10.26 | 🎨 Refinamento visual do painel: identidade da Biobel mais consistente, cards com melhor hierarquia, navegação mais clara, controles padronizados, gráficos/tabelas com menos ruído e ajustes de leitura no celular. |
| v10.25 | 🛡️ Reforço de atualização do PWA/cache: o dashboard registra o service worker com versão de script e `updateViaCache: 'none'`, e o cache offline sobe para v6 para reduzir o risco de o painel ficar preso em uma versão antiga. |
| v10.24 | 📊 Novo gráfico diário separando vendas por manhã, meio-dia e tarde; ⏱️ análise dos intervalos entre vendas registradas, incluindo a janela 15h–15h45; 📅 correção do agrupamento semanal para segunda–domingo e remoção de vários cálculos presos ao ano 2026. |
## v10.23 | 🧠 Central de Inteligência da planilha
- Criada uma central que trabalha **somente com os dados que já existem na planilha**, sem cadastro novo de produtos ou clientes.
- **Possíveis inconsistências:** cruza vendas, meios de pagamento, vendas individuais e diferença de caixa para apontar o que merece conferência.
- **Comparação automática:** mostra o último dia lançado x dia anterior x média dos dias anteriores, além de quantidade de vendas e ticket médio.
- **Explicação dos números:** transforma os dados do último dia em frases simples sobre faturamento, quantidade de vendas, ticket, pagamentos e dinheiro físico.
- **O que chamou atenção:** seleciona automaticamente fatos relevantes do período, sem precisar procurar manualmente na tabela.
- Versão publicada em **28/09/2026**.

## v10.22 | 🧾 Ponte de gravação do fechamento reforçada
- O registro do horário em **O26** agora usa **JSONP primeiro**, reduzindo falhas de CORS no navegador.
- O painel informa quando a ponte está ausente ou quando a gravação não é confirmada.
- Adicionada a ponte oficial em apps-script/biobel-bridge.gs, limitada a gravações em **O26** nas abas DD.MM.
- Versão publicada em **28/09/2026**.

## v10.21 | 🧾 Registro automático do horário do fechamento
- Ao imprimir o **fechamento diário**, registra automaticamente o horário em **O26** da aba correspondente ao dia.
- A impressão não fica travada esperando a internet.
- Em caso de falha temporária, o registro fica pendente no aparelho e é reenviado quando a ponte do Apps Script voltar a responder.
- Versão publicada em **28/09/2026**.

## v10.16 | 🔧 Navegação protegida de Configuração e Administração
- Corrigida a abertura das áreas **Configuração** e **Administração** pelo novo menu, com tratamento de erro e fallback.
- Reforçada a navegação no computador e no celular sem criar banco novo e sem alterar a origem dos dados da planilha.
- Versão exibida no painel atualizada para **v10.16**.

v10.15 | 🔧 Correção de botões e recuperação da planilha principal: corrigida a busca global, sincronizado o indicador de versão e reforçada a recuperação local da referência da planilha principal sem apagar planilhas cadastradas.
v10.14 | 🛠️ Correção crítica da tela inicial: removido fechamento acidental do script que fazia código aparecer na página. Restaurados os recursos inteligentes já existentes de clima/chuva, checklist de ações e aviso para preparar/cadastrar a planilha do próximo mês.
v10.13 | 🧠 Inteligência operacional: semáforo, comparador de períodos, meta progressiva, previsão de fechamento, evolução de vendedoras, calendário comercial, clima × vendas, detector de anomalias, ações recomendadas, relatório gerencial e busca global 2.0, todos aproveitando os dados já carregados da planilha e sem banco novo.\nv10.12 | 🧭 Central Operacional sem banco novo: tarefas, agenda, notificações, painel executivo, tendência de vendas, simuladores de meta/comissão, reconhecimento, contas/conciliação auxiliar, estoque com alerta de mínimo e sugestão de compra, ocorrências, manutenção, exportações e assistente interno baseado nos dados já carregados da planilha.\nv10.11 | ✨ UX de alto impacto: cabeçalhos contextuais por área, feedback visual para ações, áreas de toque mais confortáveis, proteção contra sobreposição da navegação mobile e refinamento do menu Mais.
v10.10 | 🧭 Navegação reorganizada por objetivo: novo menu desktop com Visão Geral, Operação, Equipe, Vendas e Administração; navegação mobile inferior com Início, Operação, Equipe, Vendas e Mais. Abas e funções antigas permanecem preservadas para reduzir risco.
v10.9 | 🛡️ Manutenção mais segura: validador reforçado para referências de arquivos, chaves `localStorage` e indicadores de dívida técnica, sem alterar dados existentes.
v10.8.1 | 🧩 Reorganização interna segura: criação de zonas de manutenção no `dashboard.html`, documentação do mapa de responsabilidades e proteção explícita da área de clima durante futuras refatorações.
v10.8 | 🧭 Organização inteligente: remove a duplicação do menu “Mais”, cria navegação móvel completa, agrupa a Administração por assunto e melhora a busca global com múltiplas palavras e relevância.
v10.7 | 📱 Refinamento mobile: cabeçalho mais enxuto, navegação adaptada para uso com uma mão, busca maior, atalhos compactos, cards mais densos, filtros roláveis, tabelas com primeira coluna fixa e ações com área de toque ampliada.
v10.6 | 🧭 Navegação reorganizada por objetivo: Visão Geral concentra análises e alertas, Caixa e Equipe ficam como áreas operacionais, Ferramentas agrupa Marketing & Vendas e Configuração, e ADM passa a se chamar Administração.
v10.5 | ✨ Refinamento UX/UI completo: hierarquia, microinterações, site público, cards de produto, CTA, mobile, acessibilidade e consistência visual.
v10.4 | 🧩 Componentes padronizados: cabeçalhos de cards, filtros, badges/tags, ações, estados vazio/carregando/desabilitado e comportamento mobile.
v10.3 | 🎨 Design System Biobel: padronização de cards, controles, espaçamentos, estados, navegação interna e comportamento mobile/desktop.
# 📜 Histórico de versões (resumo)

> Mais recente primeiro. A versão vigente está sempre no topo do painel e em **Configuração → 🆕 Novidades**.

| Versão | O que mudou |
|---|---|
| **v10.1** | 🌧️ Clima + "Sem Movimento": aviso de chuva com botão direto pra checklist e promoções; ações digitais primeiro na chuva; checklist espelhada no Dashboard. 📚 Repositório com `AGENTS.md`, `docs/`, `tools/validar.js`, `tools/mapa.js`. |
| **v10.2** | 🧭 Navegação reorganizada: novo menu **Ferramentas** com atalhos para áreas existentes; Campanhas saiu da fileira principal para reduzir poluição visual; nenhuma funcionalidade existente foi removida. |
| v10.0 | Checklist "Sem Movimento" ganha +5 ações (11 no total). |
| v9.9 | Comparativo de turnos inclui **meio-dia**; nasce a checklist "Sem Movimento? Faça Isso!" (reseta todo dia). |
| v9.8 | **Correção de rumo:** cards de turno passam a usar `d.porTurno` (já extraído da planilha) e o card manual de atendimentos foi removido. |
| v9.5–9.7 | (Etapa intermediária) cards de turno com entrada manual — substituída na 9.8. Lição: verificar se o dado já existe antes de criar. |
| v9.4 | Troca **automática** pra planilha do mês atual, uma vez por sessão. |
| v9.3 | Segurança/confiabilidade: aviso de armazenamento cheio, restaurar backup, validação de CPF/CNPJ, tela Novidades, indicador "Salvo às HH:MM". |
| v9.0–9.2 | Clima: cores, "amanhã (previsão)", tirinha de 7 dias, barras de correlação, correlação só de sábados, relatório PDF. |
| v8.7–8.9 | Fornecedores: busca, dados (telefone/CNPJ), ranking, gastos por marca, aviso de duplicado, exportar PDF/CSV. Clima automático (Open-Meteo). |
| v8.4–8.6 | Boleto 1x/2x/3x integrado ao formulário com datas sugeridas (30/45/60), memória de parcelamento por fornecedor, navegação da ADM por **isolamento de seção**. |
| v8.2–8.3 | Agenda de reuniões como grupo, lembrete de reunião, marcas de fornecedor, clima rápido no Dashboard, faturamento por dia da semana, atividades com links. |
| v8.0–8.1 | Compra parcelada; melhorias gráficas da Equipe. |
| v7.0–v7.9 | Textos de vaga, Dica do Dia, assistente guiado de desligamento, Modo Simples, Central de Ações Rápidas, "Desfazer", Campanhas, Atividades da Gerência. |
| v6.x | Grupos colapsáveis na ADM, arquivo de ex-funcionários, promoção estágio→CLT, folha de ponto com regra própria de sábado. |
| ≤ v5.9 | Base: fechamento diário, metas, comissões, gastos fixos, folha de ponto, calendário comercial, desligamento com PDF. |

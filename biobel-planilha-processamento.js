/* ============================================================
   BIOBEL — PROCESSAMENTO DE PLANILHAS
   v12.12 — colunas por cabeçalho, Pix QR Code, compatibilidade entre meses e datas atualizadas.
   Responsabilidade: transformar as linhas de uma aba diária
   em um registro normalizado para daysData.

   Dependências mantidas no núcleo:
   findPaymentTotals, extrairValorPorRotulo, textoNormalizadoPlanilha,
   obterValorCelulaPlanilha, valorPlanilhaPreenchido, numeroPlanilha,
   colunaExcel, extrairFechamentoCaixaDaPlanilha, extractSellerTotals,
   extractSellerDetalhes, countTransactions, extractTipoVendaTotais,
   extractProdutosVendidos, extractHorariosPico, extractTurnos,
   extractGeneroTotais, extractVendasIndividuais,
   extractPrimeiraUltimaVenda, extractHorariosVendas,
   extractRegistrosVendas.
   ============================================================ */

/* ============================================================
   COLUNAS DA PLANILHA — compatibilidade entre meses
   Dezembro/2026 adicionou Pix QR Code e deslocou os campos de venda.
   A leitura pelo cabeçalho mantém os meses anteriores funcionando.
   ============================================================ */
function normalizarCabecalhoVenda(valor){
 return String(valor??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
}
function obterColunasVenda(rows){
 const antigas={dinheiro:[1],debito:[2],credito:[3],pix:[4],vendedora:5,tipo:6,produto:7,quantidade:8,genero:9,turno:10,horario:11};
 let linhaCabecalho=-1;
 for(let r=0;r<Math.min(Array.isArray(rows)?rows.length:0,10);r++){
  const celulas=(rows[r]||[]).map(normalizarCabecalhoVenda);
  if(celulas.some(x=>x.includes('vendedora'))&&celulas.some(x=>x.includes('tipo')&&x.includes('venda'))){linhaCabecalho=r;break;}
 }
 if(linhaCabecalho<0)return antigas;
 const textos=(rows[linhaCabecalho]||[]).map(normalizarCabecalhoVenda);
 const indice=(teste,padrao)=>{const i=textos.findIndex((t,idx)=>idx>0&&teste(t));return i>=0?i:padrao;};
 const vendedora=indice(t=>t.includes('vendedora'),antigas.vendedora);
 const base=vendedora===6?6:5;
 const pix=textos.map((t,i)=>t.includes('pix')?i:-1).filter(i=>i>0);
 return {
  dinheiro:[indice(t=>t.includes('dinheiro'),1)],
  debito:[indice(t=>t.includes('debito'),2)],
  credito:[indice(t=>t.includes('credito'),3)],
  pix:pix.length?pix:[4],
  vendedora,
  tipo:indice(t=>t.includes('tipo')&&t.includes('venda'),base+1),
  produto:indice(t=>t.includes('produto'),base+2),
  quantidade:indice(t=>t.includes('quantidade')||(t.includes('qt')&&t.includes('produto')),base+3),
  genero:indice(t=>t.includes('genero')||t.includes('sexo')||t==='mulher'||t==='homem',base+4),
  turno:indice(t=>t.includes('turno')||t==='manha'||t==='tarde'||t==='meio-dia'||t==='meio dia',base+5),
  horario:indice(t=>t.includes('temp')||t.includes('horario')||t==='hora',base+6)
 };
}
function somarColunasPagamento(linha,colunas){
 const c=colunas||obterColunasVenda([]);
 const indices=[...(c.dinheiro||[]),...(c.debito||[]),...(c.credito||[]),...(c.pix||[])];
 return indices.reduce((total,i)=>total+numeroPlanilha(linha?.[i]),0);
}
function processarLinhasDoDia(sheetName, rows){
 const colunas=obterColunasVenda(rows);
 const pagamentos=findPaymentTotals(rows,colunas);
 const initialInfo=extrairValorPorRotulo(rows,v=>textoNormalizadoPlanilha(v).includes('inicio do caixa'));
 const retiradaInfo=extrairValorPorRotulo(rows,v=>textoNormalizadoPlanilha(v).includes('retirada do caixa'));
 const reposicaoInfo=extrairValorPorRotulo(rows,v=>textoNormalizadoPlanilha(v).includes('reposicao de caixa'));
 const retiradaDinheiroInfo=extrairRetiradaDinheiroCaixa(rows);
 const outrasSaidasInfo=extrairValorAoLadoDoRotulo(rows,v=>textoNormalizadoPlanilha(v).includes('total de saida'));

 const {dinheiro,debito,credito,pix}=pagamentos;
 const totalPagamentos=dinheiro+debito+credito+pix;
 // Q2 é a célula oficial da venda total do dia na planilha atual.
 // Algumas leituras do Google/Apps Script não entregam o valor calculado da fórmula de Q2.
 // Por isso usamos os totais de pagamento como alternativa quando Q2 não estiver disponível.
 let vendaQ2=obterValorCelulaPlanilha(rows,1,16,0);

 // Fonte preferencial da venda diária: Q2. Se a fórmula não vier calculada,
 // usa a soma das formas de pagamento da mesma aba.
 let sales=vendaQ2>0?vendaQ2:totalPagamentos;
 let salesCelula=vendaQ2>0?'Q2':(totalPagamentos>0?'TOTAL_PAGAMENTOS':null);

 // Mantém o valor diário disponível aos componentes que exibem a venda do dia.
 if(sales>0 && (!Number.isFinite(vendaQ2) || vendaQ2<=0)){
  vendaQ2=sales;
 }

 // Fallback somente quando Q2 e os pagamentos não trouxeram valor.
 // Nesse caso, tenta localizar "Entrada do dia" nos formatos antigos.
 if(sales<=0){
  sales=0;
  salesCelula=null;
  for(let r=0;r<rows.length&&sales===0;r++){
   for(let c=0;c<(rows[r]?.length||0)&&sales===0;c++){
    const cel=rows[r]?.[c];
    if(typeof cel!=='string'||!textoNormalizadoPlanilha(cel).includes('entrada do dia')) continue;
    for(let cc=c+1;cc<Math.min(c+3,rows[r].length);cc++){
     const bruto=rows[r][cc];
     if(valorPlanilhaPreenchido(bruto)){ sales=numeroPlanilha(bruto); salesCelula=colunaExcel(cc)+String(r+1); break; }
    }
   }
  }
  if(sales===0&&valorPlanilhaPreenchido(rows[1]?.[16])){ sales=numeroPlanilha(rows[1][16]); salesCelula='Q2'; vendaQ2=sales; }
 }

 const fechamentoInfo=extrairFechamentoCaixaDaPlanilha(rows);
 const closing=fechamentoInfo.encontrado ? fechamentoInfo.valor : null;
 const fechamentoFormulaDetalhes={saldoInicial:Number(initialInfo.valor)||0,vendasDinheiro:Number(dinheiro)||0,reposicao:Number(reposicaoInfo.valor)||0,retiradaDinheiro:Number(retiradaDinheiroInfo.valor)||0,outrasSaidas:Number(outrasSaidasInfo.valor)||0};
 const fechamentoFormulaValor=fechamentoFormulaDetalhes.saldoInicial+fechamentoFormulaDetalhes.vendasDinheiro+fechamentoFormulaDetalhes.reposicao-fechamentoFormulaDetalhes.retiradaDinheiro-fechamentoFormulaDetalhes.outrasSaidas;
 const fechamentoFormulaDisponivel=!!(initialInfo.encontrado&&fechamentoInfo.encontrado&&outrasSaidasInfo.encontrado&&Math.abs(fechamentoFormulaValor-Number(closing))<0.02);

 const vendedoras=extractSellerTotals(rows,colunas);
 const vendedorasDetalhe=extractSellerDetalhes(rows,colunas);
 const qtdVendas=countTransactions(rows,colunas);
 const tipoVenda=extractTipoVendaTotais(rows,colunas);
 const produtos=extractProdutosVendidos(rows,colunas);
 const horarios=extractHorariosPico(rows,colunas);
 const {porTurno,porTurnoVend,totalComTurno}=extractTurnos(rows,colunas);
 const genero=extractGeneroTotais(rows,colunas);
 const vendasIndividuais=extractVendasIndividuais(rows,colunas);
 const {primeiraVenda,ultimaVenda}=extractPrimeiraUltimaVenda(rows,colunas);
 const horariosVendas=extractHorariosVendas(rows,colunas);
 const registrosVendas=extractRegistrosVendas(rows,colunas);
 const vendasSemHorario=registrosVendas.filter(v=>v.horario===null || v.horario===undefined).length;

 const diferencaVendasPagamentos=sales>0 ? sales-totalPagamentos : 0;

 return {
  dia:sheetName,
  initial:initialInfo.valor,
  initialEncontrado:initialInfo.encontrado,
  initialCelula:initialInfo.celula,
  sales,
  salesCelula,
  vendaQ2,

  withdrawals:retiradaInfo.valor,
  withdrawalsEncontrado:retiradaInfo.encontrado,
  withdrawalsCelula:retiradaInfo.celula,
  closing,
  closingEncontrado:fechamentoInfo.encontrado,
  closingCelula:fechamentoInfo.celula,
  fechamentoFormulaDisponivel,fechamentoFormulaValor,fechamentoFormulaDetalhes,
  dinheiro,debito,credito,pix,totalPagamentos,diferencaVendasPagamentos,
  vendedoras,qtdVendas,vendedorasDetalhe,tipoVenda,produtos,horarios,porTurno,porTurnoVend,totalComTurno,genero,
  vendasIndividuais,primeiraVenda,ultimaVenda,horariosVendas,registrosVendas,vendasSemHorario
 };
}

/* ============================================================
   Extratores e utilitários de transformação da planilha
   v11.35 — mantidos fora do núcleo da aplicação.
   Dependências externas preservadas: normalizarNome(),
   extrairHoraDoValor(), extrairFracaoTempo() e formatarHoraFracao().
   ============================================================ */
function findPaymentTotals(rows,colunas){
 const c=colunas||obterColunasVenda(rows);
 for(let r=0;r<rows.length;r++){
  if(String(rows[r]?.[0]??'').trim().toLowerCase()==='total'){
   const soma=indices=>indices.reduce((total,i)=>total+numeroPlanilha(rows[r]?.[i]),0);
   return {dinheiro:soma(c.dinheiro),debito:soma(c.debito),credito:soma(c.credito),pix:soma(c.pix)};
  }
 }
 return {dinheiro:0,debito:0,credito:0,pix:0};
}
function extractSellerTotals(rows,colunas){
 const c=colunas||obterColunasVenda(rows),totals={};
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  const vendedor=rows[r]?.[c.vendedora];
  if(!vendedor||typeof vendedor!=='string'||!vendedor.trim())continue;
  const nome=normalizarNome(vendedor),valor=valorPagamentoDaLinha(rows[r],c);
  if(valor>0)totals[nome]=(totals[nome]||0)+valor;
 }
 return totals;
}
function extractSellerDetalhes(rows,colunas){
 const c=colunas||obterColunasVenda(rows),detalhes={};
 const formas=[['dinheiro',c.dinheiro],['debito',c.debito],['credito',c.credito],['pix',c.pix]];
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  const vendedor=rows[r]?.[c.vendedora];
  if(!vendedor||typeof vendedor!=='string'||!vendedor.trim())continue;
  const nome=normalizarNome(vendedor);
  if(!detalhes[nome])detalhes[nome]={total:0,qtd:0,dinheiro:0,debito:0,credito:0,pix:0,dinheiroValor:0,debitoValor:0,creditoValor:0,pixValor:0};
  formas.forEach(([forma,indices])=>(indices||[]).forEach(col=>{
   const valor=numeroPlanilha(rows[r]?.[col]);
   if(valor>0){detalhes[nome].total+=valor;detalhes[nome].qtd++;detalhes[nome][forma]++;detalhes[nome][forma+'Valor']+=valor;}
  }));
 }
 return detalhes;
}
function extractTipoVendaTotais(rows,colunas){
 const c=colunas||obterColunasVenda(rows),totais={presencial:0,online:0,presencialValor:0,onlineValor:0};
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  const tipo=normalizarCabecalhoVenda(rows[r]?.[c.tipo]);
  if(tipo!=='presencial'&&tipo!=='online')continue;
  const valor=valorPagamentoDaLinha(rows[r],c);if(valor<=0)continue;
  totais[tipo]++;totais[tipo+'Valor']+=valor;
 }
 return totais;
}
function extractPrimeiraUltimaVenda(rows,colunas){
 const c=colunas||obterColunasVenda(rows);let primeira=null,ultima=null;
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  if(valorPagamentoDaLinha(rows[r],c)<=0)continue;
  const hora=extrairFracaoTempo(rows[r]?.[c.horario]);if(hora===null)continue;
  if(primeira===null||hora<primeira)primeira=hora;if(ultima===null||hora>ultima)ultima=hora;
 }
 return {primeiraVenda:formatarHoraFracao(primeira),ultimaVenda:formatarHoraFracao(ultima)};
}
function extractHorariosVendas(rows,colunas){
 const c=colunas||obterColunasVenda(rows),horarios=[];
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  if(valorPagamentoDaLinha(rows[r],c)<=0)continue;
  const hora=extrairFracaoTempo(rows[r]?.[c.horario]);if(hora!==null)horarios.push(hora);
 }
 return horarios.sort((a,b)=>a-b);
}
function extractGeneroTotais(rows,colunas){
 const c=colunas||obterColunasVenda(rows),totais={mulher:{qtd:0,valor:0},homem:{qtd:0,valor:0}};
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  const vendedor=rows[r]?.[c.vendedora];
  if(!vendedor||typeof vendedor!=='string'||!vendedor.trim())continue;
  const genero=normalizarCabecalhoVenda(rows[r]?.[c.genero]);
  if(genero!=='mulher'&&genero!=='homem')continue;
  const valor=valorPagamentoDaLinha(rows[r],c);if(valor<=0)continue;
  totais[genero].qtd++;totais[genero].valor+=valor;
 }
 return totais;
}
function extractTurnos(rows,colunas){
 const c=colunas||obterColunasVenda(rows),porTurno={},porTurnoVend={};
 const turnosValidos={manha:'manhã','meio-dia':'meio-dia','meio dia':'meio-dia',tarde:'tarde'};
 let totalComTurno=0;
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  const turno=turnosValidos[normalizarCabecalhoVenda(rows[r]?.[c.turno])];if(!turno)continue;
  const valor=valorPagamentoDaLinha(rows[r],c);if(valor<=0)continue;
  if(!porTurno[turno])porTurno[turno]={qtd:0,valor:0};
  porTurno[turno].qtd++;porTurno[turno].valor+=valor;totalComTurno++;
  const vendedor=rows[r]?.[c.vendedora];
  if(vendedor&&typeof vendedor==='string'&&vendedor.trim()){
   const nome=normalizarNome(vendedor);
   if(!porTurnoVend[turno])porTurnoVend[turno]={};
   if(!porTurnoVend[turno][nome])porTurnoVend[turno][nome]={qtd:0,valor:0};
   porTurnoVend[turno][nome].qtd++;porTurnoVend[turno][nome].valor+=valor;
  }
 }
 return {porTurno,porTurnoVend,totalComTurno};
}
function extractHorariosPico(rows,colunas){
 const c=colunas||obterColunasVenda(rows),porHora={};
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  const valor=valorPagamentoDaLinha(rows[r],c);if(valor<=0)continue;
  const hora=extrairHoraDoValor(rows[r]?.[c.horario]);if(hora===null||hora<0||hora>23)continue;
  const dinheiro=(c.dinheiro||[]).reduce((total,i)=>total+numeroPlanilha(rows[r]?.[i]),0);
  if(!porHora[hora])porHora[hora]={qtd:0,valor:0,dinheiro:0};
  porHora[hora].qtd++;porHora[hora].valor+=valor;porHora[hora].dinheiro+=dinheiro;
 }
 return porHora;
}
function extractProdutosVendidos(rows,colunas){
 const c=colunas||obterColunasVenda(rows),produtos={};
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  const produto=rows[r]?.[c.produto];if(!produto||typeof produto!=='string'||!produto.trim())continue;
  const nome=produto.trim(),quantidade=numeroPlanilha(rows[r]?.[c.quantidade]),valor=valorPagamentoDaLinha(rows[r],c);
  if(!produtos[nome])produtos[nome]={qtd:0,valor:0};
  produtos[nome].qtd+=quantidade>0?quantidade:1;produtos[nome].valor+=valor;
 }
 return produtos;
}
function countTransactions(rows,colunas){
 const c=colunas||obterColunasVenda(rows);let qtd=0;
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  if(valorPagamentoDaLinha(rows[r],c)>0)qtd++;
 }
 return qtd;
}
function extractVendasIndividuais(rows,colunas){
 const c=colunas||obterColunasVenda(rows),valores=[];
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  const valor=valorPagamentoDaLinha(rows[r],c);if(valor>0)valores.push(valor);
 }
 return valores;
}
function extractRegistrosVendas(rows,colunas){
 const c=colunas||obterColunasVenda(rows),registros=[];
 const turnosValidos={manha:'manhã','meio-dia':'meio-dia','meio dia':'meio-dia',tarde:'tarde'};
 for(let r=0;r<rows.length;r++){
  const rownum=rows[r]?.[0],label=String(rownum??'').trim().toLowerCase();
  if(label==='total')break;if(typeof rownum!=='number')continue;
  const valor=valorPagamentoDaLinha(rows[r],c);if(valor<=0)continue;
  const vendedorRaw=rows[r]?.[c.vendedora];
  const vendedora=(vendedorRaw&&typeof vendedorRaw==='string'&&vendedorRaw.trim())?normalizarNome(vendedorRaw):null;
  const turno=turnosValidos[normalizarCabecalhoVenda(rows[r]?.[c.turno])]||null;
  const qtdItensNumero=numeroPlanilha(rows[r]?.[c.quantidade]),qtdItens=qtdItensNumero>0?qtdItensNumero:null;
  const horario=extrairFracaoTempo(rows[r]?.[c.horario]);
  const tipoTxt=normalizarCabecalhoVenda(rows[r]?.[c.tipo]),tipo=(tipoTxt==='online'||tipoTxt==='presencial')?tipoTxt:null;
  registros.push({valor,vendedora,turno,qtdItens,horario,hora:formatarHoraFracao(horario),tipo});
 }
 return registros;
}

function numeroPlanilha(v){
 if(typeof v==='number' && Number.isFinite(v)) return v;
 if(v===null || v===undefined) return 0;
 let s=String(v).trim();
 if(!s) return 0;
 s=s.replace(/R\$/gi,'').replace(/\s/g,'');
 if(s.includes(',') && s.includes('.')) s=s.replace(/\./g,'').replace(',','.');
 else if(s.includes(',')) s=s.replace(',','.');
 else if((s.match(/\./g)||[]).length>1) s=s.replace(/\./g,'');
 const n=Number(s);
 return Number.isFinite(n) ? n : 0;
}

function valorPagamentoDaLinha(row,colunas){
 return somarColunasPagamento(row,colunas);
}


function colunaExcel(indiceZero){
 let n=Number(indiceZero);
 if(!Number.isFinite(n)||n<0) return '?';
 let s='';
 do{ s=String.fromCharCode(65+(n%26))+s; n=Math.floor(n/26)-1; }while(n>=0);
 return s;
}

function obterValorCelulaPlanilha(rows,r,c,profundidade){
 if(profundidade>3) return 0;
 const bruto=rows?.[r]?.[c];
 if(typeof bruto==='number' && Number.isFinite(bruto)) return bruto;
 if(bruto===null||bruto===undefined) return 0;
 const texto=String(bruto).trim();
 const ref=texto.match(/^=\$?([A-Z]{1,3})\$?(\d+)$/i);
 if(ref){
  const letras=ref[1].toUpperCase(), linha=Number(ref[2])-1;
  let col=0;
  for(let i=0;i<letras.length;i++) col=col*26+(letras.charCodeAt(i)-64);
  return obterValorCelulaPlanilha(rows,linha,col-1,profundidade+1);
 }
 return numeroPlanilha(bruto);
}

function valorPlanilhaPreenchido(bruto){
 if(typeof bruto==='number') return Number.isFinite(bruto);
 if(bruto===null||bruto===undefined) return false;
 const s=String(bruto).trim();
 if(!s) return false;
 return Number.isFinite(numeroPlanilha(bruto));
}

function textoNormalizadoPlanilha(v){
 return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
}

function ehRotuloFechamentoCaixa(v){
 const t=textoNormalizadoPlanilha(v);
 return ((t.includes('fechamento')&&t.includes('caixa')) ||
         t.includes('saldo final do caixa') ||
         t==='saldo final' ||
         t.includes('valor que ficou no caixa'));
}

function extrairFechamentoCaixaDaPlanilha(rows){
 const rotulos=[];
 for(let r=0;r<rows.length;r++){
  for(let c=0;c<(rows[r]?.length||0);c++){
   if(ehRotuloFechamentoCaixa(rows[r]?.[c])) rotulos.push({r,c});
  }
 }
 if(!rotulos.length) return {encontrado:false,valor:null,celula:null,rotulo:null};

 // A planilha já usa os dois formatos:
 // 26/09 -> rótulo acima e valor abaixo (M24 -> M25)
 // 28/09 -> valor acima e rótulo abaixo (M25 -> M26)
 // Portanto, só avaliamos células imediatamente ligadas ao rótulo e preferimos ABAIXO.
 for(let i=rotulos.length-1;i>=0;i--){
  const {r,c}=rotulos[i];
  const ordem=[
   {r:r+1,c},
   {r:r-1,c},
   {r,c:c+1},
   {r,c:c-1}
  ];
  for(const x of ordem){
   if(x.r<0||x.r>=rows.length||x.c<0) continue;
   const bruto=rows[x.r]?.[x.c];
   if(!valorPlanilhaPreenchido(bruto)) continue;
   return {
    encontrado:true,
    valor:numeroPlanilha(bruto),
    celula:colunaExcel(x.c)+String(x.r+1),
    rotulo:colunaExcel(c)+String(r+1)
   };
  }
 }
 const ultimo=rotulos[rotulos.length-1];
 return {encontrado:false,valor:null,celula:null,rotulo:colunaExcel(ultimo.c)+String(ultimo.r+1)};
}

function extrairValorPorRotulo(rows, predicado){
 for(let r=0;r<rows.length;r++){
  for(let c=0;c<(rows[r]?.length||0);c++){
   if(!predicado(rows[r]?.[c])) continue;
   for(const dr of [1,-1]){
    const rr=r+dr;
    if(rr<0||rr>=rows.length) continue;
    const bruto=rows[rr]?.[c];
    if(valorPlanilhaPreenchido(bruto)) return {encontrado:true,valor:numeroPlanilha(bruto),celula:colunaExcel(c)+String(rr+1)};
   }
  }
 }
 return {encontrado:false,valor:0,celula:null};
}

function extrairValorAoLadoDoRotulo(rows,predicado){
 for(let r=0;r<rows.length;r++)for(let c=0;c<(rows[r]?.length||0);c++){
  if(!predicado(rows[r]?.[c]))continue;
  for(const dc of [1,-1]){const cc=c+dc,bruto=rows[r]?.[cc];if(cc>=0&&valorPlanilhaPreenchido(bruto))return {encontrado:true,valor:numeroPlanilha(bruto),celula:colunaExcel(cc)+String(r+1)};}
 }
 return {encontrado:false,valor:0,celula:null};
}
function extrairRetiradaDinheiroCaixa(rows){
 for(let r=0;r<rows.length;r++)for(let c=0;c<(rows[r]?.length||0);c++){
  if(!textoNormalizadoPlanilha(rows[r]?.[c]).includes('retirada do caixa'))continue;
  for(let rr=r+1;rr<=Math.min(r+3,rows.length-2);rr++)for(let cc=c;cc<=Math.min(c+2,(rows[rr]||[]).length-1);cc++){
   if(normalizarCabecalhoVenda(rows[rr]?.[cc])!=='dinheiro')continue;
   const bruto=rows[rr+1]?.[cc];return {encontrado:true,valor:valorPlanilhaPreenchido(bruto)?numeroPlanilha(bruto):0};
  }
 }
 return {encontrado:false,valor:0};
}

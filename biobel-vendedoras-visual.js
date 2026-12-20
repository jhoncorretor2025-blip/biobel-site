/* Biobel — ranking, fotos e gráficos de vendedoras v12.26
   CORREÇÃO DO "AGUARDANDO DADOS..." ETERNO
   Causa: este módulo lia window.daysData, mas o app declara "let daysData" (variável global lexical),
   que NUNCA vira propriedade de window. Resultado: o módulo via sempre uma lista vazia.
   Agora: lê o dado real direto da variável do app; se o dado não chegar em X segundos (padrão 12 s)
   mostra erro explicado + botão "Tentar de novo"; gráficos ganham rótulos e nunca ficam em branco. */
(function(){
 'use strict';
 var COLORS=['#27d7a0','#4f9cff','#fbbf24','#fb7185','#a78bfa','#2dd4bf','#f97316','#e879f9'];
 var CHART_IDS=['graficoVendedorasBarras','graficoVendedorasPizza','graficoVendedorasEvolucao'];
 var MEDALS=['🥇','🥈','🥉'];
 var $=function(id){return document.getElementById(id)};
 var st={sig:'',chartsSig:'',drawingSig:'',failSig:'',waitTimer:null,kind:'',retrying:false};

 /* Tempo máximo de espera pelos dados. Para mudar: window.BIOBEL_VENDEDORAS_TIMEOUT_MS=20000 */
 function limitMs(){var v=Number(window.BIOBEL_VENDEDORAS_TIMEOUT_MS);return v>0?v:12000}
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function fmt(v){try{if(typeof window.money==='function')return window.money(v)}catch(e){}return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(v)||0)}
 function norm(s){var f=window.BiobelEquipeFotos;if(f&&typeof f.norm==='function')return f.norm(s);return String(s||'').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ')}

 /* LEITURA DOS DADOS — o ponto da correção.
    "daysData" é um "let" global do biobel-app: scripts posteriores enxergam o NOME, mas window.daysData não existe. */
 function readDays(){
  var a=null;
  try{if(typeof daysData!=='undefined'&&Array.isArray(daysData))a=daysData}catch(e){}
  if(!a&&Array.isArray(window.daysData))a=window.daysData;
  return a||[];
 }

 function avatar(n,size){
  var f=window.BiobelEquipeFotos;
  try{if(f&&typeof f.avatar==='function')return f.avatar(n,size)}catch(e){}
  var ini=(String(n||'?').trim().charAt(0)||'?').toLocaleUpperCase('pt-BR');
  return '<span aria-label="Avatar de '+esc(n)+'" style="width:'+size+'px;height:'+size+'px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:none;background:#26364b;color:#fff;font-weight:900;font-size:'+Math.round(size*.42)+'px;">'+esc(ini)+'</span>';
 }

 /* Mesmas fontes do ranking original do app: d.vendedoras (valor), d.vendedorasDetalhe (qtd).
    Se a planilha só trouxe registrosVendas, usa esses registros como alternativa. */
 function aggregate(days){
  var totals={},counts={},names={},perDay=[];
  days.forEach(function(d){
   var dayTot={},usedVend=false,usedDet=false;
   var vend=d&&d.vendedoras&&typeof d.vendedoras==='object'?d.vendedoras:null;
   if(vend)Object.keys(vend).forEach(function(n){var v=Number(vend[n])||0;if(!(v>0))return;var k=norm(n);if(!names[k])names[k]=n;totals[k]=(totals[k]||0)+v;dayTot[k]=(dayTot[k]||0)+v;usedVend=true});
   var det=d&&d.vendedorasDetalhe&&typeof d.vendedorasDetalhe==='object'?d.vendedorasDetalhe:null;
   if(det)Object.keys(det).forEach(function(n){var q=Number(det[n]&&det[n].qtd)||0;if(!(q>0))return;var k=norm(n);counts[k]=(counts[k]||0)+q;usedDet=true});
   var recs=Array.isArray(d&&d.registrosVendas)?d.registrosVendas:[];
   recs.forEach(function(r){
    var n=String(r&&r.vendedora||'').trim(),v=Number(r&&r.valor)||0;if(!n||!(v>0))return;var k=norm(n);
    if(!usedVend){if(!names[k])names[k]=n;totals[k]=(totals[k]||0)+v;dayTot[k]=(dayTot[k]||0)+v}
    if(!usedDet)counts[k]=(counts[k]||0)+1;
   });
   perDay.push({dia:d&&d.dia!=null?String(d.dia):'—',tot:dayTot});
  });
  return {totals:totals,counts:counts,names:names,perDay:perDay};
 }
 function dayOrder(dia){var m=String(dia).match(/(\d{1,2})\D+(\d{1,2})/);return m?Number(m[2])*100+Number(m[1]):1e9}

 /* ---------- mensagens e estados (nunca "aguardando" eterno) ---------- */
 function banner(){
  var el=$('bvEstado');if(el)return el;
  var anchor=$('infoSellerRanking');if(!anchor||!anchor.parentNode)return null;
  el=document.createElement('div');el.id='bvEstado';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
  el.style.cssText='display:none;background:#0b1728;border:1px solid #1e2c42;border-radius:12px;padding:12px 14px;margin-bottom:10px;font-size:12.5px;line-height:1.5;color:#cbd5e1';
  anchor.parentNode.insertBefore(el,anchor);
  el.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-bv-retry]');if(b){e.preventDefault();retry()}});
  return el;
 }
 function setBanner(kind,msg,withRetry){
  var el=banner();st.kind=kind||'';if(!el)return;
  if(!kind){el.style.display='none';el.innerHTML='';el.removeAttribute('data-kind');el.removeAttribute('data-erro');return}
  el.style.display='block';el.setAttribute('data-kind',kind);
  el.style.borderColor=kind==='erro'?'rgba(251,191,36,.5)':'#1e2c42';
  el.innerHTML='<div style="font-weight:700;color:'+(kind==='erro'?'#fbbf24':kind==='vazio'?'#cbd5e1':'#4f9cff')+'">'+msg+'</div>'+
   (withRetry?'<button type="button" data-bv-retry style="margin-top:8px;background:#2f78e0;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer">🔄 Tentar de novo</button>':'');
 }
 function chartStatus(id,msg){
  var c=$(id);if(!c)return;var wrap=c.parentElement;if(!wrap)return;
  var note=wrap.querySelector('.bv-chart-status');
  if(!note){note=document.createElement('p');note.className='bv-chart-status';note.style.cssText='position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:16px;margin:0;color:#93a3ba;font-size:12px;';wrap.appendChild(note)}
  note.textContent=msg;c.style.display='none';
 }
 function clearStatus(c){var n=c&&c.parentElement&&c.parentElement.querySelector('.bv-chart-status');if(n)n.remove();if(c)c.style.display='block'}
 function placeholders(msg){
  var el=$('infoSellerRanking');if(el)el.innerHTML='<p style="color:#93a3ba;font-size:13px;margin:0">'+esc(msg)+'</p>';
  CHART_IDS.forEach(function(id){chartStatus(id,msg)});
 }

 function startWait(){
  if(st.waitTimer)return;
  setBanner('carregando','⏳ Carregando as vendas da planilha… costuma levar poucos segundos.',false);
  placeholders('⏳ Carregando as vendas da planilha…');
  st.waitTimer=setTimeout(function(){
   st.waitTimer=null;if(readDays().length)return;
   var s=Math.round(limitMs()/1000);
   setBanner('erro','⚠️ Os dados da planilha não chegaram em '+s+' segundos. Pode ser internet instável, planilha fora do ar ou leitura que falhou. Nada foi perdido.',true);
   placeholders('Os dados não chegaram. Toque em “Tentar de novo”.');
  },limitMs());
 }
 function stopWait(){if(st.waitTimer){clearTimeout(st.waitTimer);st.waitTimer=null}}

 function retry(){
  if(st.retrying)return;st.retrying=true;
  stopWait();st.sig='';st.chartsSig='';st.drawingSig='';st.failSig='';
  var precisaPlanilha=!readDays().length||st.kind==='vazio';
  setBanner('carregando','⏳ Tentando de novo…',false);
  var p=null;
  try{if(precisaPlanilha&&typeof window.loadGoogleSheet==='function')p=window.loadGoogleSheet({silencioso:false})}catch(e){console.warn('[Biobel] Falha ao reler a planilha',e)}
  Promise.resolve(p).catch(function(e){console.warn('[Biobel] Falha ao reler a planilha',e)}).then(function(){
   st.retrying=false;render(true);
   if(!readDays().length)startWait();
  });
 }

 /* ---------- gráficos ---------- */
 function withTimeout(p,ms,msg){return new Promise(function(res,rej){var t=setTimeout(function(){rej(new Error(msg))},ms);Promise.resolve(p).then(function(v){clearTimeout(t);res(v)},function(e){clearTimeout(t);rej(e)})})}
 function ensureChart(){
  if(window.Chart)return Promise.resolve(window.Chart);
  var p;
  try{p=typeof window.biobelEnsureChart==='function'?window.biobelEnsureChart():Promise.resolve(window.biobelChartsReady).then(function(){return window.Chart})}catch(e){p=Promise.reject(e)}
  return withTimeout(p,limitMs(),'a biblioteca de gráficos demorou demais').then(function(C){if(!C)throw new Error('biblioteca de gráficos indisponível');return C});
 }
 function isShown(el){
  if(!el)return false;
  for(var n=el;n&&n.nodeType===1;n=n.parentNode){var cs=window.getComputedStyle?window.getComputedStyle(n):null;if(cs&&(cs.display==='none'||cs.visibility==='hidden'))return false}
  return true;
 }
 /* escreve o valor em R$ no fim de cada barra e o % em cada fatia da pizza */
 var valueLabels={id:'bvValueLabels',afterDatasetsDraw:function(chart){
  var type=chart.config&&chart.config.type;if(type!=='bar'&&type!=='doughnut')return;
  var ds=chart.data&&chart.data.datasets&&chart.data.datasets[0],meta=chart.getDatasetMeta(0);if(!ds||!meta)return;
  var total=(ds.data||[]).reduce(function(a,b){return a+(Number(b)||0)},0),ctx=chart.ctx;
  ctx.save();ctx.font='600 11px system-ui,-apple-system,sans-serif';ctx.textBaseline='middle';
  meta.data.forEach(function(el,i){
   var v=Number(ds.data[i])||0;if(!(v>0))return;
   try{
    if(type==='bar'){ctx.fillStyle='#dce5f2';ctx.textAlign='left';ctx.fillText(fmt(v),el.x+6,el.y)}
    else{var pct=total?v/total*100:0;if(pct<6)return;var p=el.tooltipPosition();ctx.fillStyle='#0b1220';ctx.textAlign='center';ctx.fillText(pct.toFixed(0)+'%',p.x,p.y)}
   }catch(e){}
  });
  ctx.restore();
 }};
 function draw(C,id,type,data,opts){
  var canvas=$(id);if(!canvas)return;
  var box=canvas.parentElement;if(box){box.style.height=id==='graficoVendedorasEvolucao'?'300px':'240px';box.style.minHeight=box.style.height;box.style.position='relative'}
  try{
   window.__bvCharts=window.__bvCharts||{};
   if(window.__bvCharts[id])window.__bvCharts[id].destroy();
   if(typeof C.getChart==='function'){var old=C.getChart(canvas);if(old)old.destroy()}
   clearStatus(canvas);
   window.__bvCharts[id]=new C(canvas.getContext('2d'),{type:type,data:data,plugins:[valueLabels],options:Object.assign({responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{labels:{color:'#cbd5e1',boxWidth:10,font:{size:10}}}}},opts||{})});
   return true;
  }catch(e){
   console.warn('[Biobel] Falha ao desenhar '+id,e);
   chartStatus(id,'Não foi possível desenhar este gráfico. Toque em “Tentar de novo” abaixo do título.');
   return false;
  }
 }
 function drawCharts(sig,labels,values,evo){
  if(st.chartsSig===sig||st.drawingSig===sig||st.failSig===sig)return;
  var cv=$('graficoVendedorasBarras');if(!cv||!isShown(cv.parentElement))return;   /* aba escondida: desenha quando abrir */
  st.drawingSig=sig;
  CHART_IDS.forEach(function(id){chartStatus(id,'⏳ Carregando gráfico…')});
  ensureChart().then(function(C){
   if(st.drawingSig!==sig)return;
   var palette=labels.map(function(_,i){return COLORS[i%COLORS.length]});
   var ok=[];
   ok.push(draw(C,'graficoVendedorasBarras','bar',{labels:labels,datasets:[{label:'Vendas',data:values,backgroundColor:palette,borderRadius:7,maxBarThickness:38}]},
    {indexAxis:'y',layout:{padding:{right:78}},scales:{x:{beginAtZero:true,ticks:{color:'#93a3ba',maxTicksLimit:4,callback:function(v){return fmt(v)}},grid:{color:'rgba(148,163,184,.12)'}},y:{ticks:{color:'#dce5f2'},grid:{display:false}}},plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return fmt(c.raw)}}}}}));
   ok.push(draw(C,'graficoVendedorasPizza','doughnut',{labels:labels,datasets:[{data:values,backgroundColor:palette,borderWidth:2,borderColor:'#101f34'}]},
    {cutout:'52%',plugins:{legend:{position:'bottom',labels:{color:'#cbd5e1',boxWidth:10,font:{size:10}}},tooltip:{callbacks:{label:function(c){var t=values.reduce(function(a,b){return a+b},0);return c.label+': '+fmt(c.raw)+' ('+(t?c.raw/t*100:0).toFixed(1)+'%)'}}}}}));
   ok.push(draw(C,'graficoVendedorasEvolucao','line',{labels:evo.labels,datasets:evo.series.map(function(s,i){return {label:s.name,data:s.data,borderColor:COLORS[i%COLORS.length],backgroundColor:COLORS[i%COLORS.length],tension:.25,pointRadius:3,pointHoverRadius:5,fill:false}})},
    {interaction:{mode:'index',intersect:false},scales:{x:{ticks:{color:'#93a3ba',maxRotation:0,autoSkip:true},grid:{display:false}},y:{beginAtZero:true,ticks:{color:'#93a3ba',maxTicksLimit:5,callback:function(v){return fmt(v)}},grid:{color:'rgba(148,163,184,.12)'}}},plugins:{tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+fmt(c.raw)}}}}}));
   st.drawingSig='';
   if(ok.every(Boolean)){st.chartsSig=sig;st.failSig='';var bb=banner();if(bb&&bb.getAttribute('data-erro')==='grafico')setBanner('')}else{st.chartsSig='';st.failSig=sig}
  }).catch(function(e){
   st.drawingSig='';st.chartsSig='';st.failSig=sig;
   console.warn('[Biobel] Gráficos indisponíveis',e);
   setBanner('erro','📉 Os gráficos não carregaram ('+esc(e&&e.message||'erro desconhecido')+'). O ranking continua correto.',true);
   var b=banner();if(b)b.setAttribute('data-erro','grafico');
   CHART_IDS.forEach(function(id){chartStatus(id,'Gráfico indisponível agora. Use “Tentar de novo”.')});
  });
 }

 /* ---------- ranking, insight e extras ---------- */
 function renderInsight(ranked,agg){
  var el=$('infoInsightVendedoras');if(!el)return;
  var first=ranked[0],topQ=null;
  Object.keys(agg.counts).forEach(function(k){if(!topQ||agg.counts[k]>agg.counts[topQ])topQ=k});
  if(first&&topQ&&first[0]!==topQ&&(agg.counts[first[0]]||0)>0&&agg.counts[topQ]>0){
   var tFat=first[1]/agg.counts[first[0]],tQtd=(agg.totals[topQ]||0)/agg.counts[topQ],nf=esc(agg.names[first[0]]||first[0]),nq=esc(agg.names[topQ]||topQ);
   el.style.display='block';
   el.innerHTML='<div style="background:rgba(39,215,160,.08);border:1px solid rgba(39,215,160,.3);border-radius:12px;padding:12px 16px;margin-top:14px;font-size:12.5px;color:#93a3ba;">💡 <strong style="color:#dce5f2;">'+nf+'</strong> lidera em faturamento ('+fmt(first[1])+'), mas <strong style="color:#dce5f2;">'+nq+'</strong> tem mais vendas ('+agg.counts[topQ]+'). '+nf+' vende menos vezes, porém com ticket médio maior ('+fmt(tFat)+' contra '+fmt(tQtd)+').</div>';
  }else{el.style.display='none'}
 }
 function decorateCruzamento(){
  var detail=$('infoSellerCruzamento');if(!detail)return;
  Array.prototype.forEach.call(detail.children,function(card){
   var heading=card.firstElementChild;if(!heading||heading.dataset.biobelFotoDecorada)return;
   var nome=heading.textContent.trim();if(!nome)return;
   heading.dataset.biobelFotoDecorada='1';
   heading.style.cssText+=';display:flex;align-items:center;gap:9px;';
   heading.insertAdjacentHTML('afterbegin',avatar(nome,36));
  });
 }

 function render(force){
  var el=$('infoSellerRanking');if(!el)return;
  var days=readDays();

  if(!days.length){                       /* dado ainda não chegou */
   st.sig='';
   if(st.kind!=='erro')startWait();
   return;
  }
  stopWait();

  var agg=aggregate(days);
  var ranked=Object.keys(agg.totals).map(function(k){return [k,agg.totals[k]]}).sort(function(a,b){return b[1]-a[1]});
  if(!ranked.length){                     /* planilha lida, mas sem vendas por vendedora */
   st.sig='';
   setBanner('vazio','📭 A planilha foi lida, mas não trouxe vendas por vendedora neste período. Confira se a coluna “vendedora” está preenchida nas linhas de venda.',true);
   placeholders('Sem vendas por vendedora para mostrar.');
   return;
  }

  var metas={};try{metas=typeof window.getMetasVendedoras==='function'?window.getMetasVendedoras():{}}catch(e){}
  var f=window.BiobelEquipeFotos,fotosSig=(f&&f.ready?'1':'0')+':'+Object.keys(f&&f.fotos||{}).length;
  var sorted=agg.perDay.filter(function(d){return Object.keys(d.tot).length}).sort(function(a,b){return dayOrder(a.dia)-dayOrder(b.dia)});
  var sig=JSON.stringify([ranked,sorted.map(function(d){return [d.dia,d.tot]}),fotosSig,metas]);
  var labels=ranked.map(function(r){return agg.names[r[0]]||r[0]}),values=ranked.map(function(r){return r[1]});

  if(force||sig!==st.sig){
   st.sig=sig;st.chartsSig='';st.drawingSig='';
   var max=ranked[0][1],totalGeral=values.reduce(function(a,b){return a+b},0);
   el.innerHTML=ranked.map(function(r,i){
    var k=r[0],v=r[1],n=agg.names[k]||k,pct=max?v/max*100:0,share=totalGeral?v/totalGeral*100:0,q=agg.counts[k]||0,meta=Number(metas[n]!=null?metas[n]:metas[k])||0;
    return '<div class="bv-rank-card"><div class="bv-rank-head">'+avatar(n,44)+'<div class="bv-rank-person"><strong>'+(MEDALS[i]||(i+1)+'º')+' '+esc(n)+'</strong><small>'+q+' venda'+(q===1?'':'s')+' · '+share.toFixed(0)+'% do total</small></div><strong class="bv-rank-value">'+fmt(v)+'</strong></div><div class="bv-rank-track"><i style="display:block;height:100%;border-radius:99px;width:'+pct.toFixed(1)+'%;background:'+COLORS[i%COLORS.length]+'"></i></div>'+(meta?'<small class="bv-rank-meta">Meta: '+fmt(meta)+' · '+Math.min(100,v/meta*100).toFixed(0)+'%</small>':'')+'</div>';
   }).join('');
   try{renderInsight(ranked,agg)}catch(e){console.warn('[Biobel] insight',e)}
   try{if(typeof window.renderSellerCruzamento==='function'){window.renderSellerCruzamento();decorateCruzamento()}}catch(e){console.warn('[Biobel] cruzamento',e)}
   try{if(typeof window.popularSelectsCompararVendedoras==='function')window.popularSelectsCompararVendedoras(labels)}catch(e){console.warn('[Biobel] comparar',e)}
  }

  var bn=banner();if(st.kind&&!(bn&&bn.getAttribute('data-erro')==='grafico'))setBanner('');

  var evo={labels:sorted.map(function(d){return d.dia}),series:ranked.map(function(r){return {name:agg.names[r[0]]||r[0],data:sorted.map(function(d){return d.tot[r[0]]||0})}})};
  drawCharts(sig,labels,values,evo);
 }

 function safeRender(force){try{render(force)}catch(e){
  console.error('[Biobel] Erro no ranking de vendedoras',e);
  stopWait();setBanner('erro','⚠️ Algo deu errado ao montar o ranking ('+esc(e&&e.message||'erro')+'). Toque em “Tentar de novo”.',true);
 }}
 function schedule(force){setTimeout(function(){safeRender(force)},0)}

 window.renderSellerRanking=function(){safeRender(false)};   /* o app chama esta função depois de ler a planilha */
 window.BiobelVendedorasVisual={versao:'12.26',render:safeRender,retry:retry,lerDias:readDays};

 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){schedule(false)},{once:true});else schedule(false);
 window.addEventListener('biobel:fotos-equipe-ready',function(){schedule(true)});
 window.addEventListener('biobel:data-updated',function(){schedule(false)});
 window.addEventListener('biobel:planilha-carregada',function(){schedule(false)});
 window.addEventListener('storage',function(e){if(e.key==='biobel_metas_vendedoras')schedule(true)});
 if(window.biobelChartsReady&&typeof window.biobelChartsReady.then==='function')window.biobelChartsReady.then(function(){schedule(false)}).catch(function(e){console.warn('[Biobel] Chart.js indisponível',e)});
 var section=$('infoSecaoVendedoras');
 if(section&&window.MutationObserver){
  new MutationObserver(function(){if(isShown(section))setTimeout(function(){schedule(false)},80)}).observe(section,{attributes:true,attributeFilter:['style','class']});
 }
 document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#chipInfoVendedoras'))setTimeout(function(){schedule(false)},120)});
 var tries=0,timer=setInterval(function(){schedule(false);if(++tries>=20)clearInterval(timer)},1000);
})();

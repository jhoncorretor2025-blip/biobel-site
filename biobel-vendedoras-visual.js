/* Biobel — ranking, fotos e gráficos de vendedoras v12.25 */
(function(){
 'use strict';
 const colors=['#27d7a0','#4f9cff','#fbbf24','#fb7185','#a78bfa','#2dd4bf','#f97316','#e879f9'];
 const $=id=>document.getElementById(id);
 const fmt=v=>typeof window.money==='function'?window.money(v):new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(v)||0);
 let lastSignature='';
 function dataDays(){return Array.isArray(window.daysData)?window.daysData:[]}
 function norm(s){return window.BiobelEquipeFotos?.norm(s)||String(s||'').trim().toLocaleLowerCase('pt-BR')}
 function chartStatus(id,msg){const c=$(id);if(!c)return;const wrap=c.parentElement;if(wrap){let note=wrap.querySelector('.bv-chart-status');if(!note){note=document.createElement('p');note.className='bv-chart-status';note.style.cssText='position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:16px;color:#93a3ba;font-size:12px;';wrap.appendChild(note)}note.textContent=msg;c.style.display='none'}}
 function clearStatus(c){const n=c?.parentElement?.querySelector('.bv-chart-status');if(n)n.remove();if(c)c.style.display='block'}
 function draw(id,type,data,opts){
  const canvas=$(id);if(!canvas)return;
  const ChartLib=window.Chart;
  if(!ChartLib){chartStatus(id,'Carregando biblioteca de gráficos…');return}
  const hasData=Array.isArray(data.labels)&&data.labels.length&&data.datasets?.some(ds=>Array.isArray(ds.data)&&ds.data.some(v=>Number(v)>0));
  if(!hasData){chartStatus(id,'Ainda não há dados suficientes para este gráfico. Confira se a planilha tem vendas por vendedora.');return}
  clearStatus(canvas);
  const box=canvas.parentElement;if(box){box.style.height=id==='graficoVendedorasEvolucao'?'300px':'240px';box.style.minHeight=box.style.height;box.style.position='relative'}
  window.__bvCharts=window.__bvCharts||{};window.__bvCharts[id]?.destroy();
  try{window.__bvCharts[id]=new ChartLib(canvas.getContext('2d'),{type,data,options:Object.assign({responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{labels:{color:'#cbd5e1',boxWidth:10,font:{size:10}}}}},opts||{})})}
  catch(e){console.warn('[Biobel] Falha ao desenhar '+id,e);chartStatus(id,'Não foi possível desenhar este gráfico. Atualize a página; se persistir, avise a gerência.')}
 }
 function render(){
  const el=$('infoSellerRanking');if(!el)return;
  const days=dataDays();
  if(!days.length){el.innerHTML='<p style="color:#93a3ba">Aguardando os dados reais da planilha. Assim que a leitura terminar, o ranking será exibido.</p>';['graficoVendedorasBarras','graficoVendedorasPizza','graficoVendedorasEvolucao'].forEach(id=>chartStatus(id,'Aguardando os dados reais da planilha.'));return}
  const totals={},qtds={};
  days.forEach(d=>{
   Object.entries(d.vendedoras||{}).forEach(([n,v])=>{const k=norm(n);totals[k]=(totals[k]||0)+(Number(v)||0)});
   Object.entries(d.vendedorasDetalhe||{}).forEach(([n,v])=>{const k=norm(n);qtds[k]=(qtds[k]||0)+(Number(v?.qtd)||0)});
  });
  const names={};days.forEach(d=>Object.keys(d.vendedoras||{}).forEach(n=>names[norm(n)]=n));
  const ranked=Object.entries(totals).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  if(!ranked.length){el.innerHTML='<p style="color:#93a3ba">A planilha foi lida, mas não trouxe valores de vendas agrupados por vendedora neste período.</p>';['graficoVendedorasBarras','graficoVendedorasPizza','graficoVendedorasEvolucao'].forEach(id=>chartStatus(id,'Sem valores de vendas por vendedora para exibir.'));return}
  const medals=['🥇','🥈','🥉'],max=ranked[0][1],metas=typeof window.getMetasVendedoras==='function'?window.getMetasVendedoras():{};
  el.innerHTML=ranked.map(([k,v],i)=>{const n=names[k]||k,pct=max?v/max*100:0,meta=Number(metas[n]??metas[k])||0;return '<div class="bv-rank-card"><div class="bv-rank-head">'+(window.BiobelEquipeFotos?.avatar(n,44)||'')+'<div class="bv-rank-person"><strong>'+(medals[i]||(i+1)+'º')+' '+n+'</strong><small>'+(qtds[k]||0)+' venda(s)</small></div><strong class="bv-rank-value">'+fmt(v)+'</strong></div><div class="bv-rank-track"><i style="width:'+pct.toFixed(1)+'%;background:'+colors[i%colors.length]+'"></i></div>'+(meta?'<small class="bv-rank-meta">Meta: '+fmt(meta)+' · '+Math.min(100,v/meta*100).toFixed(0)+'%</small>':'')+'</div>'}).join('');
  const labels=ranked.map(([k])=>names[k]||k),values=ranked.map(([,v])=>v),palette=labels.map((_,i)=>colors[i%colors.length]);
  draw('graficoVendedorasBarras','bar',{labels,datasets:[{label:'Vendas',data:values,backgroundColor:palette,borderRadius:7,maxBarThickness:38}]},{indexAxis:'y',scales:{x:{beginAtZero:true,ticks:{color:'#93a3ba',callback:v=>fmt(v)},grid:{color:'rgba(148,163,184,.12)'}},y:{ticks:{color:'#dce5f2'},grid:{display:false}}},plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>fmt(c.raw)}}}});
  draw('graficoVendedorasPizza','doughnut',{labels,datasets:[{data:values,backgroundColor:palette,borderWidth:2,borderColor:'#101f34'}]},{cutout:'58%',plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:c=>{const t=values.reduce((a,b)=>a+b,0);return c.label+': '+fmt(c.raw)+' ('+(t?c.raw/t*100:0).toFixed(1)+'%)'}}}}});
  const seriesNames=[...new Set(days.flatMap(d=>Object.keys(d.vendedoras||{}).map(norm)))],sorted=[...days].sort((a,b)=>String(a.dia||'').localeCompare(String(b.dia||''),'pt-BR',{numeric:true}));
  draw('graficoVendedorasEvolucao','line',{labels:sorted.map(d=>d.dia||'—'),datasets:seriesNames.map((k,i)=>({label:names[k]||k,data:sorted.map(d=>{const entry=Object.entries(d.vendedoras||{}).find(([n])=>norm(n)===k);return entry?Number(entry[1])||0:0}),borderColor:colors[i%colors.length],backgroundColor:colors[i%colors.length],tension:.25,pointRadius:2,fill:false}))},{interaction:{mode:'index',intersect:false},scales:{x:{ticks:{color:'#93a3ba',maxRotation:0,autoSkip:true},grid:{display:false}},y:{beginAtZero:true,ticks:{color:'#93a3ba',callback:v=>fmt(v)},grid:{color:'rgba(148,163,184,.12)'}}}});
  if(typeof window.renderSellerCruzamento==='function'){
   window.renderSellerCruzamento();
   const detail=$('infoSellerCruzamento');
   if(detail)Array.from(detail.children).forEach(card=>{
    const heading=card.firstElementChild;if(!heading||heading.dataset.biobelFotoDecorada)return;
    const nome=heading.textContent.trim();if(!nome)return;
    heading.dataset.biobelFotoDecorada='1';
    heading.style.cssText+=';display:flex;align-items:center;gap:9px;';
    heading.insertAdjacentHTML('afterbegin',window.BiobelEquipeFotos?.avatar(nome,36)||'');
   });
  }
  if(typeof window.popularSelectsCompararVendedoras==='function')window.popularSelectsCompararVendedoras(labels);
  lastSignature=JSON.stringify(ranked);
 }
 function schedule(){requestAnimationFrame(()=>render())}
 window.renderSellerRanking=render;
 document.addEventListener('DOMContentLoaded',schedule,{once:true});
 window.addEventListener('biobel:fotos-equipe-ready',schedule);
 window.addEventListener('biobel:data-updated',schedule);
 window.addEventListener('biobel:planilha-carregada',schedule);
 if(window.biobelChartsReady&&typeof window.biobelChartsReady.then==='function')window.biobelChartsReady.then(schedule).catch(e=>console.warn('[Biobel] Chart.js indisponível',e));
 const section=$('infoSecaoVendedoras');
 if(section&&window.MutationObserver){
  const observer=new MutationObserver(()=>{if(getComputedStyle(section).display!=='none')setTimeout(schedule,80)});
  observer.observe(section,{attributes:true,attributeFilter:['style','class']});
 }
 document.addEventListener('click',e=>{if(e.target?.closest?.('#chipInfoVendedoras'))setTimeout(schedule,120)});
 let tries=0;const timer=setInterval(()=>{schedule();if(++tries>=12)clearInterval(timer)},1000);
})();
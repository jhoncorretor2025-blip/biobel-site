/* Biobel — visuais de vendedoras v12.23 */
(function(){
 const colors=['#27d7a0','#4f9cff','#fbbf24','#fb7185','#a78bfa','#2dd4bf','#f97316','#e879f9'];
 const fmt=v=>typeof window.money==='function'?window.money(v):new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(v)||0);
 function draw(id,type,data,opts){const el=document.getElementById(id);if(!el||!window.Chart)return;window.__bvCharts=window.__bvCharts||{};window.__bvCharts[id]?.destroy();window.__bvCharts[id]=new Chart(el,{type,data,options:Object.assign({responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#cbd5e1',boxWidth:10,font:{size:10}}}}},opts||{})})}
 function render(){
  const el=document.getElementById('infoSellerRanking');if(!el||!Array.isArray(window.daysData))return;
  const totals={},qtds={};daysData.forEach(d=>{Object.entries(d.vendedoras||{}).forEach(([n,v])=>totals[n]=(totals[n]||0)+(Number(v)||0));Object.entries(d.vendedorasDetalhe||{}).forEach(([n,v])=>qtds[n]=(qtds[n]||0)+(Number(v.qtd)||0))});
  const ranked=Object.entries(totals).sort((a,b)=>b[1]-a[1]);if(!ranked.length){el.innerHTML='<p style="color:#93a3ba">Nenhum dado de vendedora encontrado.</p>';return}
  const medals=['🥇','🥈','🥉'],max=ranked[0][1],metas=typeof getMetasVendedoras==='function'?getMetasVendedoras():{};
  el.innerHTML=ranked.map(([n,v],i)=>{const pct=max?v/max*100:0,meta=Number(metas[n])||0;return '<div class="bv-rank-card"><div class="bv-rank-head">'+(window.BiobelEquipeFotos?.avatar(n,44)||'')+'<div class="bv-rank-person"><strong>'+(medals[i]||(i+1)+'º')+' '+n+'</strong><small>'+(qtds[n]||0)+' venda(s)</small></div><strong class="bv-rank-value">'+fmt(v)+'</strong></div><div class="bv-rank-track"><i style="width:'+pct.toFixed(1)+'%;background:'+colors[i%colors.length]+'"></i></div>'+(meta?'<small class="bv-rank-meta">Meta: '+fmt(meta)+' · '+Math.min(100,v/meta*100).toFixed(0)+'%</small>':'')+'</div>'}).join('');
  const labels=ranked.map(x=>x[0]),values=ranked.map(x=>x[1]),palette=labels.map((_,i)=>colors[i%colors.length]);
  draw('graficoVendedorasBarras','bar',{labels,datasets:[{label:'Vendas',data:values,backgroundColor:palette,borderRadius:7,maxBarThickness:38}]},{indexAxis:'y',scales:{x:{ticks:{color:'#93a3ba',callback:v=>fmt(v)},grid:{color:'rgba(148,163,184,.12)'}},y:{ticks:{color:'#dce5f2'},grid:{display:false}}},plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>fmt(c.raw)}}}});
  draw('graficoVendedorasPizza','doughnut',{labels,datasets:[{data:values,backgroundColor:palette,borderWidth:2,borderColor:'#101f34'}]},{cutout:'58%',plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:c=>{const t=values.reduce((a,b)=>a+b,0);return c.label+': '+fmt(c.raw)+' ('+(t?c.raw/t*100:0).toFixed(1)+'%)'}}}}});
  const days=[...daysData].sort((a,b)=>{const [da,ma]=String(a.dia).split('.').map(Number),[db,mb]=String(b.dia).split('.').map(Number);return ma*100+da-(mb*100+db)});
  draw('graficoVendedorasEvolucao','line',{labels:days.map(d=>d.dia),datasets:labels.map((n,i)=>({label:n,data:days.map(d=>Number((d.vendedoras||{})[n])||0),borderColor:palette[i],backgroundColor:palette[i],tension:.25,pointRadius:2,fill:false}))},{interaction:{mode:'index',intersect:false},scales:{x:{ticks:{color:'#93a3ba',maxRotation:0},grid:{display:false}},y:{ticks:{color:'#93a3ba',callback:v=>fmt(v)},grid:{color:'rgba(148,163,184,.12)'}}}});
  if(typeof renderSellerCruzamento==='function')renderSellerCruzamento();if(typeof popularSelectsCompararVendedoras==='function')popularSelectsCompararVendedoras(labels);
 }
 window.renderSellerRanking=render;window.addEventListener('biobel:fotos-equipe-ready',()=>{if(document.getElementById('infoSellerRanking'))render()});
})();
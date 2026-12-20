/* Biobel v12.26 — fotos e indicadores de Minhas Vendas. */
(function(){
 'use strict';
 const KEY='biobel_minhas_vendas_v1';
 const $=id=>document.getElementById(id);
 const brl=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(v)||0);
 const norm=n=>typeof window.normalizarNome==='function'?window.normalizarNome(n):String(n||'').trim().toLowerCase();
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function agora(){return typeof window.obterAgoraBrasilia==='function'?window.obterAgoraBrasilia():new Date();}
 function dateFor(d){
  const p=String(d?.dia||'').match(/^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{4}))?$/);
  if(!p)return null;
  const a=agora(),mes=Number(p[2]),ano=p[3]?Number(p[3]):(mes>a.getMonth()+1?a.getFullYear()-1:a.getFullYear());
  return new Date(ano,mes-1,Number(p[1]),12);
 }
 function same(a,b){return a&&b&&a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
 function monday(d){const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x;}
 function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x;}
 function listDays(){try{return typeof daysData!=='undefined'&&Array.isArray(daysData)?daysData:[];}catch(e){return [];}}
 function salesOf(day){
  const out={};
  (Array.isArray(day?.registrosVendas)?day.registrosVendas:[]).forEach(v=>{
   const name=String(v?.vendedora||'').trim(),value=Number(v?.valor)||0;
   if(name&&value>0)out[norm(name)]=(out[norm(name)]||0)+value;
  });
  if(!Object.keys(out).length && day?.vendedoras && typeof day.vendedoras==='object'){
   Object.entries(day.vendedoras).forEach(([name,value])=>{if(Number(value)>0)out[norm(name)]=(out[norm(name)]||0)+Number(value);});
  }
  return out;
 }
 function sumFor(days,name){return days.reduce((s,d)=>s+(salesOf(d)[name]||0),0);}
 function recordsFor(days,name){return days.flatMap(d=>(Array.isArray(d?.registrosVendas)?d.registrosVendas:[]).filter(v=>norm(v?.vendedora)===name&&Number(v?.valor)>0));}
 function ticketStats(days,name){
  const rows=recordsFor(days,name),total=rows.reduce((s,v)=>s+(Number(v.valor)||0),0);
  const known=rows.filter(v=>Number(v.qtdItens)>0),items=known.reduce((s,v)=>s+Number(v.qtdItens),0);
  return {attendances:rows.length,ticket:rows.length?total/rows.length:null,items,itemsKnown:known.length,itemsPerSale:known.length?items/known.length:null};
 }
 function hourBand(v){
  const raw=v?.horario,h=Number(raw);
  if(raw!==null&&raw!==undefined&&raw!==''&&Number.isFinite(h)&&h>=0&&h<1){const hour=Math.floor(h*24);if(hour<12)return 'manha';if(hour<14)return 'meio-dia';if(hour<18)return 'tarde';return 'noite';}
  const t=norm(v?.turno);
  if(t==='manha'||t==='manhã')return 'manha';if(t==='meio-dia'||t==='meio dia')return 'meio-dia';if(t==='tarde')return 'tarde';return null;
 }
 function hourStats(days,name){
  const labels={manha:'Manhã','meio-dia':'Meio-dia',tarde:'Tarde',noite:'Noite'};
  const out=Object.fromEntries(Object.keys(labels).map(k=>[k,{value:0,count:0}]));
  recordsFor(days,name).forEach(v=>{const k=hourBand(v);if(k){out[k].value+=Number(v.valor)||0;out[k].count++;}});
  const best=Object.entries(out).filter(([,v])=>v.count>0).sort((a,b)=>b[1].value-a[1].value)[0];
  return {out,labels,best};
 }
 function workingDaysBetween(start,end){
  let n=0;for(let d=new Date(start);d<=end;d=addDays(d,1))if(d.getDay()!==0)n++;return n;
 }
 function render(){
  const days=listDays(),today=agora(),today0=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12);
  const dates=days.map(d=>({d,date:dateFor(d)})).filter(x=>x.date);
  const names=[...new Set(dates.flatMap(x=>Object.keys(salesOf(x.d))))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const nameMap={};dates.forEach(x=>Object.keys(salesOf(x.d)).forEach(k=>{if(!nameMap[k])nameMap[k]=Object.keys(x.d.vendedoras||{}).find(n=>norm(n)===k)||((x.d.registrosVendas||[]).find(v=>norm(v.vendedora)===k)?.vendedora)||k;}));
  const select=$('minhasVendasVendedora');
  if(!select)return;
  const selected=localStorage.getItem(KEY)||'';
  select.innerHTML='<option value="">Selecione seu nome…</option>'+names.map(n=>'<option value="'+esc(n)+'">'+esc(nameMap[n]||n)+'</option>').join('');
  if(names.includes(selected))select.value=selected;
  else if(selected){localStorage.removeItem(KEY);}
  const name=select.value;
  const fotoSelecionada=$('minhasVendasFotoSelecionada');
  if(fotoSelecionada)fotoSelecionada.innerHTML=name?(window.BiobelEquipeFotos?.avatar(name,78)||''):'<span aria-hidden="true" style="width:78px;height:78px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:#26364b;color:#94a3b8;font-size:27px;border:2px solid #40536b">?</span>';
  const root=$('minhasVendasConteudo');
  if(!root)return;
  if(!days.length){root.innerHTML='<div class="mv-empty">⏳ Aguardando a leitura da planilha. Os indicadores aparecerão assim que os dados reais forem carregados.</div>';return;}
  if(!name){root.innerHTML='<div class="mv-empty">👋 Escolha seu nome acima para visualizar suas vendas, sua meta e sua posição no ranking.</div>';return;}
  const weekStart=monday(today0),prevStart=addDays(weekStart,-7),prevEnd=addDays(weekStart,-1);
  const dayRows=dates.filter(x=>same(x.date,today0));
  const yesterday=addDays(today0,-1);
  const thisWeek=dates.filter(x=>x.date>=weekStart&&x.date<=today0);
  const lastWeek=dates.filter(x=>x.date>=prevStart&&x.date<=prevEnd);
  const thisMonth=dates.filter(x=>x.date.getFullYear()===today.getFullYear()&&x.date.getMonth()===today.getMonth());
  const todayMine=sumFor(dayRows.map(x=>x.d),name),yesterdayMine=sumFor(dates.filter(x=>same(x.date,yesterday)).map(x=>x.d),name);
  const weekMine=sumFor(thisWeek.map(x=>x.d),name),lastWeekMine=sumFor(lastWeek.map(x=>x.d),name),monthMine=sumFor(thisMonth.map(x=>x.d),name);
  const statsToday=ticketStats(dayRows.map(x=>x.d),name),statsWeek=ticketStats(thisWeek.map(x=>x.d),name),statsMonth=ticketStats(thisMonth.map(x=>x.d),name);
  const periods=hourStats(thisMonth.map(x=>x.d),name);
  const ticketText=v=>v.ticket===null?'—':brl(v.ticket);
  const itemsText=v=>v.itemsKnown?String(v.items)+' itens · '+v.itemsPerSale.toFixed(1).replace('.',',')+' por venda':'Sem quantidade informada na planilha';
  const periodRows=Object.entries(periods.out).map(([k,v])=>'<div class="mv-rank-row"><span>'+periods.labels[k]+' <small class="mv-muted">('+v.count+' atend.)</small></span><strong>'+brl(v.value)+'</strong></div>').join('');

  const rankingMap={};thisWeek.forEach(x=>Object.entries(salesOf(x.d)).forEach(([n,v])=>rankingMap[n]=(rankingMap[n]||0)+v));
  const ranking=Object.entries(rankingMap).sort((a,b)=>b[1]-a[1]);
  const pos=ranking.findIndex(x=>x[0]===name),next=pos>0?ranking[pos-1]:null;
  const gap=next?Math.max(0,next[1]-weekMine):0;
  const metas=typeof getMetasVendedoras==='function'?getMetasVendedoras():{};
  const meta=Number(metas[name]??metas[nameMap[name]]??0)||0;
  const faltam=Math.max(0,meta-monthMine);
  const lastDay=new Date(today.getFullYear(),today.getMonth()+1,0,12);
  const restStart=today0;
  const diasRestantes=workingDaysBetween(restStart,lastDay);
  const porDia=diasRestantes?faltam/diasRestantes:0;
  const diasDecorridos=Math.max(1,workingDaysBetween(new Date(today.getFullYear(),today.getMonth(),1,12),today0));
  const diasMes=workingDaysBetween(new Date(today.getFullYear(),today.getMonth(),1,12),lastDay);
  const projecao=diasDecorridos?monthMine/diasDecorridos*diasMes:monthMine;
  let commission='Não configurada',commissionSub='A Administração ainda não possui níveis de comissão cadastrados.';
  if(typeof getNiveisComissao==='function'){
   const levels=[...getNiveisComissao()].filter(n=>Number(n.meta)>0).sort((a,b)=>a.meta-b.meta);
   if(levels.length){
    const totalLoja=days.reduce((s,d)=>s+(Number(d.sales)||Number(d.vendaQ2)||0),0);
    const hit=levels.filter(n=>totalLoja>=Number(n.meta)).pop();
    const target=hit||levels[0];
    const value=typeof calcularTotalPorPessoa==='function'?calcularTotalPorPessoa(target):Number(target.dinheiro)||0;
    commission=hit?brl(value):'Ainda não atingida';
    commissionSub=hit?'Estimativa individual pelo nível de premiação vigente da Administração.':'Potencial por pessoa ao atingir '+brl(target.meta)+' de faturamento da loja: '+brl(value)+'.';
   }
  }
  const rankingHtml=ranking.length?ranking.map(([n,v],i)=>'<div class="mv-rank-row '+(n===name?'mv-rank-me':'')+'"><span style="display:flex;align-items:center;gap:7px;">'+(window.BiobelEquipeFotos?.avatar(n,30)||'')+(i<3?['🥇','🥈','🥉'][i]+' ':'')+esc(nameMap[n]||n)+'</span><strong>'+brl(v)+'</strong></div><div class="mv-bar" style="margin:-2px 0 6px;height:6px"><i style="width:'+(ranking[0][1]>0?Math.max(2,v/ranking[0][1]*100):0).toFixed(1)+'%"></i></div>').join(''):'<p class="mv-muted">Sem vendas registradas nesta semana.</p>';
  const dailyRows=dates.filter(x=>same(x.date,today0)).flatMap(x=>Object.entries(salesOf(x.d)).map(([n,v])=>({n,v}))).sort((a,b)=>b.v-a.v);
  const dailyHtml=dailyRows.length?dailyRows.map(x=>'<div class="mv-rank-row"><span>'+esc(nameMap[x.n]||x.n)+'</span><strong>'+brl(x.v)+'</strong></div>').join(''):'<p class="mv-muted">Nenhuma venda lançada hoje.</p>';
  const variation=(a,b)=>b>0?((a-b)/b*100):null;
  const fmtVar=v=>v===null?'Sem base anterior':(v>=0?'▲ ':'▼ ')+Math.abs(v).toFixed(1).replace('.',',')+'%';
  const todayVar=variation(todayMine,yesterdayMine),weekVar=variation(weekMine,lastWeekMine);
  root.innerHTML=`
   <div class="mv-kpis">
    <article class="mv-kpi mv-main"><small>🛍️ Minhas vendas hoje</small><strong>${brl(todayMine)}</strong><span>Ontem: ${brl(yesterdayMine)} · ${fmtVar(todayVar)}</span></article>
    <article class="mv-kpi"><small>📅 Esta semana</small><strong>${brl(weekMine)}</strong><span>Semana anterior: ${brl(lastWeekMine)} · ${fmtVar(weekVar)}</span></article>
    <article class="mv-kpi"><small>🗓️ Este mês</small><strong>${brl(monthMine)}</strong><span>Acumulado pessoal no mês</span></article>
   </div>
   <div class="mv-grid">
    <section class="mv-card"><h3>🎟️ Meu ticket médio</h3><div class="mv-rank-row"><span>Hoje</span><strong>${ticketText(statsToday)}</strong></div><div class="mv-rank-row"><span>Semana</span><strong>${ticketText(statsWeek)}</strong></div><div class="mv-rank-row"><span>Mês</span><strong>${ticketText(statsMonth)}</strong></div><p class="mv-note">Faturamento pessoal ÷ atendimentos/vendas registrados no período.</p></section>
    <section class="mv-card"><h3>🧾 Atendimentos e produtos</h3><div class="mv-rank-row"><span>Atendimentos hoje</span><strong>${statsToday.attendances}</strong></div><div class="mv-rank-row"><span>Atendimentos semana</span><strong>${statsWeek.attendances}</strong></div><div class="mv-rank-row"><span>Atendimentos mês</span><strong>${statsMonth.attendances}</strong></div><div class="mv-rank-row"><span>Produtos hoje</span><strong>${itemsText(statsToday)}</strong></div><div class="mv-rank-row"><span>Produtos semana</span><strong>${itemsText(statsWeek)}</strong></div><div class="mv-rank-row"><span>Produtos mês</span><strong>${itemsText(statsMonth)}</strong></div><p class="mv-muted">Contagem baseada nas linhas de venda com vendedora identificada; quantidades ausentes não são estimadas.</p></section>
    <section class="mv-card"><h3>🕒 Meu melhor horário · mês</h3><div class="mv-list">${periodRows}</div><p class="mv-note">${periods.best?'Seu melhor período é '+periods.labels[periods.best[0]]+', com '+brl(periods.best[1].value)+' em vendas.':'Sem horários/turnos suficientes identificados na planilha.'}</p><p class="mv-muted">Usa horário exato quando disponível; caso contrário, o turno informado.</p></section>
    <section class="mv-card mv-chart-card"><h3>📊 Comparativo de vendas da equipe · semana</h3><div class="mv-chart-box"><canvas id="mvGraficoBarras"></canvas></div></section><section class="mv-card mv-chart-card"><h3>🥧 Participação nas vendas · mês</h3><div class="mv-chart-box"><canvas id="mvGraficoPizza"></canvas></div></section><section class="mv-card mv-chart-card mv-chart-wide"><h3>📈 Evolução diária da equipe · mês</h3><div class="mv-chart-box mv-chart-line"><canvas id="mvGraficoLinha"></canvas></div></section><section class="mv-card"><h3>🏆 Ranking da semana</h3><div class="mv-list">${rankingHtml}</div><p class="mv-note">${pos===-1?'Você ainda não aparece no ranking desta semana.':pos===0?'🥇 Você está em 1º lugar!': 'Faltam '+brl(gap)+' para alcançar '+esc(nameMap[next[0]]||next[0])+'.'}</p></section>
    <section class="mv-card"><h3>💵 Vendas de cada vendedora hoje</h3><div class="mv-list">${dailyHtml}</div></section>
    <section class="mv-card"><h3>🎯 Minha meta individual</h3>${meta>0?'<div class="mv-meta-line"><strong>'+brl(monthMine)+'</strong><span>de '+brl(meta)+'</span></div><div class="mv-bar"><i style="width:'+Math.min(100,monthMine/meta*100).toFixed(1)+'%"></i></div><p class="mv-note">'+(faltam>0?'Faltam '+brl(faltam)+' · média necessária de '+brl(porDia)+' por dia de funcionamento.':'✅ Meta individual atingida!')+'</p>':'<p class="mv-muted">Nenhuma meta individual cadastrada para este nome. A gerência pode cadastrar em Configuração.</p>'}</section>
    <section class="mv-card"><h3>💰 Comissão estimada</h3><div class="mv-commission">${commission}</div><p class="mv-note">${commissionSub}</p><p class="mv-muted">A estimativa segue a regra de premiação por nível já configurada na Administração; não é percentual sobre vendas pessoais.</p></section>
    <section class="mv-card"><h3>📈 Projeção de fechamento</h3><div class="mv-commission">${brl(projecao)}</div><p class="mv-note">Projeção pessoal do mês pelo ritmo médio dos dias de funcionamento já decorridos.</p></section>
    <section class="mv-card"><h3>📊 Comparativos pessoais</h3><div class="mv-rank-row"><span>Hoje × ontem</span><strong>${fmtVar(todayVar)}</strong></div><div class="mv-rank-row"><span>Semana × anterior</span><strong>${fmtVar(weekVar)}</strong></div><div class="mv-rank-row"><span>Posição na semana</span><strong>${pos<0?'—':(pos+1)+'º de '+ranking.length}</strong></div></section>
   </div>`;

  desenharGraficosMinhasVendas(rankingMap,thisMonth);
 }
 function desenharGraficosMinhasVendas(rankingMap,thisMonth){
  const ids=['mvGraficoBarras','mvGraficoPizza','mvGraficoLinha'];
  const note=(id,msg,retry)=>{const c=$(id),box=c&&c.parentElement;if(!box)return;let n=box.querySelector('.mv-chart-status');if(!n){n=document.createElement('div');n.className='mv-chart-status mv-muted';n.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;text-align:center;padding:12px';box.appendChild(n)}n.innerHTML=esc(msg)+(retry?'<button type="button" data-mv-retry style="background:#2f78e0;color:#fff;border:0;border-radius:8px;padding:7px 12px;font-size:11px;font-weight:700;cursor:pointer">🔄 Tentar de novo</button>':'');c.style.display='none';};
  const clear=id=>{const c=$(id);if(!c)return;c.parentElement?.querySelector('.mv-chart-status')?.remove();c.style.display='block';};
  if(!window.Chart){
   ids.forEach(id=>note(id,'⏳ Carregando gráficos…'));
   const loader=typeof window.biobelEnsureChart==='function'?window.biobelEnsureChart():Promise.resolve(window.biobelChartsReady).then(()=>window.Chart);
   Promise.race([loader,new Promise((_,rej)=>setTimeout(()=>rej(new Error('tempo esgotado')),10000))]).then(C=>{if(!C)throw new Error('indisponível');if($('minhasVendasModal')?.style.display==='flex')render();}).catch(()=>ids.forEach(id=>note(id,'📉 Não consegui carregar os gráficos agora. Os números ao lado continuam corretos.',true)));
   return;
  }
  const pal=['#27d7a0','#4f9cff','#fbbf24','#fb7185','#a78bfa','#2dd4bf'];
  const axis={ticks:{color:'#93a3ba'},grid:{color:'rgba(148,163,184,.12)'}};
  const draw=(id,type,data,options,vazio)=>{
   const c=$(id);if(!c)return;
   if(vazio){note(id,vazio);return;}
   clear(id);window.__mvCharts=window.__mvCharts||{};
   try{window.__mvCharts[id]?.destroy();window.Chart.getChart?.(c)?.destroy();}catch(e){}
   try{window.__mvCharts[id]=new Chart(c,{type,data,options:Object.assign({responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{labels:{color:'#cbd5e1',boxWidth:9,font:{size:10}}}}},options||{})});}
   catch(e){console.warn('[Biobel] Gráfico indisponível',id,e);note(id,'📉 Não foi possível desenhar este gráfico.',true);}
  };
  const rows=Object.entries(rankingMap).sort((a,b)=>b[1]-a[1]);
  draw('mvGraficoBarras','bar',{labels:rows.map(x=>x[0]),datasets:[{label:'Vendas',data:rows.map(x=>x[1]),backgroundColor:rows.map((_,i)=>pal[i%pal.length]),borderRadius:6}]},{indexAxis:'y',scales:{x:Object.assign({beginAtZero:true},axis,{ticks:{color:'#93a3ba',maxTicksLimit:4,callback:v=>brl(v)}}),y:{ticks:{color:'#dce5f2'},grid:{display:false}}},plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>brl(c.raw)}}}},rows.length?'':'Sem vendas registradas nesta semana ainda.');
  const share={};thisMonth.forEach(x=>Object.entries(salesOf(x.d)).forEach(([n,v])=>share[n]=(share[n]||0)+v));const sr=Object.entries(share).sort((a,b)=>b[1]-a[1]);
  draw('mvGraficoPizza','doughnut',{labels:sr.map(x=>x[0]),datasets:[{data:sr.map(x=>x[1]),backgroundColor:sr.map((_,i)=>pal[i%pal.length]),borderWidth:2,borderColor:'#101f34'}]},{cutout:'58%',plugins:{legend:{position:'bottom',labels:{color:'#cbd5e1',boxWidth:9,font:{size:10}}},tooltip:{callbacks:{label:c=>{const t=sr.reduce((a,b)=>a+b[1],0);return c.label+': '+brl(c.raw)+' ('+(t?c.raw/t*100:0).toFixed(1)+'%)'}}}}},sr.length?'':'Sem vendas registradas neste mês ainda.');
  const days=thisMonth.map(x=>x.d).sort((a,b)=>{const [da,ma]=String(a.dia).split('.').map(Number),[db,mb]=String(b.dia).split('.').map(Number);return ma*100+da-(mb*100+db)}).filter(d=>Object.keys(salesOf(d)).length),names=[...new Set(days.flatMap(d=>Object.keys(salesOf(d))))];
  draw('mvGraficoLinha','line',{labels:days.map(d=>d.dia),datasets:names.map((n,i)=>({label:n,data:days.map(d=>salesOf(d)[n]||0),borderColor:pal[i%pal.length],backgroundColor:pal[i%pal.length],tension:.25,pointRadius:3,fill:false}))},{interaction:{mode:'index',intersect:false},scales:{x:{ticks:{color:'#93a3ba',maxRotation:0,autoSkip:true},grid:{display:false}},y:Object.assign({beginAtZero:true},axis,{ticks:{color:'#93a3ba',maxTicksLimit:5,callback:v=>brl(v)}})}},days.length?'':'Sem vendas registradas neste mês ainda.');
 }
 function open(){const panel=$('minhasVendasModal');if(!panel)return;panel.style.display='flex';document.body.style.overflow='hidden';render();}
 function close(){const panel=$('minhasVendasModal');if(panel)panel.style.display='none';document.body.style.overflow='';}
 window.abrirMinhasVendasBiobel=open;
 window.fecharMinhasVendasBiobel=close;
 document.addEventListener('DOMContentLoaded',function(){
  $('btnMinhasVendas')?.addEventListener('click',open);
  $('minhasVendasFechar')?.addEventListener('click',close);
  $('minhasVendasModal')?.addEventListener('click',e=>{if(e.target.closest?.('[data-mv-retry]'))render();});
  $('minhasVendasModal')?.addEventListener('click',e=>{if(e.target.id==='minhasVendasModal')close();});
  $('minhasVendasVendedora')?.addEventListener('change',e=>{localStorage.setItem(KEY,e.target.value);render();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  window.addEventListener('biobel:data-updated',()=>{if($('minhasVendasModal')?.style.display==='flex')setTimeout(render,250);});
  window.addEventListener('biobel:fotos-equipe-ready',()=>{if($('minhasVendasModal')?.style.display==='flex')render();});
  window.addEventListener('storage',e=>{if(e.key===KEY||e.key==='biobel_metas_vendedoras'||e.key==='biobel_adm_niveis_comissao')render();});
 });
})();
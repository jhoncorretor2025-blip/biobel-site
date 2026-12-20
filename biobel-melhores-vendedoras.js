/* Biobel — destaques das vendedoras no dashboard v12.27
   Cards pequenos de "melhor vendedora" (dia, semana, mês, manhã, tarde) logo abaixo do bloco de KPIs.
   Usa SOMENTE os dados reais já carregados pelo app (daysData). Não altera nenhum card do topo.
   Obs.: "daysData" é um "let" global do biobel-app; ele NÃO existe em window.daysData. */
(function(){
 'use strict';
 var ROOT_ID='biobelMelhoresVendedoras';
 var TIMEOUT_MS=12000;
 var HORA_CORTE_TARDE=12;           /* manhã = antes das 12h · tarde = 12h em diante */
 var st={sig:'',timer:null,semDadosTimeout:false};
 var $=function(id){return document.getElementById(id)};

 function readDays(){
  var a=null;
  try{if(typeof daysData!=='undefined'&&Array.isArray(daysData))a=daysData}catch(e){}
  if(!a&&Array.isArray(window.daysData))a=window.daysData;
  return a||[];
 }
 function viewingPastMonth(){try{return typeof mesVisualizadoPassado!=='undefined'&&!!mesVisualizadoPassado}catch(e){return false}}
 function agora(){return typeof window.obterAgoraBrasilia==='function'?window.obterAgoraBrasilia():new Date()}
 function norm(s){var f=window.BiobelEquipeFotos;if(f&&typeof f.norm==='function')return f.norm(s);return String(s||'').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ')}
 function fmt(v){try{if(typeof window.money==='function')return window.money(v)}catch(e){}return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(v)||0)}
 function dateFor(d){
  var p=String(d&&d.dia||'').match(/^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{4}))?$/);if(!p)return null;
  var a=agora(),mes=Number(p[2]),ano=p[3]?Number(p[3]):(mes>a.getMonth()+1?a.getFullYear()-1:a.getFullYear());
  return new Date(ano,mes-1,Number(p[1]),12);
 }
 function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()}

 /* mesmas fontes do ranking do app: vendedoras (valor) e vendedorasDetalhe (qtd); alternativa: registrosVendas */
 function aggregate(days){
  var t={},c={},n={};
  days.forEach(function(d){
   var usedV=false,usedD=false,vend=d&&d.vendedoras&&typeof d.vendedoras==='object'?d.vendedoras:null;
   if(vend)Object.keys(vend).forEach(function(nm){var v=Number(vend[nm])||0;if(!(v>0))return;var k=norm(nm);if(!n[k])n[k]=nm;t[k]=(t[k]||0)+v;usedV=true});
   var det=d&&d.vendedorasDetalhe&&typeof d.vendedorasDetalhe==='object'?d.vendedorasDetalhe:null;
   if(det)Object.keys(det).forEach(function(nm){var q=Number(det[nm]&&det[nm].qtd)||0;if(!(q>0))return;c[norm(nm)]=(c[norm(nm)]||0)+q;usedD=true});
   (Array.isArray(d&&d.registrosVendas)?d.registrosVendas:[]).forEach(function(r){
    var nm=String(r&&r.vendedora||'').trim(),v=Number(r&&r.valor)||0;if(!nm||!(v>0))return;var k=norm(nm);
    if(!usedV){if(!n[k])n[k]=nm;t[k]=(t[k]||0)+v}
    if(!usedD)c[k]=(c[k]||0)+1;
   });
  });
  return {t:t,c:c,n:n};
 }
 function leader(a){
  var keys=Object.keys(a.t);if(!keys.length)return null;
  keys.sort(function(x,y){return (a.t[y]-a.t[x])||((a.c[y]||0)-(a.c[x]||0))||String(a.n[x]).localeCompare(String(a.n[y]),'pt-BR')});
  var k=keys[0];return {nome:a.n[k]||k,valor:a.t[k],qtd:a.c[k]||0};
 }
 /* hora da venda: usa o horário exato (fração do dia); se não tiver, usa o turno informado */
 function periodoDaVenda(r){
  var raw=r&&r.horario,h=Number(raw);
  if(raw!==null&&raw!==undefined&&raw!==''&&isFinite(h)&&h>=0&&h<1)return Math.floor(h*24)<HORA_CORTE_TARDE?'manha':'tarde';
  var t=norm(r&&r.turno);
  if(t==='manha')return 'manha';
  if(t==='tarde'||t==='meio-dia'||t==='meio dia')return 'tarde';
  return null;
 }
 function leaderTurno(recs,periodo){
  var t={},c={},n={};
  recs.forEach(function(r){
   var v=Number(r&&r.valor)||0,nm=String(r&&r.vendedora||'').trim();if(!(v>0)||!nm)return;
   if(periodoDaVenda(r)!==periodo)return;
   var k=norm(nm);if(!n[k])n[k]=nm;t[k]=(t[k]||0)+v;c[k]=(c[k]||0)+1;
  });
  return leader({t:t,c:c,n:n});
 }

 function compute(days){
  var a=agora(),hoje=new Date(a.getFullYear(),a.getMonth(),a.getDate(),12);
  var seg=new Date(hoje);seg.setDate(seg.getDate()-((seg.getDay()+6)%7));
  var dated=days.map(function(d){return {d:d,date:dateFor(d)}}).filter(function(x){return x.date});
  var diaL=dated.filter(function(x){return sameDay(x.date,hoje)}).map(function(x){return x.d});
  var semL=dated.filter(function(x){return x.date>=seg&&x.date<=hoje}).map(function(x){return x.d});
  var mesL=dated.filter(function(x){return x.date.getFullYear()===hoje.getFullYear()&&x.date.getMonth()===hoje.getMonth()}).map(function(x){return x.d});
  var recsHoje=[];diaL.forEach(function(d){(Array.isArray(d.registrosVendas)?d.registrosVendas:[]).forEach(function(r){if(Number(r&&r.valor)>0)recsHoje.push(r)})});
  var temVendaHoje=!!leader(aggregate(diaL))||recsHoje.length>0;
  var horaAgora=typeof a.getHours==='function'?a.getHours():12;
  var semHorario=recsHoje.length>0&&recsHoje.every(function(r){return periodoDaVenda(r)===null});
  var nomeMes=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][hoje.getMonth()];
  function vazioTurno(periodo){
   if(!temVendaHoje)return periodo==='tarde'&&horaAgora<HORA_CORTE_TARDE?'A tarde ainda não começou — sem vendas ainda hoje':'Sem vendas ainda hoje';
   if(semHorario)return 'Horário das vendas não preenchido na planilha';
   return periodo==='manha'?'Sem vendas na manhã de hoje':(horaAgora<HORA_CORTE_TARDE?'A tarde ainda não começou':'Sem vendas na tarde de hoje');
  }
  return [
   {id:'dia',label:'🏆 Do dia',hint:'hoje',lider:leader(aggregate(diaL)),vazio:'Sem vendas ainda hoje'},
   {id:'semana',label:'📆 Da semana',hint:'segunda até hoje',lider:leader(aggregate(semL)),vazio:'Sem vendas ainda nesta semana'},
   {id:'mes',label:'🗓️ Do mês',hint:nomeMes,lider:leader(aggregate(mesL)),vazio:'Sem vendas ainda neste mês'},
   {id:'manha',label:'☀️ Da manhã',hint:'hoje, até '+HORA_CORTE_TARDE+'h',lider:leaderTurno(recsHoje,'manha'),vazio:vazioTurno('manha')},
   {id:'tarde',label:'🌇 Da tarde',hint:'hoje, a partir das '+HORA_CORTE_TARDE+'h',lider:leaderTurno(recsHoje,'tarde'),vazio:vazioTurno('tarde')}
  ];
 }

 function css(){
  if($('bmvCss'))return;
  var s=document.createElement('style');s.id='bmvCss';
  s.textContent=
   '#'+ROOT_ID+'{margin:10px 0}'+
   '#'+ROOT_ID+' .bmv-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:7px}'+
   '#'+ROOT_ID+' .bmv-title{font-size:12px;font-weight:900;color:#dce5f2}'+
   '#'+ROOT_ID+' .bmv-note{font-size:10px;color:#8fa2ba}'+
   '#'+ROOT_ID+' .bmv-row{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}'+
   '#'+ROOT_ID+' .bmv-card{flex:1 1 0;min-width:150px;scroll-snap-align:start;padding:10px 11px}'+
   '#'+ROOT_ID+' .bmv-who{display:flex;align-items:center;gap:8px;margin-top:7px;min-width:0}'+
   '#'+ROOT_ID+' .bmv-name{font-size:12.5px;font-weight:900;color:#eef5ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}'+
   '#'+ROOT_ID+' .bmv-val{font-size:15px;font-weight:900;color:#27d7a0;margin-top:5px;line-height:1.1}'+
   '#'+ROOT_ID+' .bmv-empty{font-size:11px;color:#8fa2ba;line-height:1.4;margin-top:7px}'+
   '#'+ROOT_ID+' a[href*="biobelEquipeFotosCard"]{display:none!important}'+
   'body.light-mode #'+ROOT_ID+' .bmv-title,body.light-mode #'+ROOT_ID+' .bmv-name{color:#172033}'+
   'body.light-mode #'+ROOT_ID+' .bmv-val{color:#0b8f66}'+
   'body.light-mode #'+ROOT_ID+' .bmv-note,body.light-mode #'+ROOT_ID+' .bmv-empty{color:#64748b}';
  document.head.appendChild(s);
 }
 function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
 function avatarHtml(nome){
  var f=window.BiobelEquipeFotos;
  try{if(f&&typeof f.avatar==='function')return f.avatar(nome,32)}catch(e){}
  var ini=(String(nome||'?').trim().charAt(0)||'?').toLocaleUpperCase('pt-BR');
  return '<span style="width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:#26364b;color:#fff;font-weight:900;font-size:13px;flex:none">'+ini.replace(/[&<>"']/g,'')+'</span>';
 }
 function paint(cards,note){
  var root=$(ROOT_ID);if(!root)return;css();
  root.textContent='';
  var head=el('div','bmv-head');head.appendChild(el('div','bmv-title','🏅 Destaques das vendedoras'));head.appendChild(el('div','bmv-note',note||'Quem mais vendeu em cada período'));
  var row=el('div','bmv-row');row.setAttribute('role','list');
  cards.forEach(function(c){
   var card=el('article','biobel-insight-card bmv-card');card.setAttribute('role','listitem');card.setAttribute('data-bmv',c.id);
   card.appendChild(el('div','biobel-insight-label',c.label));
   if(c.lider){
    var who=el('div','bmv-who'),av=el('span');av.style.cssText='display:inline-flex;flex:none';av.innerHTML=avatarHtml(c.lider.nome);
    var nm=el('div','bmv-name',c.lider.nome);nm.title=c.lider.nome;who.appendChild(av);who.appendChild(nm);card.appendChild(who);
    card.appendChild(el('div','bmv-val',fmt(c.lider.valor)));
    card.appendChild(el('div','biobel-insight-sub',(c.lider.qtd?c.lider.qtd+' venda'+(c.lider.qtd===1?'':'s')+' · ':'')+c.hint));
   }else{
    card.appendChild(el('div','bmv-empty',c.vazio));
    card.appendChild(el('div','biobel-insight-sub',c.hint));
   }
   row.appendChild(card);
  });
  root.appendChild(head);root.appendChild(row);
 }
 function message(msg){
  paint([{id:'dia',label:'🏆 Do dia',hint:'hoje',lider:null,vazio:msg},{id:'semana',label:'📆 Da semana',hint:'segunda até hoje',lider:null,vazio:msg},{id:'mes',label:'🗓️ Do mês',hint:'mês atual',lider:null,vazio:msg},{id:'manha',label:'☀️ Da manhã',hint:'hoje',lider:null,vazio:msg},{id:'tarde',label:'🌇 Da tarde',hint:'hoje',lider:null,vazio:msg}],'');
 }

 function render(force){
  var root=$(ROOT_ID);if(!root)return;
  var days=readDays();
  if(!days.length){
   if(!st.timer&&!st.semDadosTimeout){
    st.sig='';message('⏳ Carregando as vendas da planilha…');
    st.timer=setTimeout(function(){st.timer=null;if(readDays().length)return;st.semDadosTimeout=true;message('Os dados da planilha não chegaram. Atualize a página ou confira a conexão.')},TIMEOUT_MS);
   }
   return;
  }
  if(st.timer){clearTimeout(st.timer);st.timer=null}st.semDadosTimeout=false;
  if(viewingPastMonth()){var sp='pm';if(force||st.sig!==sp){st.sig=sp;message('Você está vendo um mês passado. Os destaques voltam ao normal ao retornar ao mês atual.')}return}
  var cards=compute(days),f=window.BiobelEquipeFotos;
  var sig=JSON.stringify([cards.map(function(c){return [c.id,c.lider,c.vazio,c.hint]}),f&&f.ready?Object.keys(f.fotos||{}).length:-1]);
  if(!force&&sig===st.sig)return;
  st.sig=sig;paint(cards);
 }
 function safe(force){try{render(force)}catch(e){console.error('[Biobel] Destaques das vendedoras',e);try{message('Não foi possível montar os destaques agora.')}catch(_){}}}
 function schedule(force){setTimeout(function(){safe(force)},0)}

 window.BiobelMelhoresVendedoras={versao:'12.27',render:safe};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){schedule(false)},{once:true});else schedule(false);
 window.addEventListener('biobel:data-updated',function(){schedule(false)});
 window.addEventListener('biobel:planilha-carregada',function(){schedule(false)});
 window.addEventListener('biobel:fotos-equipe-ready',function(){schedule(true)});
 var tries=0,fast=setInterval(function(){schedule(false);if(++tries>=15)clearInterval(fast)},1000);
 setInterval(function(){schedule(false)},60000);   /* vira o dia / passa do meio-dia sem recarregar */
})();

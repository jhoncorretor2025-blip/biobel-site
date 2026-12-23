/* Biobel — fotos compartilhadas da equipe via Google Apps Script v12.36 */
(function(){
 'use strict';
 var ENDPOINT='https://script.google.com/macros/s/AKfycbyfn-NxjsGU4Pnbf_ksKiPu2bEfwggLa-KHbzb4Po-EN0CI9U8SJl0CbQxxfa5oQGq-/exec';
 var CACHE_KEY='biobel_equipe_fotos_bridge_cache_v1';
 var REV='12.36';
 var fotos={},pending=null,ready=false,editorAberto=false,syncRevision=Date.now(),ultimaListaCrua=null,ultimoErroSalvamento=null;
 var $=function(id){return document.getElementById(id)};
 var norm=function(s){return String(s||'').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ')};
 var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 function bust(url){
  if(!url)return '';
  try{var u=new URL(url,document.baseURI);u.searchParams.set('biobel_foto_v',REV+'-'+syncRevision);return u.href}
  catch(e){return url+(url.indexOf('?')>=0?'&':'?')+'biobel_foto_v='+REV+'-'+Date.now()}
 }
 function normalizarFotos(obj){
  var map={};
  if(obj&&typeof obj==='object'&&!Array.isArray(obj)){
   Object.keys(obj).forEach(function(k){
    var v=obj[k],url=typeof v==='string'?v:(v&&typeof v.url==='string'?v.url:'');
    if(url&&/^https?:\/\//i.test(url.trim()))map[norm(k)]=url.trim();
   });
  }
  return map;
 }
 function candidatosImagemDrive(url){
  url=String(url||'').trim();if(!url)return [];
  var id='',m=url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if(m)id=m[1];
  if(!id){m=url.match(/[?&]id=([^&#]+)/i);if(m&&/drive\.google\.com/i.test(url))id=decodeURIComponent(m[1])}
  if(!id){m=url.match(/drive\.google\.com\/uc\?(?:[^#]*&)?id=([^&#]+)/i);if(m)id=decodeURIComponent(m[1])}
  var list=[];
  if(id)list.push('https://drive.google.com/uc?export=view&id='+encodeURIComponent(id),'https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w1200','https://lh3.googleusercontent.com/d/'+encodeURIComponent(id));
  list.push(url);
  return list.filter(function(v,i,a){return /^https?:\/\//i.test(v)&&a.indexOf(v)===i});
 }
 function imagemAbre(url){
  return new Promise(function(resolve){
   var lista=candidatosImagemDrive(url),i=0,finalizado=false;
   function proxima(){
    if(finalizado)return;
    if(i>=lista.length){finalizado=true;resolve('');return}
    var tentativa=lista[i++],img=new Image(),timer=setTimeout(function(){img.onload=img.onerror=null;proxima()},8000);
    img.onload=function(){if(finalizado)return;clearTimeout(timer);finalizado=true;resolve(tentativa)};
    img.onerror=function(){clearTimeout(timer);proxima()};
    img.src=tentativa;
   }
   proxima();
  });
 }
 async function resolverFotos(obj){
  var originais=normalizarFotos(obj),validas={};
  await Promise.all(Object.keys(originais).map(async function(k){var url=await imagemAbre(originais[k]);if(url)validas[k]=url}));
  return validas;
 }
 function lerCache(){
  try{
   var raw=localStorage.getItem(CACHE_KEY);
   if(raw){var parsed=JSON.parse(raw);fotos=normalizarFotos(parsed);return true}
  }catch(e){console.warn('[Biobel] Cache local de fotos inválido:',e)}
  return false;
 }
 function salvarCache(){
  try{localStorage.setItem(CACHE_KEY,JSON.stringify(fotos))}
  catch(e){console.warn('[Biobel] Não foi possível guardar o cache das fotos:',e)}
 }
 function foto(n){return fotos[norm(n)]||''}
 function cor(n){
  var h=0;for(var c of norm(n))h=(h*31+c.charCodeAt(0))|0;
  var paleta=['#0f766e','#2563eb','#9333ea','#c2410c','#be185d','#4d7c0f'];
  return paleta[Math.abs(h)%paleta.length];
 }
 function conteudoAvatar(n,size){
  var url=foto(n),initial=(String(n||'?').trim().charAt(0)||'?').toLocaleUpperCase('pt-BR');
  if(url)return '<img src="'+esc(bust(url))+'" alt="" draggable="false" style="width:'+size+'px;height:'+size+'px;object-fit:cover;border-radius:50%;display:block;pointer-events:none;" onerror="window.BiobelEquipeFotos&&window.BiobelEquipeFotos.falha(this)">';
  return '<span aria-hidden="true" style="width:'+size+'px;height:'+size+'px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(145deg,'+cor(n)+',#0f172a);color:#fff;font-weight:900;font-size:'+Math.round(size*.42)+'px;pointer-events:none;">'+esc(initial)+'</span>';
 }
 function avatar(n,size){
  size=Number(size)||38;
  return '<button type="button" class="biobel-avatar-edit" data-biobel-avatar-name="'+esc(n)+'" data-biobel-avatar-size="'+size+'" aria-label="Alterar foto de '+esc(n)+'" title="Clique para alterar a foto" style="display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;flex:none;width:'+size+'px;height:'+size+'px;padding:0;margin:0;border:0;border-radius:50%;background:transparent;cursor:pointer;touch-action:manipulation;overflow:hidden;">'+conteudoAvatar(n,size)+'</button>';
 }
 function falha(img){
  var btn=img&&img.closest?img.closest('[data-biobel-avatar-name]'):null;
  if(!btn)return;
  var n=btn.getAttribute('data-biobel-avatar-name')||'?',size=Number(btn.getAttribute('data-biobel-avatar-size'))||38;
  btn.innerHTML=conteudoAvatarSemFoto(n,size);
 }
 function conteudoAvatarSemFoto(n,size){
  var initial=(String(n||'?').trim().charAt(0)||'?').toLocaleUpperCase('pt-BR');
  return '<span aria-hidden="true" style="width:'+size+'px;height:'+size+'px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(145deg,'+cor(n)+',#0f172a);color:#fff;font-weight:900;font-size:'+Math.round(size*.42)+'px;pointer-events:none;">'+esc(initial)+'</span>';
 }
 function atualizarAvatares(){
  document.querySelectorAll('[data-biobel-avatar-name]').forEach(function(btn){
   var n=btn.getAttribute('data-biobel-avatar-name')||'',size=Number(btn.getAttribute('data-biobel-avatar-size'))||38;
   btn.innerHTML=conteudoAvatar(n,size);
  });
 }
 async function carregar(force){
  if(pending&&!force)return pending;
  pending=consultarPonteCrua().then(async function(raw){
   await aplicarFotosDaPonte(raw);ready=true;
   window.dispatchEvent(new CustomEvent('biobel:fotos-equipe-ready',{detail:{fotos:Object.assign({},fotos)}}));
   return fotos;
  }).catch(function(e){
   ready=true;console.warn('[Biobel] Não foi possível sincronizar as fotos com o Apps Script; mantendo o cache local.',e);
   atualizarAvatares();
   window.dispatchEvent(new CustomEvent('biobel:fotos-equipe-ready',{detail:{fotos:Object.assign({},fotos),offline:true}}));
   return fotos;
  }).finally(function(){pending=null});
  return pending;
 }
 function toast(msg,erro){
  var old=$('biobelFotoBridgeToast');if(old)old.remove();
  var box=document.createElement('div');box.id='biobelFotoBridgeToast';box.setAttribute('role','status');box.setAttribute('aria-live','polite');
  box.textContent=msg;
  box.style.cssText='position:fixed;z-index:12020;left:50%;bottom:22px;transform:translateX(-50%);max-width:min(92vw,460px);padding:12px 16px;border-radius:12px;background:'+(erro?'#7f1d1d':'#075e46')+';color:#fff;font:700 13px/1.45 system-ui;box-shadow:0 8px 28px rgba(0,0,0,.35);text-align:center;';
  document.body.appendChild(box);setTimeout(function(){box.remove()},5000);
 }
 function adicionarEstilos(){
  if($('biobelFotoEditorStyles'))return;
  var s=document.createElement('style');s.id='biobelFotoEditorStyles';
  s.textContent='.biobel-foto-editor-backdrop{position:fixed;inset:0;z-index:12000;background:rgba(2,8,18,.82);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:14px}.biobel-foto-editor{width:min(100%,430px);max-height:94vh;overflow:auto;background:#0d1b2e;color:#dce5f2;border:1px solid #29405b;border-radius:18px;padding:17px;box-shadow:0 24px 80px rgba(0,0,0,.5);font:14px system-ui}.biobel-foto-editor h2{font-size:18px;margin:0 0 5px}.biobel-foto-editor p{font-size:12px;color:#9aacc2;line-height:1.5;margin:0 0 12px}.biobel-foto-editor canvas{display:block;width:min(100%,320px);height:auto;aspect-ratio:1;margin:12px auto;border-radius:50%;background:#17283d;touch-action:none}.biobel-foto-editor .current-photo-preview{display:block;width:88px;height:88px;object-fit:cover;border-radius:50%;margin:10px auto;border:2px solid #49627d}.biobel-foto-editor button,.biobel-foto-editor label{font:800 12px system-ui;border:0;border-radius:9px;padding:10px 13px;cursor:pointer}.biobel-foto-editor .primary{background:#27d7a0;color:#06251b}.biobel-foto-editor .secondary{background:#20334b;color:#dce5f2}.biobel-foto-editor .danger{background:#7f1d1d;color:#fff}.biobel-foto-editor .actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:14px}.biobel-foto-editor input[type=range]{width:100%;accent-color:#27d7a0}.biobel-foto-editor .file-label{display:inline-flex;align-items:center;gap:7px;background:#20334b;color:#dce5f2}.biobel-foto-editor button:disabled{opacity:.55;cursor:wait}body.light-mode .biobel-foto-editor{background:#f8fafc;color:#172033;border-color:#d7e1ec}body.light-mode .biobel-foto-editor p{color:#52647b}';
  document.head.appendChild(s);
 }
 function abrirEditor(nome){
  if(editorAberto)return;editorAberto=true;adicionarEstilos();
  var overlay=document.createElement('div');overlay.className='biobel-foto-editor-backdrop';overlay.id='biobelFotoEditorOverlay';
  overlay.innerHTML='<section class="biobel-foto-editor" role="dialog" aria-modal="true" aria-labelledby="biobelFotoEditorTitulo"><h2 id="biobelFotoEditorTitulo">📸 Foto de '+esc(nome)+'</h2><p>Escolha uma imagem, ajuste o enquadramento e salve. A nova foto aparecerá para toda a equipe.</p><label class="file-label" for="biobelFotoEditorArquivo">🖼️ Escolher imagem</label><input id="biobelFotoEditorArquivo" type="file" accept="image/*" hidden><img id="biobelFotoEditorFotoAtual" class="current-photo-preview" alt="Foto atual da vendedora" hidden><canvas id="biobelFotoEditorCanvas" width="320" height="320" aria-label="Prévia quadrada da foto"></canvas><label for="biobelFotoEditorZoom" style="display:block;padding:0;background:transparent;color:inherit;">Zoom</label><input id="biobelFotoEditorZoom" type="range" min="1" max="3" step=".01" value="1"><p id="biobelFotoEditorAjuda">Arraste a imagem para ajustar. O recorte será quadrado.</p><div class="actions"><button type="button" class="secondary" id="biobelFotoEditorCancelar">Cancelar</button><button type="button" class="danger" id="biobelFotoEditorRemover">Remover foto</button><button type="button" class="primary" id="biobelFotoEditorSalvar" disabled>Salvar foto</button></div></section>';
  document.body.appendChild(overlay);
  var canvas=$('biobelFotoEditorCanvas'),ctx=canvas.getContext('2d'),input=$('biobelFotoEditorArquivo'),zoom=$('biobelFotoEditorZoom'),save=$('biobelFotoEditorSalvar'),remove=$('biobelFotoEditorRemover'),help=$('biobelFotoEditorAjuda');
  var img=null,scale=1,dx=0,dy=0,drag=null,originalUrl='';
  var fotoAtualPreview=$('biobelFotoEditorFotoAtual');
  function onKey(e){if(e.key==='Escape'&&editorAberto)fechar()}
  remove.style.display=foto(nome)?'inline-flex':'none';
  function fechar(){document.removeEventListener('keydown',onKey);if(originalUrl)URL.revokeObjectURL(originalUrl);overlay.remove();editorAberto=false}
  function desenhar(){
   ctx.clearRect(0,0,320,320);ctx.fillStyle='#17283d';ctx.fillRect(0,0,320,320);
   if(!img){ctx.fillStyle='#9aacc2';ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText('Escolha uma imagem',160,165);return}
   var base=Math.max(320/img.width,320/img.height),w=img.width*base*scale,h=img.height*base*scale;
   dx=Math.min(0,Math.max(320-w,dx));dy=Math.min(0,Math.max(320-h,dy));
   ctx.save();ctx.beginPath();ctx.rect(0,0,320,320);ctx.clip();ctx.drawImage(img,dx,dy,w,h);ctx.restore();
  }
  var fotoAtual=foto(nome);
  if(fotoAtual){
   help.textContent='Foto atual exibida separadamente. Escolha uma nova imagem para substituir.';
   fotoAtualPreview.crossOrigin='anonymous';
   fotoAtualPreview.onload=function(){fotoAtualPreview.hidden=false};
   fotoAtualPreview.onerror=function(){fotoAtualPreview.hidden=true;help.textContent='A foto atual não abriu, mas você pode escolher uma nova imagem para substituir.'};
   fotoAtualPreview.src=bust(fotoAtual);
  }
  input.addEventListener('change',function(){
   var file=input.files&&input.files[0];if(!file)return;
   if(!/^image\//.test(file.type)||file.size>15*1024*1024){help.textContent='Escolha uma imagem válida de até 15 MB.';input.value='';return}
   if(originalUrl)URL.revokeObjectURL(originalUrl);originalUrl=URL.createObjectURL(file);
   var next=new Image();next.onload=function(){canvas.width=320;canvas.height=320;ctx=canvas.getContext('2d');img=next;scale=1;zoom.value='1';var base=Math.max(320/img.width,320/img.height);dx=(320-img.width*base)/2;dy=(320-img.height*base)/2;save.disabled=false;help.textContent='Arraste a imagem para ajustar o recorte. Use o controle para aproximar.';desenhar()};
   next.onerror=function(){help.textContent='Não foi possível abrir esta imagem.'};next.src=originalUrl;
  });
  zoom.addEventListener('input',function(){if(!img)return;var old=scale;scale=Number(zoom.value)||1;var ratio=scale/old;dx=160-(160-dx)*ratio;dy=160-(160-dy)*ratio;desenhar()});
  canvas.addEventListener('pointerdown',function(e){if(!img)return;drag={x:e.clientX,y:e.clientY,dx:dx,dy:dy};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',function(e){if(!drag)return;var rect=canvas.getBoundingClientRect(),factor=320/rect.width;dx=drag.dx+(e.clientX-drag.x)*factor;dy=drag.dy+(e.clientY-drag.y)*factor;desenhar()});
  canvas.addEventListener('pointerup',function(){drag=null});canvas.addEventListener('pointercancel',function(){drag=null});
  $('biobelFotoEditorCancelar').addEventListener('click',fechar);
  overlay.addEventListener('click',function(e){if(e.target===overlay)fechar()});
  document.addEventListener('keydown',onKey);
  save.addEventListener('click',async function(){
   if(!img)return;
   save.disabled=true;remove.disabled=true;
   help.textContent='Enviando foto… a ponte pode levar até 1 minuto. Não feche esta janela.';
   try{
    var anteriorRaw=await consultarPonteCrua(),anterior=registroFoto(anteriorRaw,nome);
    var dataUrl=canvas.toDataURL('image/jpeg',.88),base64=dataUrl.split(',')[1];
    await enviar({acao:'salvar',nome:nome,base64:base64,mimeType:'image/jpeg'});
    var confirmado=await confirmarFoto(nome,'salvar',anterior,function(msg){help.textContent=msg});
    await aplicarFotosDaPonte(confirmado.raw);
    ultimoErroSalvamento=null;
    fechar();toast('✅ Foto de '+nome+' atualizada para todos!');
   }catch(e){
    ultimoErroSalvamento=String(e&&e.message||e||'Erro desconhecido');
    console.warn('[Biobel] Falha ao salvar foto:',e);
    help.textContent='Falha ao salvar: '+ultimoErroSalvamento+' Você pode tentar novamente.';
    save.disabled=false;remove.disabled=false;
    toast('Não consegui confirmar o envio: '+ultimoErroSalvamento,true);
   }
  });
  remove.addEventListener('click',function(){
   if(!foto(nome))return;
   var old=$('biobelFotoEditorConfirmarRemocao');if(old){old.remove();remove.textContent='Remover foto';return}
   var box=document.createElement('div');box.id='biobelFotoEditorConfirmarRemocao';box.style.cssText='margin-top:12px;padding:12px;border:1px solid #9f3434;border-radius:10px;background:rgba(127,29,29,.18);';
   box.innerHTML='<p style="margin:0 0 10px;color:inherit">Tem certeza que deseja remover a foto de '+esc(nome)+' para toda a equipe?</p><div class="actions" style="margin:0"><button type="button" class="secondary" id="biobelFotoEditorCancelarRemocao">Manter foto</button><button type="button" class="danger" id="biobelFotoEditorConfirmarRemocaoBtn">Sim, remover</button></div>';
   remove.insertAdjacentElement('beforebegin',box);remove.textContent='Fechar confirmação';
   $('biobelFotoEditorCancelarRemocao').addEventListener('click',function(){box.remove();remove.textContent='Remover foto'});
   $('biobelFotoEditorConfirmarRemocaoBtn').addEventListener('click',async function(){
    save.disabled=true;remove.disabled=true;$('biobelFotoEditorConfirmarRemocaoBtn').disabled=true;
    help.textContent='Removendo foto… a ponte pode levar até 1 minuto. Não feche esta janela.';
    try{
     var anteriorRaw=await consultarPonteCrua();
     await enviar({acao:'remover',nome:nome});
     var confirmado=await confirmarFoto(nome,'remover',registroFoto(anteriorRaw,nome),function(msg){help.textContent=msg});
     await aplicarFotosDaPonte(confirmado.raw);
     ultimoErroSalvamento=null;
     fechar();toast('🗑️ Foto de '+nome+' removida para todos.');
    }catch(e){
     ultimoErroSalvamento=String(e&&e.message||e||'Erro desconhecido');
     console.warn('[Biobel] Falha ao remover foto:',e);
     help.textContent='Falha ao remover: '+ultimoErroSalvamento+' Você pode tentar novamente.';
     save.disabled=false;remove.disabled=false;$('biobelFotoEditorConfirmarRemocaoBtn').disabled=false;
     toast('Não consegui confirmar a remoção: '+ultimoErroSalvamento,true);
    }
   });
  });
  desenhar();
 }
 async function enviar(payload){
  var body=JSON.stringify(payload);
  // Contrato do Apps Script: {nome, acao, base64, mimeType}; text/plain evita preflight CORS.
  // A resposta no-cors é opaca; confirmar pelo GET listar antes de atualizar a interface.
  await fetch(ENDPOINT,{method:'POST',mode:'no-cors',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:body});
 }
 async function consultarPonteCrua(){
  var r;
  try{r=await fetch(ENDPOINT+'?acao=listar&_='+Date.now(),{method:'GET',mode:'cors',cache:'no-store',credentials:'omit'})}
  catch(e){throw Error('A ponte não respondeu ao consultar a lista: '+(e&&e.message||e))}
  if(!r.ok)throw Error('A ponte respondeu HTTP '+r.status);
  var data;try{data=await r.json()}catch(e){throw Error('A ponte respondeu, mas o JSON não pôde ser lido: '+(e&&e.message||e))}
  if(!data||!(data.success===true||data.ok===true)||!data.fotos||typeof data.fotos!=='object')throw Error('Resposta inesperada da ponte de fotos.');
  ultimaListaCrua=data.fotos;
  return data.fotos;
 }
 function registroFoto(raw,nome){
  if(!raw||typeof raw!=='object')return null;
  var chave=Object.keys(raw).find(function(k){return norm(k)===norm(nome)});
  return chave===undefined?undefined:raw[chave];
 }
 async function aplicarFotosDaPonte(raw){
  var proximo=Object.assign({},fotos);
  Object.keys(raw||{}).forEach(function(k){if(raw[k]===null)delete proximo[norm(k)]});
  await Promise.all(Object.keys(raw||{}).map(async function(k){
   var item=raw[k],url=typeof item==='string'?item:(item&&typeof item.url==='string'?item.url:'');
   if(!url)return;
   var chave=norm(k),aberta=await imagemAbre(url);
   if(aberta)proximo[chave]=aberta;
   else if(!proximo[chave])proximo[chave]=candidatosImagemDrive(url)[0]||url;
  }));
  fotos=proximo;syncRevision=Date.now();ready=true;salvarCache();atualizarAvatares();
  return fotos;
 }
 function mudouRegistro(antes,depois){
  if(!depois)return false;
  var idAntes=antes&&antes.arquivoId!=null?String(antes.arquivoId):'';
  var idDepois=depois&&depois.arquivoId!=null?String(depois.arquivoId):'';
  var dataAntes=antes&&antes.atualizadoEm!=null?String(antes.atualizadoEm):'';
  var dataDepois=depois&&depois.atualizadoEm!=null?String(depois.atualizadoEm):'';
  return (!!idDepois&&idDepois!==idAntes)||(!!dataDepois&&dataDepois!==dataAntes);
 }
 async function confirmarFoto(nome,acao,anterior,onStatus){
  var inicio=Date.now(),limite=60000,intervalo=2000,ultima=null,ultimoErro=null;
  while(Date.now()-inicio<=limite){
   var decorrido=Math.round((Date.now()-inicio)/1000);
   if(onStatus)onStatus(acao==='salvar'?'Enviando foto… aguardando confirmação da ponte ('+decorrido+'s/60s). Não feche esta janela.':'Removendo foto… aguardando confirmação da ponte ('+decorrido+'s/60s). Não feche esta janela.');
   try{
    ultima=await consultarPonteCrua();
    var atual=registroFoto(ultima,nome);
    if(acao==='remover'?atual===null: mudouRegistro(anterior,atual)){
     return {raw:ultima,registro:atual};
    }
    ultimoErro='A ponte respondeu, mas a foto ainda não mudou (arquivoId/atualizadoEm permanecem iguais).';
   }catch(e){ultimoErro='Falha ao consultar a ponte: '+(e&&e.message||e)}
   if(Date.now()-inicio>=limite)break;
   await new Promise(function(resolve){setTimeout(resolve,intervalo)});
  }
  if(acao==='remover'&&ultima&&registroFoto(ultima,nome)!==null)throw Error('Tempo esgotado após 60 segundos: a ponte ainda retorna a foto anterior.');
  throw Error('Tempo esgotado após 60 segundos. '+(ultimoErro||'A ponte não confirmou a alteração.'));
 }
 // Captura no window: ocorre antes dos listeners de captura registrados em document.
 window.addEventListener('click',function(e){
  var target=e.target&&e.target.nodeType===3?e.target.parentElement:e.target;
  var btn=target&&target.closest?target.closest('[data-biobel-avatar-name]'):null;
  if(!btn)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  abrirEditor(btn.getAttribute('data-biobel-avatar-name')||'');
 },true);
 // Mantém o editor vivo se algum renderer substituir o conteúdo da página.
 var editorGuard=new MutationObserver(function(){
  if(!editorAberto)return;
  var overlay=$('biobelFotoEditorOverlay');
  if(overlay&&!overlay.isConnected&&document.body)document.body.appendChild(overlay);
 });
 if(document.documentElement)editorGuard.observe(document.documentElement,{childList:true,subtree:true});
 window.BiobelEquipeFotos={carregar:carregar,foto:foto,avatar:avatar,falha:falha,norm:norm,diagnostico:function(){return {versao:'v'+REV,endpoint:ENDPOINT,ultimaListaCrua:ultimaListaCrua?JSON.parse(JSON.stringify(ultimaListaCrua)):null,fotosResolvidas:Object.assign({},fotos),ultimoErroSalvamento:ultimoErroSalvamento}},get ready(){return ready},get fotos(){return Object.assign({},fotos)}};
 lerCache();
 carregar(false);
 window.addEventListener('storage',function(e){if(e.key===CACHE_KEY){lerCache();atualizarAvatares()}});
})();
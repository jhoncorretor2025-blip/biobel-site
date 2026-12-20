/* Biobel — fotos oficiais da equipe v12.25 */
(function(){
 'use strict';
 const norm=s=>String(s||'').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
 let fotos={},pending=null,ready=false;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function bust(url){if(!url)return '';try{const u=new URL(url,document.baseURI);u.searchParams.set('v',String(window.BIOBEL_FOTOS_REV||Date.now()));return u.href}catch(_){return url+(url.includes('?')?'&':'?')+'v='+Date.now()}}
 function carregar(force){
  if(pending&&!force)return pending;
  pending=fetch('./equipe/fotos.json?v=12.25&ts='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Índice de fotos indisponível');return r.json()}).then(x=>{
   const map={};if(x&&typeof x==='object'&&!Array.isArray(x))Object.entries(x).forEach(([k,v])=>{if(typeof v==='string'&&v.trim())map[norm(k)]=bust(v.trim())});
   fotos=map;ready=true;window.dispatchEvent(new CustomEvent('biobel:fotos-equipe-ready'));return fotos;
  }).catch(e=>{ready=true;console.warn('[Biobel] Não foi possível carregar equipe/fotos.json:',e);window.dispatchEvent(new CustomEvent('biobel:fotos-equipe-ready'));return fotos}).finally(()=>{pending=null});
  return pending;
 }
 function cor(n){let h=0;for(const c of norm(n))h=(h*31+c.charCodeAt(0))|0;return ['#0f766e','#2563eb','#9333ea','#c2410c','#be185d','#4d7c0f'][Math.abs(h)%6]}
 function foto(n){return fotos[norm(n)]||''}
 function falha(img){
  const n=img?.getAttribute('data-nome')||'?',size=Number(img?.getAttribute('data-size'))||38,initial=(String(n).trim().charAt(0)||'?').toLocaleUpperCase('pt-BR');
  const wrap=document.createElement('span');wrap.style.cssText='display:inline-flex;flex-direction:column;align-items:center;gap:3px;max-width:150px;';
  const av=document.createElement('span');av.textContent=initial;av.setAttribute('aria-label','Avatar de '+n);av.style.cssText='width:'+size+'px;height:'+size+'px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:none;background:linear-gradient(145deg,'+cor(n)+',#0f172a);border:2px solid rgba(255,255,255,.16);color:#fff;font-weight:900;font-size:'+Math.round(size*.42)+'px;';
  const link=document.createElement('a');link.href='administracao.html#biobelEquipeFotosCard';link.title='Foto não encontrada. Envie em Administração > Funcionários > Fotos da equipe.';link.textContent='Sem foto cadastrada · enviar';link.style.cssText='font-size:9px;line-height:1.2;color:#fbbf24;text-decoration:underline;';
  wrap.append(av,link);if(img?.parentNode)img.replaceWith(wrap);
 }
 function avatar(n,size=38){
  const url=foto(n),initial=(String(n||'?').trim().charAt(0)||'?').toLocaleUpperCase('pt-BR');
  const fallback='<span class="biobel-foto-inicial" aria-label="Avatar de '+esc(n)+'" style="width:'+size+'px;height:'+size+'px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:none;background:linear-gradient(145deg,'+cor(n)+',#0f172a);border:2px solid rgba(255,255,255,.16);color:#fff;font-weight:900;font-size:'+Math.round(size*.42)+'px;">'+esc(initial)+'</span>';
  if(!url)return fallback+aviso(n);
  return '<img src="'+esc(url)+'" data-nome="'+esc(n)+'" data-size="'+size+'" alt="Foto de '+esc(n)+'" loading="lazy" style="width:'+size+'px;height:'+size+'px;object-fit:cover;border-radius:50%;border:2px solid rgba(148,163,184,.35);flex:none;" onerror="window.BiobelEquipeFotos&&window.BiobelEquipeFotos.falha(this)">';
 }
 function aviso(n){return '<a href="administracao.html#biobelEquipeFotosCard" title="Cadastrar foto de '+esc(n)+'" style="display:block;font-size:9px;line-height:1.2;color:#fbbf24;text-decoration:underline;margin-top:3px;">Sem foto cadastrada — enviar em Administração &gt; Funcionários &gt; Fotos da equipe</a>'}
 window.BiobelEquipeFotos={carregar,foto,avatar,aviso,falha,norm,get ready(){return ready},get fotos(){return Object.assign({},fotos)}};
 carregar();
})();
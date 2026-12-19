/* Biobel — fotos de equipe v12.23 */
(function(){
 const norm=s=>String(s||'').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
 let fotos={},pending=null,ready=false;
 function carregar(){if(pending)return pending;pending=fetch('./equipe/fotos.json?v=12.23',{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(x=>{fotos=x&&typeof x==='object'?x:{};ready=true;window.dispatchEvent(new CustomEvent('biobel:fotos-equipe-ready'));return fotos}).catch(()=>{ready=true;return fotos});return pending}
 function cor(n){let h=0;for(const c of norm(n))h=(h*31+c.charCodeAt(0))|0;return ['#0f766e','#2563eb','#9333ea','#c2410c','#be185d','#4d7c0f'][Math.abs(h)%6]}
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function foto(n){return fotos[norm(n)]||fotos[String(n||'').trim()]||''}
 function avatar(n,size=38){const url=foto(n),initial=(String(n||'?').trim().charAt(0)||'?').toLocaleUpperCase('pt-BR');if(url)return '<img src="'+esc(url)+'" alt="Foto de '+esc(n)+'" loading="lazy" style="width:'+size+'px;height:'+size+'px;object-fit:cover;border-radius:50%;border:2px solid rgba(148,163,184,.35);flex:none;">';return '<span aria-label="Avatar de '+esc(n)+'" style="width:'+size+'px;height:'+size+'px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:none;background:linear-gradient(145deg,'+cor(n)+',#0f172a);border:2px solid rgba(255,255,255,.16);color:#fff;font-weight:900;font-size:'+Math.round(size*.42)+'px;">'+esc(initial)+'</span>'}
 window.BiobelEquipeFotos={carregar,foto,avatar,norm,get ready(){return ready}};carregar();
})();
(function(){
'use strict';
const WHATSAPP='555134882810',KEY='biobel_pedido_v1';
const money=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v||0);
const unitPrice=p=>Number.isFinite(p.preco)?p.preco:(Number.isFinite(p.precoPix)?p.precoPix:null);
const discount=p=>p.precoAntigo!=null&&unitPrice(p)!=null&&p.precoAntigo>unitPrice(p)?Math.round((1-unitPrice(p)/p.precoAntigo)*100):0;
const savings=(items,cart)=>Math.round((items.reduce((sum,p)=>sum+(p.precoAntigo!=null&&unitPrice(p)!=null&&p.precoAntigo>unitPrice(p)?(p.precoAntigo-unitPrice(p))*(cart[p.id]||0):0),0)+Number.EPSILON)*100)/100;
const filterProducts=(items,{q='',categoria='',marca=''}={})=>items.filter(p=>(!q||[p.nome,p.marca,p.categoria].join(' ').toLocaleLowerCase('pt-BR').includes(q.toLocaleLowerCase('pt-BR')))&&(!categoria||p.categoria===categoria)&&(!marca||p.marca.toLocaleLowerCase('pt-BR').includes(marca.toLocaleLowerCase('pt-BR'))));
const sortProducts=(items,mode)=>[...items].sort((a,b)=>mode==='menor'?(a.preco??Infinity)-(b.preco??Infinity):mode==='desconto'?discount(b)-discount(a):mode==='az'?a.nome.localeCompare(b.nome,'pt-BR'):0);
const cartTotal=(items,cart)=>Math.round((items.reduce((sum,p)=>sum+(unitPrice(p)!=null?unitPrice(p)*(cart[p.id]||0):0),0)+Number.EPSILON)*100)/100;
const core={money,unitPrice,discount,savings,filterProducts,sortProducts,cartTotal};
if(typeof module!=='undefined'&&module.exports)module.exports=core;
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
const state={products:[],cart:loadCart(),query:'',categoria:'',marca:'',sort:'relevancia'};
function loadCart(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}}
function saveCart(){localStorage.setItem(KEY,JSON.stringify(state.cart));renderCart()}
function wa(text){return 'https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(text)}
function toast(msg){const el=$('toast');if(!el)return;el.textContent=msg;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2300)}
function escapeAttr(v){return String(v??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function img(p){if(!p.foto)return '<div class="product-photo-placeholder" role="img" aria-label="Foto não cadastrada para '+escapeAttr(p.nome)+'"><span>Imagem não cadastrada</span></div>';const src=p.foto+(p.foto.includes('?')?'&':'?')+'v=1.0.10';const alt='Foto do produto '+p.nome+' da marca '+p.marca+', categoria '+p.categoria+', na Biobel Cosméticos';return '<img class="product-photo photo-'+escapeAttr(p.imagemClasse||'padrao')+'" src="'+escapeAttr(src)+'" alt="'+escapeAttr(alt)+'" loading="lazy" decoding="async">'}
function priceMarkup(p){const current=unitPrice(p);if(current==null){if(p.precoMinimo!=null)return '<div class="product-price"><strong>A partir de '+money(p.precoMinimo)+'</strong>'+(p.precoMaximo!=null?'<small>até '+money(p.precoMaximo)+'</small>':'')+(p.condicaoPreco?'<small>'+p.condicaoPreco+'</small>':'')+'</div>';return '<p class="product-price"><strong>Preço sob consulta</strong></p>'}const d=discount(p),old=p.precoAntigo!=null&&p.precoAntigo>current?'<span class="old-price">'+money(p.precoAntigo)+'</span>':'',pix=Number.isFinite(p.precoPix)?'<div class="pix-price"><span>Preço no Pix</span><strong>'+money(p.precoPix)+'</strong></div>':'',valid=p.validadeOferta?'<small class="offer-validity">Oferta válida até '+escapeAttr(p.validadeOferta)+'</small>':'';return '<div class="product-price">'+(d?'<span class="discount">-'+d+'% OFF</span>':'')+old+'<strong>'+money(current)+'</strong>'+(p.condicaoPreco?'<small>'+escapeAttr(p.condicaoPreco)+'</small>':'')+pix+valid+'</div>'}
function card(p){return '<article class="product-card"><button type="button" class="product-image" data-detail="'+p.id+'" aria-label="Ver detalhes de '+escapeAttr(p.nome)+'">'+img(p)+'</button><div class="product-content">'+(p.novidade?'<span class="product-new">Novidade</span>':'')+'<span class="product-brand">'+p.marca+'</span><h3>'+p.nome+'</h3><p>'+p.descricaoCurta+'</p>'+priceMarkup(p)+'<div class="product-actions">'+(p.preco==null||p.somenteConsulta?'<button class="consult-btn" data-consult="'+p.id+'">Escolher pelo WhatsApp</button>':'<button class="add-btn" data-add="'+p.id+'">＋ Adicionar</button>')+'<button class="details-btn" data-detail="'+p.id+'">Detalhes</button>'+'</div></div></article>'}
function filtered(){return sortProducts(filterProducts(state.products,{q:state.query,categoria:state.categoria,marca:state.marca}),state.sort)}
function render(){const all=filtered(),offers=state.products.filter(p=>discount(p)>0);$('productsGrid').innerHTML=all.length?all.map(card).join(''):'<p class="loading">Nenhum produto encontrado. Tente outra busca ou filtro.</p>';$('ofertasGrid').innerHTML=offers.length?offers.map(card).join(''):'<p class="loading">Novas ofertas serão cadastradas em breve.</p>';$('resultCount').textContent=all.length+' produto(s) encontrado(s)';$('filtroCategoria').value=state.categoria;$('filtroMarca').value=state.marca;$('ordenacao').value=state.sort;renderChips()}
function renderFilters(){const cats=[...new Set(state.products.map(p=>p.categoria))].sort(),brands=[...new Set(state.products.map(p=>p.marca))].sort();$('filtroCategoria').innerHTML='<option value="">Todas</option>'+cats.map(x=>'<option>'+x+'</option>').join('');$('filtroMarca').innerHTML='<option value="">Todas</option>'+brands.map(x=>'<option>'+x+'</option>').join('');$('brandChips').innerHTML=brands.map(b=>'<button type="button" data-brand="'+b.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" class="'+(state.marca.toLocaleLowerCase('pt-BR')===b.toLocaleLowerCase('pt-BR')?'active':'')+'">'+b+'</button>').join('')}
function renderChips(){$('activeFilters').innerHTML=(state.categoria?'<button class="filter-chip" data-clear="categoria">'+state.categoria+' ×</button>':'')+(state.marca?'<button class="filter-chip" data-clear="marca">'+state.marca+' ×</button>':'')+(state.query?'<button class="filter-chip" data-clear="query">Busca: '+state.query+' ×</button>':'')}
function add(id){state.cart[id]=(state.cart[id]||0)+1;saveCart();toast('Produto adicionado à sacola!')}
function setQty(id,n){if(n<=0)delete state.cart[id];else state.cart[id]=n;saveCart()}
function renderCart(){const count=Object.values(state.cart).reduce((a,b)=>a+b,0);$('bagCount').textContent=count;$('mobileBagCount').textContent=count;$('sendOrder').disabled=count===0;$('sendOrder').setAttribute('aria-disabled',String(count===0));const lines=state.products.filter(p=>state.cart[p.id]);$('bagItems').innerHTML=lines.length?lines.map(p=>{const unit=unitPrice(p),old=p.precoAntigo!=null&&unit!=null&&p.precoAntigo>unit,sub=unit==null?'Subtotal a confirmar':money(unit*state.cart[p.id]),saved=old?'<small class="bag-line-saving">Economia: '+money((p.precoAntigo-unit)*state.cart[p.id])+'</small>':'';return '<div class="bag-line"><div><h4>'+escapeAttr(p.nome)+'</h4><small>'+(unit==null?(p.precoMinimo!=null?'A partir de '+money(p.precoMinimo):'Preço a confirmar'):money(unit))+' · '+sub+'</small>'+saved+'</div><div class="bag-line-actions"><div class="qty-control"><button type="button" data-qty="'+p.id+'" data-delta="-1" aria-label="Diminuir quantidade de '+escapeAttr(p.nome)+'">−</button><b aria-live="polite">'+state.cart[p.id]+'</b><button type="button" data-qty="'+p.id+'" data-delta="1" aria-label="Aumentar quantidade de '+escapeAttr(p.nome)+'">+</button></div><button type="button" class="remove-item" data-remove="'+p.id+'" aria-label="Remover '+escapeAttr(p.nome)+' da sacola">Remover</button></div></div>'}).join(''):'<p class="loading">Sua sacola está vazia. Adicione produtos para montar o pedido.</p>';$('bagSubtotal').textContent=money(cartTotal(state.products,state.cart));const saved=savings(state.products,state.cart);$('bagSavings').textContent=saved>0?'Você economiza '+money(saved)+' nesta sacola.':'';$('bagSavings').hidden=saved<=0}
let returnFocus=null,lockedScroll='';
function lockPage(){if(lockedScroll==='__locked__')return;lockedScroll=document.body.style.overflow;document.body.style.overflow='hidden';if(lockedScroll==='')lockedScroll='__locked__'}
function unlockPage(){if(lockedScroll==='__locked__')document.body.style.overflow='';else if(lockedScroll!=='')document.body.style.overflow=lockedScroll;lockedScroll=''}
function focusables(root){return [...root.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>!el.closest('[inert]')&&el.getClientRects().length)}
function trapFocus(e,root){const items=focusables(root);if(!items.length){e.preventDefault();root.focus();return}const first=items[0],last=items[items.length-1];if(e.shiftKey&&(document.activeElement===first||!root.contains(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!root.contains(document.activeElement))){e.preventDefault();first.focus()}}
function activeOverlay(){if($('productModal').classList.contains('open'))return $('productModal');if($('bagDrawer').classList.contains('open'))return $('bagDrawer');return null}
function openBag(){if($('bagDrawer').classList.contains('open'))return;returnFocus=document.activeElement;lockPage();$('bagDrawer').inert=false;$('drawerBackdrop').inert=false;$('bagDrawer').classList.add('open');$('drawerBackdrop').classList.add('open');$('bagDrawer').setAttribute('aria-hidden','false');$('drawerBackdrop').setAttribute('aria-hidden','false');requestAnimationFrame(()=>$('fecharSacola').focus())}
function closeBag(){if(!$('bagDrawer').classList.contains('open'))return;$('bagDrawer').classList.remove('open');$('drawerBackdrop').classList.remove('open');$('bagDrawer').setAttribute('aria-hidden','true');$('drawerBackdrop').setAttribute('aria-hidden','true');$('bagDrawer').inert=true;$('drawerBackdrop').inert=true;unlockPage();if(returnFocus?.isConnected)returnFocus.focus();returnFocus=null}
function closeModal(){if(!$('productModal').classList.contains('open'))return;$('productModal').classList.remove('open');$('productModal').setAttribute('aria-hidden','true');$('productModal').inert=true;unlockPage();if(returnFocus?.isConnected)returnFocus.focus();returnFocus=null}
function consult(p){window.open(wa('Olá! Gostaria de consultar preço e disponibilidade do produto '+p.nome+' na Biobel.'),'_blank','noopener')}
function detail(p){const d=discount(p),related=state.products.filter(x=>x.id!==p.id&&x.categoria===p.categoria);$('productDetail').innerHTML='<div class="detail-layout"><div>'+img(p)+'</div><div class="detail-copy"><span class="product-brand">'+p.marca+' · '+p.categoria+'</span><h2>'+p.nome+'</h2><p>'+p.descricaoCurta+'</p>'+priceMarkup(p)+'<p><b>Tamanho:</b> '+(p.tamanho||'Consulte a embalagem')+'</p><p><b>Para quem é:</b> '+p.paraQuem+'</p><p><b>Modo de uso:</b> '+p.modoDeUso+'</p><p><b>Estoque:</b> '+p.estoque+'</p><p><b>Reserva:</b> '+p.reserva+'</p>'+(p.preco==null?'<button class="btn primary" data-consult="'+p.id+'">Consultar pelo WhatsApp</button>':'<button class="btn primary" data-add="'+p.id+'">Adicionar à sacola</button> <button class="btn light" data-consult="'+p.id+'">Tirar dúvida</button>')+(related.length?'<p><b>Relacionados:</b> '+related.map(x=>x.nome).join(' · ')+'</p>':'')+'</div></div>';returnFocus=document.activeElement;lockPage();$('productModal').inert=false;$('productModal').classList.add('open');$('productModal').setAttribute('aria-hidden','false');requestAnimationFrame(()=>$('fecharProduto').focus())}
function sendOrder(){const lines=state.products.filter(p=>state.cart[p.id]);if(!lines.length){toast('Sua sacola está vazia.');return}const saved=savings(state.products,state.cart);const text=['Olá, Biobel! Gostaria de fazer este pedido:','',...lines.map(p=>'- '+p.nome+' | qtd. '+state.cart[p.id]+' | '+(unitPrice(p)==null?'preço/faixa a confirmar':money(unitPrice(p)*state.cart[p.id]))),'','Subtotal estimado: '+money(cartTotal(state.products,state.cart)),...(saved>0?['Economia estimada: '+money(saved)]:[]),'Itens com preço sob consulta e disponibilidade devem ser confirmados pela equipe.'];window.open(wa(text.join('\\n')),'_blank','noopener')}
let searchScrollPending=false;
function syncQuery(v){state.query=v;$('buscaTopo').value=v;$('buscaCatalogo').value=v;render();if(v.trim()&&!searchScrollPending){searchScrollPending=true;requestAnimationFrame(()=>{$('produtos').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});searchScrollPending=false})}}
let responsiveMobile=null;
function syncResponsiveControls(){
 const mobile=window.matchMedia('(max-width: 700px)').matches;
 if(responsiveMobile!==mobile){
  responsiveMobile=mobile;
  $('mainNav').classList.remove('open');
  $('menuToggle').setAttribute('aria-expanded','false');
  $('menuToggle').setAttribute('aria-label','Abrir menu');
  $('menuToggle').textContent='☰';
  $('filterToggle').setAttribute('aria-expanded','false');
 }
 const menuOpen=mobile&&$('mainNav').classList.contains('open');
 $('menuToggle').hidden=!mobile;
 $('mainNav').hidden=mobile&&!menuOpen;
 $('mainNav').inert=mobile&&!menuOpen;
 $('filterToggle').hidden=!mobile;
 const filtersOpen=mobile&&$('filterToggle').getAttribute('aria-expanded')==='true';
 $('filterOptions').hidden=mobile&&!filtersOpen;
 $('filterOptions').inert=mobile&&!filtersOpen;
}
function focusCatalogSearchAfterScroll(){
 const target=$('produtos'),input=$('buscaCatalogo');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced){target.scrollIntoView({behavior:'auto',block:'start'});input.focus({preventScroll:true});return}
 let completed=false;
 const finish=()=>{if(completed)return;completed=true;document.removeEventListener('scrollend',finish);input.focus({preventScroll:true})};
 document.addEventListener('scrollend',finish,{once:true});
 target.scrollIntoView({behavior:'smooth',block:'start'});
 window.setTimeout(finish,900);
}
function initEvents(){
 const mq=window.matchMedia('(max-width: 700px)');
 syncResponsiveControls();
 if(mq.addEventListener)mq.addEventListener('change',syncResponsiveControls);else if(mq.addListener)mq.addListener(syncResponsiveControls);
 window.addEventListener('resize',syncResponsiveControls,{passive:true});
 function setMenu(open){
  const mobile=window.matchMedia('(max-width: 700px)').matches;
  const expanded=mobile&&open;
  $('mainNav').classList.toggle('open',expanded);
  $('mainNav').hidden=mobile&&!expanded;
  $('mainNav').inert=mobile&&!expanded;
  $('menuToggle').setAttribute('aria-expanded',String(expanded));
  $('menuToggle').setAttribute('aria-label',expanded?'Fechar menu':'Abrir menu');
  $('menuToggle').textContent=expanded?'✕':'☰';
 }
 $('menuToggle').addEventListener('click',()=>setMenu(!$('mainNav').classList.contains('open')));
 $('mainNav').querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
 $('filterToggle').addEventListener('click',()=>{
  const open=$('filterToggle').getAttribute('aria-expanded')!=='true';
  $('filterToggle').setAttribute('aria-expanded',String(open));
  $('filterOptions').hidden=!open;
  $('filterOptions').inert=!open;
 });
 $('buscaTopo').addEventListener('input',e=>syncQuery(e.target.value));
 $('buscaCatalogo').addEventListener('input',e=>syncQuery(e.target.value));
 $('filtroCategoria').addEventListener('change',e=>{state.categoria=e.target.value;render()});
 $('filtroMarca').addEventListener('change',e=>{state.marca=e.target.value;render()});
 $('ordenacao').addEventListener('change',e=>{state.sort=e.target.value;render()});
 $('abrirSacola').addEventListener('click',openBag);
 $('mobileBag').addEventListener('click',openBag);
 $('fecharSacola').addEventListener('click',closeBag);
 $('drawerBackdrop').addEventListener('click',closeBag);
 $('sendOrder').addEventListener('click',sendOrder);
 $('clearBag').addEventListener('click',()=>{state.cart={};saveCart()});
 $('mobileSearch').addEventListener('click',focusCatalogSearchAfterScroll);
 $('fecharProduto').addEventListener('click',closeModal);
 $('productModal').addEventListener('click',e=>{if(e.target===$('productModal'))closeModal()});
 document.addEventListener('keydown',e=>{
  const overlay=activeOverlay();if(!overlay)return;
  if(e.key==='Escape'){e.preventDefault();if(overlay===$('productModal'))closeModal();else closeBag()}
  else if(e.key==='Tab')trapFocus(e,overlay);
 });
 document.addEventListener('click',e=>{
  const addBtn=e.target.closest('[data-add]'),detailBtn=e.target.closest('[data-detail]'),consultBtn=e.target.closest('[data-consult]'),qty=e.target.closest('[data-qty]'),remove=e.target.closest('[data-remove]'),brand=e.target.closest('[data-brand]'),clear=e.target.closest('[data-clear]');
  if(addBtn){add(addBtn.dataset.add);if($('productModal').classList.contains('open'))closeModal()}
  else if(detailBtn){const p=state.products.find(x=>x.id===detailBtn.dataset.detail);if(p)detail(p)}
  else if(consultBtn){const p=state.products.find(x=>x.id===consultBtn.dataset.consult);if(p)consult(p)}
  else if(qty){setQty(qty.dataset.qty,state.cart[qty.dataset.qty]+Number(qty.dataset.delta))}
  else if(remove){setQty(remove.dataset.remove,0);toast('Produto removido da sacola.')}
  else if(brand){state.marca=brand.dataset.brand;$('filtroMarca').value=state.marca;document.getElementById('produtos').scrollIntoView();render()}
  else if(clear){state[clear.dataset.clear]='';if(clear.dataset.clear==='query')syncQuery('');else render()}
 });
}
async function start(){
 try{
  syncResponsiveControls();
  $('bagDrawer').inert=true;$('productModal').inert=true;$('drawerBackdrop').inert=true;
  const res=await fetch('produtos.json?v=1.0.10',{cache:'no-store'});
  if(!res.ok)throw new Error('HTTP '+res.status);
  state.products=await res.json();renderFilters();render();renderCart();initEvents();
 }catch(e){
  console.error('Falha ao carregar catálogo Biobel:',e);
  $('productsGrid').innerHTML='<p class="loading">Não foi possível carregar o catálogo. Tente novamente mais tarde ou fale pelo WhatsApp.</p>';
  $('ofertasGrid').innerHTML='<p class="loading">Catálogo temporariamente indisponível.</p>';
  initEvents();
 }
}
start();
})();
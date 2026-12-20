/* Upload de fotos da equipe — token temporário, prévia e validação. */
(function(){
 'use strict';
 const repo='jhoncorretor2025-blip/biobel-site',branch='main',base='https://api.github.com/repos/'+repo+'/contents/';
 const $=id=>document.getElementById(id);
 const norm=s=>String(s||'').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
 const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'vendedora';
 let previewUrl='';
 function status(s,ok){const el=$('biobelFotoStatus');if(el){el.textContent=s;el.style.color=ok?'#27d7a0':'#fbbf24'}}
 function preview(file){
  const box=$('biobelFotoPreview');if(!box)return;
  if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=''}
  if(!file){box.innerHTML='<span style="color:#93a3ba;font-size:11px;">A prévia da foto aparecerá aqui.</span>';return}
  previewUrl=URL.createObjectURL(file);
  box.innerHTML='<img src="'+previewUrl+'" alt="Prévia da foto selecionada" style="width:88px;height:88px;object-fit:cover;border-radius:50%;border:2px solid #27d7a0;"><span style="font-size:11px;color:#cbd5e1;">'+file.name+' · '+(file.size/1024).toFixed(0)+' KB</span>';
 }
 async function get(path,t){
  const r=await fetch(base+path+'?ref='+branch,{headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json'},cache:'no-store'});
  if(r.status===404)return null;if(!r.ok)throw Error('GitHub respondeu '+r.status+' ao consultar '+path);
  return r.json();
 }
 async function putFile(path,content,t,sha,message){
  const r=await fetch(base+path,{method:'PUT',headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify({message,content,branch,...(sha?{sha}:{})})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.message||('GitHub respondeu '+r.status));return j;
 }
 function decodeContent(content){const raw=atob(String(content||'').replace(/\s/g,''));const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));return new TextDecoder().decode(bytes)}
 function encodeContent(value){const bytes=new TextEncoder().encode(value);let binary='';bytes.forEach(b=>binary+=String.fromCharCode(b));return btoa(binary)}
 async function send(){
  const name=$('biobelFotoNome')?.value.trim(),file=$('biobelFotoArquivo')?.files?.[0],token=$('biobelFotoToken')?.value.trim(),btn=$('biobelFotoEnviar');
  if(!name||!file||!token){status('Preencha o nome exatamente como aparece na planilha, escolha a foto e informe o token.');return}
  if(!['yasmin','alessandra','day','carol'].includes(norm(name))){status('Nome não reconhecido. Use exatamente Yasmin, Alessandra, Day ou Carol, conforme a planilha.');return}
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>2*1024*1024){status('Arquivo inválido. Use JPG, PNG ou WebP com no máximo 2 MB.');return}
  btn.disabled=true;status('Enviando foto para o repositório…');
  try{
   const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg',path='equipe/fotos/'+slug(name)+'.'+ext;
   const b64=await new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(String(fr.result).split(',')[1]);fr.onerror=()=>reject(Error('Não foi possível ler a imagem.'));fr.readAsDataURL(file)});
   const oldPhoto=await get(path,token);
   await putFile(path,b64,token,oldPhoto?.sha,'Atualiza foto da equipe: '+name);
   status('Foto enviada. Atualizando o índice de nomes…');
   const idx='equipe/fotos.json',oldIndex=await get(idx,token);let map={};
   if(oldIndex?.content){try{map=JSON.parse(decodeContent(oldIndex.content))||{}}catch(_){throw Error('O arquivo equipe/fotos.json está inválido. Peça uma correção antes de enviar.')}}
   map[norm(name)]='./'+path+'?v='+Date.now();
   await putFile(idx,encodeContent(JSON.stringify(map,null,2)+'\n'),token,oldIndex?.sha,'Atualiza índice de fotos da equipe');
   status('✅ Foto de '+name+' publicada! Aguarde a atualização do GitHub Pages e reabra Minhas Vendas e Análises.',true);
   $('biobelFotoArquivo').value='';$('biobelFotoToken').value='';preview(null);
   if(window.BiobelEquipeFotos?.carregar)window.BiobelEquipeFotos.carregar(true);
  }catch(e){console.warn('[Biobel] Erro ao publicar foto:',e);status('❌ Não foi possível publicar: '+e.message+'. Confira se o token tem acesso somente ao biobel-site e Contents: Read and write.')}
  finally{btn.disabled=false}
 }
 window.enviarFotoVendedoraBiobel=send;
 document.addEventListener('DOMContentLoaded',()=>{
  $('biobelFotoArquivo')?.addEventListener('change',e=>preview(e.target.files?.[0]||null));
  $('biobelFotoNome')?.addEventListener('change',e=>{const n=e.target.value.trim();if(n&&!['yasmin','alessandra','day','carol'].includes(norm(n)))status('Confira a grafia: o nome precisa ser exatamente o mesmo da planilha.',false)});
 });
})();
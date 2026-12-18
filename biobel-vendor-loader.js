/* Biobel vendor loader v12.17 — XLSX e Chart.js são carregados somente quando a página/ação precisa deles. */
(function(){
 "use strict";
 const urls={
  XLSX:"https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
  Chart:"https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js"
 };
 const pending={};
 function ensure(name){
  if(window[name])return Promise.resolve(window[name]);
  if(pending[name])return pending[name];
  pending[name]=new Promise((resolve,reject)=>{
   const script=document.createElement("script");
   script.src=urls[name];
   script.async=true;
   script.crossOrigin="anonymous";
   script.onload=()=>window[name]?resolve(window[name]):reject(new Error("A biblioteca "+name+" carregou sem expor a API esperada."));
   script.onerror=()=>reject(new Error("Não foi possível carregar "+name+". Verifique a conexão e tente novamente."));
   document.head.appendChild(script);
  }).catch(error=>{pending[name]=null;throw error;});
  return pending[name];
 }
 window.biobelEnsureXLSX=()=>ensure("XLSX");
 window.biobelEnsureChart=()=>ensure("Chart");
 function prepararGraficos(){
  return document.querySelector("canvas")?ensure("Chart"):Promise.resolve(null);
 }
 window.biobelChartsReady=new Promise(resolve=>{
  if(document.readyState==="loading"){
   document.addEventListener("DOMContentLoaded",()=>resolve(prepararGraficos()),{once:true});
  }else resolve(prepararGraficos());
 }).then(value=>value).catch(error=>{
  console.warn("[Biobel] Gráficos indisponíveis nesta sessão:",error);
  return null;
 });
})();

/* Biobel vendor loader v12.18 — XLSX e Chart.js sob demanda + resumo textual acessível dos gráficos. */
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
   script.onload=()=>{
    if(!window[name]){reject(new Error("A biblioteca "+name+" carregou sem expor a API esperada."));return;}
    if(name==="Chart")instalarResumoAcessivelChart(window.Chart);
    resolve(window[name]);
   };
   script.onerror=()=>reject(new Error("Não foi possível carregar "+name+". Verifique a conexão e tente novamente."));
   document.head.appendChild(script);
  }).catch(error=>{pending[name]=null;throw error;});
  return pending[name];
 }
 window.biobelEnsureXLSX=()=>ensure("XLSX");
 window.biobelEnsureChart=()=>ensure("Chart");
 function instalarResumoAcessivelChart(ChartLib){
  if(ChartLib.__biobelA11yInstalled)return;
  const plugin={
   id:"biobelAccessibleDataSummary",
   afterRender(chart){
    const canvas=chart&&chart.canvas;if(!canvas||!canvas.parentNode)return;
    const data=chart.data||{},labels=Array.isArray(data.labels)?data.labels:[];
    const datasets=Array.isArray(data.datasets)?data.datasets:[];
    const id=(canvas.id||"grafico")+"-resumo-dados";
    let box=document.getElementById(id);
    if(!box){
     box=document.createElement("details");box.id=id;box.className="biobel-chart-data-summary";
     const title=document.createElement("summary");title.textContent="Resumo textual e tabela de dados do gráfico";
     const wrap=document.createElement("div");wrap.className="chart-summary-scroll";
     const table=document.createElement("table");table.setAttribute("aria-label","Dados apresentados no gráfico");
     wrap.appendChild(table);box.appendChild(title);box.appendChild(wrap);
     const anchor=canvas.parentNode||canvas;anchor.insertAdjacentElement("afterend",box);
    }
    const table=box.querySelector("table");if(!table)return;
    table.replaceChildren();
    const head=document.createElement("thead"),hr=document.createElement("tr");
    ["Categoria",...datasets.map((ds,i)=>String(ds.label||("Série "+(i+1)))+(ds.borderColor||ds.backgroundColor?" (cor/estilo visual no gráfico)":""))].forEach(label=>{
     const th=document.createElement("th");th.scope="col";th.textContent=label;hr.appendChild(th);
    });
    head.appendChild(hr);table.appendChild(head);
    const body=document.createElement("tbody");
    const count=Math.max(labels.length,...datasets.map(ds=>Array.isArray(ds.data)?ds.data.length:0),0);
    for(let i=0;i<count;i++){
     const tr=document.createElement("tr"),first=document.createElement("th");first.scope="row";first.textContent=String(labels[i]??("Item "+(i+1)));tr.appendChild(first);
     datasets.forEach(ds=>{
      const td=document.createElement("td"),value=Array.isArray(ds.data)?ds.data[i]:"";
      td.textContent=value==null?"—":typeof value==="object"?(value.y??value.value??JSON.stringify(value)):String(value);
      tr.appendChild(td);
     });
     body.appendChild(tr);
    }
    table.appendChild(body);
    canvas.setAttribute("aria-describedby",id);
   }
  };
  ChartLib.register(plugin);
  ChartLib.__biobelA11yInstalled=true;
 }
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

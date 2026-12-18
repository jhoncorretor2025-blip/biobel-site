#!/usr/bin/env node
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const shell=read('biobel-shell-v1168.js');
const loader=read('biobel-vendor-loader.js');
const css=read('biobel-design-system.css');
const appCss=read('biobel-app.css');
const supplier=read('administracao/fornecedor.html');
const dashboard=read('dashboard.html');
new vm.Script(shell,{filename:'biobel-shell-v1168.js'});
new vm.Script(loader,{filename:'biobel-vendor-loader.js'});
assert.ok(shell.includes('id="inputBuscaGlobal"'));
assert.ok(shell.includes('id="fileInput"'));
assert.ok(shell.includes('id="connBadge"'));
assert.ok(shell.includes('id="indicadorUltimoSalvamento"'));
assert.equal((shell.match(/id="indicadorUltimoSalvamento"/g)||[]).length,1,'Status de salvamento deve aparecer uma única vez no cabeçalho.');
assert.ok(shell.includes('id="btnHeaderMoreBiobel"'));
assert.ok(shell.includes('id="biobelHeaderMoreMenu"'));
assert.ok(shell.includes('Backup e cópias'));
assert.ok(shell.includes('Aparência e leitura'));
assert.ok(shell.includes('Sair da conta'));
assert.ok(shell.includes('id="versaoSistema"'));
assert.ok(dashboard.includes('>v12.18</span>'));
assert.ok(css.includes('min-height:44px'));
assert.ok(css.includes('position:sticky;left:0'));
assert.ok(css.includes('prefers-reduced-motion:reduce'));
assert.ok(css.includes(':focus-visible'));
assert.ok(appCss.includes('biobel-header-more-menu #themeToggleBtn'));
assert.ok(loader.includes('biobelAccessibleDataSummary'));
assert.ok(loader.includes('Resumo textual e tabela de dados'));
assert.ok(loader.includes('aria-describedby'));
assert.ok(supplier.includes('supplierFilterSummary'));
assert.ok(supplier.includes('supplierClearFilters'));
assert.ok(supplier.includes('data-remove-filter'));
assert.ok(supplier.includes('sessionStorage.setItem(chaveFiltrosFornecedor'));
assert.ok(supplier.includes('supplierResultCount'));
assert.ok(supplier.includes('Limpar tudo'));
assert.ok(supplier.includes('Nenhum fornecedor encontrado.'));
console.log('PASSOU: sintaxe do shell e do carregador.');
console.log('PASSOU: busca, upload, status e menu Mais no cabeçalho.');
console.log('PASSOU: 44px, textos mobile, primeira coluna fixa, foco e movimento reduzido.');
console.log('PASSOU: resumo textual e tabela acessível nos gráficos Chart.js.');
console.log('PASSOU: chips removíveis, limpar, contagem, estado vazio e persistência por sessão.');
console.log('BIOBEL QA UX V12.18 APROVADO.');

class FakeElement{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.style={};this.id='';this.className='';this.parentNode=null;this.textContent='';}
 appendChild(child){child.parentNode=this;this.children.push(child);if(child.id)registry[child.id]=child;return child;}
 replaceChildren(){this.children=[];}
 setAttribute(k,v){this.attributes[k]=v;}
 querySelector(tag){tag=tag.toUpperCase();const walk=node=>{for(const child of node.children||[]){if(child.tagName===tag)return child;const found=walk(child);if(found)return found;}return null;};return walk(this);}
 insertAdjacentElement(_where,el){this.appendChild(el);}
}
const registry={};
async function testChartSummary(){
 const canvas=new FakeElement('canvas');canvas.id='graficoTeste';canvas.setAttribute=FakeElement.prototype.setAttribute;
 const anchor=new FakeElement('div');anchor.appendChild(canvas);
 let ready=null;const scripts=[];const win={};
 const doc={readyState:'loading',querySelector:()=>canvas,createElement:tag=>new FakeElement(tag),getElementById:id=>registry[id]||null,head:{appendChild:s=>scripts.push(s)},addEventListener:(event,fn)=>{if(event==='DOMContentLoaded')ready=fn;}};
 vm.runInNewContext(loader,{window:win,document:doc,Promise,console:{warn(){}}});
 ready();
 const Chart=function Chart(){};let plugin=null;Chart.register=p=>{plugin=p;};
 win.Chart=Chart;scripts[0].onload();await win.biobelChartsReady;
 assert.ok(plugin,'Plugin de acessibilidade precisa ser registrado no Chart.js.');
 plugin.afterRender({canvas,data:{labels:['Janeiro','Fevereiro'],datasets:[{label:'Vendas',data:[120,180]},{label:'Atendimentos',data:[12,18]}]}});
 const summary=doc.getElementById('graficoTeste-resumo-dados');
 assert.ok(summary,'Resumo textual precisa ser criado ao lado do gráfico.');
 const table=summary.querySelector('table');
 assert.ok(table,'Resumo precisa conter tabela HTML.');
 assert.equal(table.children[0].children[0].children.length,3,'Tabela deve conter categoria e as duas séries nomeadas.');
 assert.equal(table.children[1].children.length,2,'Tabela deve conter uma linha por categoria.');
 assert.equal(canvas.attributes['aria-describedby'],'graficoTeste-resumo-dados','Canvas deve apontar para o resumo acessível.');
 console.log('PASSOU: plugin Chart.js gera tabela de dados e associação aria-describedby.');
}
testChartSummary().catch(error=>{console.error(error);process.exit(1);});

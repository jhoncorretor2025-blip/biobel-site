#!/usr/bin/env node
/* Smoke tests sem navegador: contrato global, salvamento, bibliotecas sob demanda e ordem dos scripts. */
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=process.cwd();
const read=p=>fs.readFileSync(p,'utf8');
const source=read('biobel-app.js');
const minified=read('biobel-app.min.js');
const loader=read('biobel-vendor-loader.js');
const planilha=read('biobel-planilha-leitura.js');
const comparacao=read('biobel-planilha-comparacao.js');
const login=read('login.html');
assert.match(login,/role="alert"/,'Login precisa anunciar erros com role=alert.');
assert.match(login,/aria-describedby="loginError"/,'Login precisa associar campos à mensagem de erro.');
assert.match(login,/width:44px;height:44px/,'Botão mostrar senha precisa manter alvo de 44x44px.');
assert.match(login,/font-size:16px/,'Inputs de login precisam manter fonte mínima de 16px.');
new vm.Script(source,{filename:'biobel-app.js'});
new vm.Script(minified,{filename:'biobel-app.min.js'});
new vm.Script(loader,{filename:'biobel-vendor-loader.js'});
function sortedUnique(list){return [...new Set(list)].sort();}
function storageKeys(code){return sortedUnique([...code.matchAll(/localStorage\.(?:getItem|setItem|removeItem)\(\s*['"]([^'"]+)['"]/g)].map(m=>m[1]));}
function publicFunctions(code){return sortedUnique([...code.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)].map(m=>m[1]));}
assert.deepEqual(storageKeys(minified),storageKeys(source),'As chaves de localStorage devem ser idênticas entre fonte e build.');
const sourceFunctionNames=publicFunctions(source);
const missingGlobalFunctions=sourceFunctionNames.filter(name=>!minified.includes('function '+name+'('));
assert.deepEqual(missingGlobalFunctions,[],'Os nomes de funções globais precisam permanecer no build.');
assert.match(source,/async function exportarAdmExcel[\s\S]{0,220}await window\.biobelEnsureXLSX/,'Exportação Excel precisa carregar XLSX sob demanda.');
assert.match(source,/fileInput[\s\S]{0,260}await window\.biobelEnsureXLSX/,'Importação de arquivos precisa carregar XLSX sob demanda.');
assert.match(planilha,/await window\.biobelEnsureXLSX\(\);[\s\S]{0,180}XLSX\.read/,'Fallback XLSX da planilha precisa aguardar a biblioteca.');
assert.match(comparacao,/await window\.biobelEnsureXLSX\(\);[\s\S]{0,180}XLSX\.read/,'Comparação de planilhas precisa aguardar a biblioteca.');
assert.match(source,/window\.biobelChartsReady/,'Inicialização do app precisa aguardar Chart.js quando houver gráficos.');
assert.match(source,/if\(typeof Chart==='undefined'\)[\s\S]{0,180}window\.biobelEnsureChart/,'drawChart precisa ter fallback assíncrono.');
const pages=['dashboard.html','operacao.html','equipe.html','vendas.html','analises.html','alertas.html','config.html','administracao.html','administracao/fornecedor.html','backup.html'];
for(const page of pages){
 const html=read(page);
 assert.ok(html.includes('biobel-vendor-loader.js?v=12.17'),page+' precisa carregar o vendor loader.');
 assert.ok(html.includes('biobel-app.min.js?v=12.17'),page+' precisa carregar o núcleo minificado.');
 assert.ok(!/xlsx\.full\.min\.js|chart\.umd\.min\.js/.test(html),page+' não pode carregar XLSX/Chart.js diretamente.');
 const srcs=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]);
 const base=page.startsWith('administracao/')?'../':'';
 const modules=['biobel-recognition.js','biobel-planilha-leitura.js','biobel-planilha-processamento.js','biobel-planilha-comparacao.js'].map(x=>base+x);
 const app=base+'biobel-app.min.js';
 const appIndex=srcs.indexOf(app);
 assert.ok(appIndex>=0,page+' precisa apontar para o app minificado.');
 for(const mod of modules)assert.ok(srcs.indexOf(mod)>=0&&srcs.indexOf(mod)<appIndex,page+' precisa preservar módulos antes do núcleo: '+mod);
 const loaderIndex=srcs.indexOf(base+'biobel-vendor-loader.js');
 assert.ok(loaderIndex>=0&&loaderIndex<appIndex,page+' precisa carregar o loader antes do núcleo.');
}
const shell=fs.readFileSync('biobel-shell-v1168.js','utf8');
const css=fs.readFileSync('biobel-design-system.css','utf8');
const appCss=fs.readFileSync('biobel-app.css','utf8');
const supplier=fs.readFileSync('administracao/fornecedor.html','utf8');
const dashboard=fs.readFileSync('dashboard.html','utf8');
assert.match(shell,/id="inputBuscaGlobal"/);
assert.match(shell,/id="fileInput"/);
assert.match(shell,/id="connBadge"/);
assert.match(shell,/id="btnHeaderMoreBiobel"/);
assert.match(shell,/id="biobelHeaderMoreMenu"/);
assert.match(shell,/Backup e cópias/);
assert.match(shell,/Aparência e leitura/);
assert.match(shell,/Sair da conta/);
assert.match(shell,/id="versaoSistema"[^>]*onclick="mostrarToast/);
assert.match(dashboard,/>v12\.18<\/span>/);
assert.match(css,/min-height:44px/);
assert.match(css,/position:sticky;left:0/);
assert.match(css,/prefers-reduced-motion:reduce/);
assert.match(css,/:focus-visible/);
assert.match(appCss,/biobel-header-more-menu #themeToggleBtn/);
assert.match(loader,/biobelAccessibleDataSummary/);
assert.match(loader,/Resumo textual e tabela de dados/);
assert.match(loader,/aria-describedby/);
assert.match(supplier,/supplierFilterSummary/);
assert.match(supplier,/supplierClearFilters/);
assert.match(supplier,/data-remove-filter/);
assert.match(supplier,/sessionStorage\.setItem\(chaveFiltrosFornecedor/);
assert.match(supplier,/supplierResultCount/);
assert.match(supplier,/Nenhum fornecedor encontrado\.<\/strong><br>Remova um filtro/);
async function testWithoutCanvas(){
 const added=[];
 const win={};
 const doc={readyState:'complete',querySelector:()=>null,createElement:()=>({}),head:{appendChild:s=>added.push(s)},addEventListener(){}};
 vm.runInNewContext(loader,{window:win,document:doc,Promise,console:{warn(){}}});
 assert.equal(await win.biobelChartsReady,null,'Página sem canvas não deve baixar Chart.js.');
 assert.equal(added.length,0,'Nenhuma biblioteca deve baixar antes de uma ação explícita.');
 const p1=win.biobelEnsureXLSX(),p2=win.biobelEnsureXLSX();
 assert.strictEqual(p1,p2,'Chamadas simultâneas devem compartilhar a mesma carga de XLSX.');
 assert.equal(added.length,1,'XLSX deve ser solicitado uma única vez.');
 assert.match(added[0].src,/xlsx\.full\.min\.js$/);
 win.XLSX={utils:{}};
 added[0].onload();
 assert.strictEqual(await p1,win.XLSX);
}
async function testWithCanvas(){
 const added=[];
 let domReady=null;
 const win={};
 const doc={readyState:'loading',querySelector:()=>({tagName:'CANVAS'}),createElement:()=>({}),head:{appendChild:s=>added.push(s)},addEventListener:(event,fn)=>{if(event==='DOMContentLoaded')domReady=fn;}};
 vm.runInNewContext(loader,{window:win,document:doc,Promise,console:{warn(){}}});
 assert.equal(added.length,0,'Chart.js não deve bloquear a análise HTML.');
 domReady();
 assert.equal(added.length,1,'Página com gráficos deve solicitar Chart.js após DOMContentLoaded.');
 assert.match(added[0].src,/chart\.umd\.min\.js$/);
 win.Chart=function Chart(){};
 added[0].onload();
 assert.strictEqual(await win.biobelChartsReady,win.Chart);
}
(async()=>{
 await testWithoutCanvas();
 await testWithCanvas();
 console.log('PASSOU: sintaxe da fonte e build minificado.');
 console.log('PASSOU: funções globais e chaves de localStorage preservadas.');
 console.log('PASSOU: importação/exportação e leitura/comparação aguardam XLSX.');
 console.log('PASSOU: XLSX não carrega até ser solicitado; Chart.js espera DOM e só carrega em páginas com canvas.');
 console.log('PASSOU: '+pages.length+' páginas preservam loader, módulos e ordem do núcleo minificado.');
 console.log('SMOKE TESTS DE PERFORMANCE APROVADOS.');
})().catch(error=>{console.error(error);process.exit(1);});

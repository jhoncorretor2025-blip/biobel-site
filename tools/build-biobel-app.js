#!/usr/bin/env node
/* Build seguro: minifica apenas formatação/comentários, sem compressão nem renomeação.
   O biobel-app.js continua sendo a fonte legível; nomes globais e handlers inline são preservados. */
const fs=require('node:fs');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const sourcePath='biobel-app.js';
const outputPath='biobel-app.min.js';
if(!fs.existsSync(sourcePath)) throw new Error('Fonte ausente: '+sourcePath);
execFileSync('npx',['--yes','terser@5.39.0',sourcePath,'--format','comments=false,beautify=false','--output',outputPath],{stdio:'inherit'});
const source=fs.readFileSync(sourcePath,'utf8');
const minified=fs.readFileSync(outputPath,'utf8');
new vm.Script(minified,{filename:outputPath});
const functions=[...source.matchAll(/^(?:async\\s+)?function\\s+([A-Za-z_$][\\w$]*)\\s*\\(/gm)].map(m=>m[1]);
const missingFunctions=functions.filter(name=>!new RegExp('\\\\bfunction\\\\s+'+name.replace(/[$]/g,'\\\\$&')+'\\\\s*\\(').test(minified));
if(missingFunctions.length) throw new Error('Funções globais não preservadas no build: '+missingFunctions.join(', '));
const keys=[...source.matchAll(/localStorage\\.(?:getItem|setItem|removeItem)\\(\\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);
const missingKeys=[...new Set(keys)].filter(key=>!minified.includes(key));
if(missingKeys.length) throw new Error('Chaves localStorage ausentes no build: '+missingKeys.join(', '));
if(minified.length>=source.length) throw new Error('A minificação não reduziu o tamanho do arquivo.');
console.log('Build Biobel seguro aprovado.');
console.log('Fonte: '+source.length+' bytes | minificado: '+minified.length+' bytes | redução: '+(100-minified.length/source.length*100).toFixed(1)+'%');
console.log('Funções globais preservadas: '+functions.length+' | chaves localStorage verificadas: '+new Set(keys).size);

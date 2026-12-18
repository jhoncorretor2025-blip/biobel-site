const test=require('node:test');const assert=require('node:assert/strict');const {discount,filterProducts,sortProducts,cartTotal}=require('../biobel-catalogo.js');
const items=[{id:'a',nome:'Combo Siàge',marca:'Eudora',categoria:'Cabelos',preco:129.99,precoAntigo:177},{id:'b',nome:'Ana Glow Spray',marca:'Ana Glow',categoria:'Cabelos',preco:89.99,precoAntigo:159.99},{id:'c',nome:'TRUSS Uso Obrigatório',marca:'TRUSS',categoria:'Cabelos',preco:null,precoAntigo:null}];
test('desconto só é calculado quando há preço antigo e atual',()=>{assert.equal(discount(items[0]),27);assert.equal(discount(items[2]),0)});
test('busca e filtros por categoria e marca',()=>{assert.equal(filterProducts(items,{q:'spray'}).length,1);assert.equal(filterProducts(items,{categoria:'Cabelos',marca:'TRUSS'}).length,1)});
test('ordenação por preço, desconto e nome',()=>{assert.deepEqual(sortProducts(items,'menor').map(x=>x.id),['b','a','c']);assert.equal(sortProducts(items,'desconto')[0].id,'b');assert.equal(sortProducts(items,'az')[0].id,'b')});
test('sacola calcula subtotal estimado sem inventar preço para item sob consulta',()=>{assert.equal(cartTotal(items,{a:1,b:2,c:1}),309.97)});
test('pedido com três produtos pode incluir item com preço sob consulta',()=>{const cart={a:1,b:1,c:1};assert.equal(Object.keys(cart).length,3);assert.equal(cartTotal(items,cart),219.98)});

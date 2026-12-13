const {test}=require('node:test');
const assert=require('node:assert/strict');
const catalogo=require('../public/js/catalogo-demo');
const peliculas=require('../src/datos/peliculas');
test('Catálogo real: semilla compartida, URLs HTTPS y referencias únicas',()=>{
 assert.equal(catalogo.length,8);assert.equal(new Set(catalogo.map(p=>p.id)).size,8);
 assert.deepEqual(catalogo,peliculas);assert.notEqual(catalogo[0],peliculas[0]);
 for(const p of catalogo){for(const k of ['cartel','trailer','fuente'])assert.equal(new URL(p[k]).protocol,'https:');assert.match(p.trailer,/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/);assert.ok(p.duracion>0);assert.ok(p.precioBoleto>0);}
});

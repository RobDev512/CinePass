const {test}=require('node:test');
const assert=require('node:assert/strict');
const {salas,funciones,conflicto,validarSala,validarFuncion,publicar,protegidas}=require('../src/datos/programacion');
const peliculas=require('../src/datos/peliculas');
test('Semilla compatible, relaciones y ausencia de cruces iniciales',()=>{
 assert.equal(salas.length,7);assert.equal(funciones.length,48);
 for(const f of funciones){const p=peliculas.find(p=>p.id===f.peliculaId);assert.ok(p);assert.ok(salas.some(s=>s.id===f.salaId));assert.equal(conflicto(f,p.duracion),false);assert.ok(publicar(f).sala);}
 assert.equal(protegidas.size,0);assert.equal(peliculas.length,8);assert.ok(peliculas.every(p=>funciones.filter(f=>f.peliculaId===p.id).length===6));
});
test('Validaciones de capacidad, fecha, duplicado, referencias y cruces',()=>{
 const f=funciones.find(f=>f.peliculaId==='intensamente-2');
 assert.equal(validarSala({nombre:'sala 2',capacidad:80}).codigo,409);
 assert.equal(validarSala({nombre:'Nueva',capacidad:81}).codigo,400);
 assert.equal(validarSala({nombre:'Nueva',capacidad:80}),undefined);
 assert.equal(validarFuncion({...f,fechaISO:'2026-02-30'}).codigo,400);
 assert.equal(validarFuncion({...f,salaId:'inexistente'}).codigo,400);
 assert.equal(validarFuncion({...f}).codigo,409);
 assert.equal(validarFuncion({...f},f.id),undefined);
 const noche=funciones.find(x=>x.peliculaId==='cuatro-fantasticos'&&x.hora==='23:10');
 const siguiente=new Date(noche.fechaISO+'T12:00:00Z');siguiente.setUTCDate(siguiente.getUTCDate()+1);
 assert.equal(conflicto({...noche,id:'otra',fechaISO:siguiente.toISOString().slice(0,10),hora:'00:10'},100),true);
});

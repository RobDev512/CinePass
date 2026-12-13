const {test}=require('node:test');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const app=require('../src/server');
test('CRUD HTTP de salas y funciones con integridad de relaciones',async()=>{
 process.env.CINEPASS_ADMIN_EMAIL='admin@cinepass.test'; process.env.CINEPASS_ADMIN_PASSWORD='Prueba-local-123';
 const server=app.listen(0,'127.0.0.1');
 try{
 await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}/api`;
 const login=await fetch(base+'/usuarios/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({correo:'admin@cinepass.test',contrasena:process.env.CINEPASS_ADMIN_PASSWORD})});assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];
 async function p(method,path,body){const r=await fetch(base+path,{method,headers:{Cookie:cookie,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});return {codigo:r.status,datos:await r.json()};}
 assert.equal((await p('GET','/salas')).datos.length,7);
 const fs=await p('GET','/funciones');assert.equal(fs.datos.length,48);
 assert.equal((await p('POST','/salas',{nombre:'Sala 2',capacidad:80})).codigo,409);
 assert.equal((await p('POST','/salas',{nombre:'Sala prueba',capacidad:90})).codigo,400);
 const s=await p('POST','/salas',{nombre:'Sala prueba',capacidad:80});assert.equal(s.codigo,201);const sr='/salas/'+s.datos.id;
 assert.equal((await p('GET',sr)).datos.nombre,'Sala prueba');
 assert.equal((await p('PUT',sr,{nombre:'Sala prueba editada',capacidad:80})).codigo,200);
 const peli={nombre:'Prueba programación',genero:'Aventura',duracion:100,clasificacion:'B',precioBoleto:80};
 const creada=await p('POST','/peliculas',peli);assert.equal(creada.codigo,201);
 const pr='/peliculas/'+creada.datos.id;
 const fecha=fs.datos.find(f=>f.peliculaId==='intensamente-2').fechaISO;
 const d={peliculaId:creada.datos.id,salaId:s.datos.id,fechaISO:fecha,hora:'17:00'};
 assert.equal((await p('POST','/funciones',{...d,salaId:'no-existe'})).codigo,400);
 const f=await p('POST','/funciones',d);assert.equal(f.codigo,201);const fr='/funciones/'+f.datos.id;
 assert.equal((await p('GET',fr)).datos.sala,'Sala prueba editada');
 assert.equal((await p('POST','/funciones',{...d,hora:'17:30'})).codigo,409);
 assert.equal((await p('DELETE',sr)).codigo,409);assert.equal((await p('DELETE',pr)).codigo,409);
 assert.equal((await p('PUT',fr,{...d,hora:'18:00'})).codigo,200);
 assert.equal((await p('GET',fr)).datos.hora,'18:00');
 assert.equal((await p('DELETE','/funciones/no-existe')).codigo,404);
 assert.equal((await p('DELETE',fr)).codigo,200);assert.equal((await p('GET',fr)).codigo,404);
 assert.equal((await p('DELETE',sr)).codigo,200);assert.equal((await p('GET',sr)).codigo,404);
 assert.equal((await p('DELETE',pr)).codigo,200);
 }finally{await new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));}
});

const {test}=require('node:test');const assert=require('node:assert/strict');const {once}=require('node:events');
const app=require('../src/server');
test('API HTTP de reservaciones: acceso, conflicto concurrente y cancelación',async()=>{
 process.env.CINEPASS_ADMIN_EMAIL='admin@cinepass.test';const previo=process.env.CINEPASS_ADMIN_PASSWORD;process.env.CINEPASS_ADMIN_PASSWORD='prueba-local-no-productiva';
 const s=app.listen(0,'127.0.0.1');
 try{await once(s,'listening');const base=`http://127.0.0.1:${s.address().port}/api`;
 async function q(m,path,d,headers={}){const r=await fetch(base+path,{method:m,headers:{...headers,...(d===undefined?{}:{'Content-Type':'application/json'})},...(d===undefined?{}:{body:JSON.stringify(d)})});return {codigo:r.status,d:await r.json()};}
 async function entrar(ruta,d){const r=await fetch(base+'/usuarios/'+ruta,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});assert.equal(r.status,ruta==='registro'?201:200);return {Cookie:r.headers.get('set-cookie').split(';')[0]};}
 const a=await entrar('registro',{nombre:'Cliente Uno',correo:'uno@example.test',contrasena:'Prueba-local-123'}),b=await entrar('registro',{nombre:'Cliente Dos',correo:'dos@example.test',contrasena:'Prueba-local-123'}),adm=await entrar('login',{correo:'admin@cinepass.test',contrasena:process.env.CINEPASS_ADMIN_PASSWORD});
 const f=(await q('GET','/funciones')).d.find(f=>f.peliculaId==='intensamente-2');const p=(await q('GET','/peliculas/'+f.peliculaId)).d;
 const d={funcionId:f.id,peliculaId:p.id,fechaISO:f.fechaISO,asientos:['A1','A2'],precioBoleto:p.precioBoleto,cliente:'Cliente Prueba',correo:'prueba@example.com',telefono:'',terminos:true,metodo:'Tarjeta'};
 assert.equal((await q('POST','/reservaciones',d)).codigo,401);
 assert.equal((await q('GET','/reservaciones')).codigo,401);
 const rs=await Promise.all([q('POST','/reservaciones',d,a),q('POST','/reservaciones',d,b)]);assert.deepEqual(rs.map(x=>x.codigo).sort(),[201,409]);
 const i=rs.findIndex(x=>x.codigo===201),r=rs[i].d,dueno=i===0?a:b,otro=i===0?b:a;const ruta='/reservaciones/'+r.folio;
 assert.equal((await q('GET',ruta,undefined,dueno)).codigo,200);assert.equal(r.cliente,i===0?'Cliente Uno':'Cliente Dos');assert.equal((await q('GET',ruta,undefined,otro)).codigo,404);
 const nuevoAcceso=await entrar('login',{correo:i===0?'uno@example.test':'dos@example.test',contrasena:'Prueba-local-123'});assert.equal((await q('GET',ruta,undefined,nuevoAcceso)).codigo,200);
 assert.equal((await q('GET','/reservaciones/mias',undefined,dueno)).d.length,1);assert.equal((await q('GET','/reservaciones/mias',undefined,otro)).d.length,0);
 assert.deepEqual((await q('GET','/reservaciones/disponibilidad/'+f.id)).d.ocupados,['A1','A2']);
 assert.equal((await q('GET','/reservaciones',undefined,adm)).d[0].cliente,undefined);
 assert.equal((await q('DELETE','/funciones/'+f.id,undefined,adm)).codigo,409);
 assert.equal((await q('PUT',ruta+'/cancelacion',undefined,otro)).codigo,403);assert.equal((await q('PUT',ruta+'/cancelacion',undefined,adm)).d.estado,'cancelada');
 assert.equal((await q('GET','/reservaciones/disponibilidad/'+f.id)).d.disponibles.length,80);
 assert.equal((await q('POST','/reservaciones',d,otro)).codigo,201);
 }finally{await new Promise((r,j)=>s.close(e=>e?j(e):r()));if(previo===undefined)delete process.env.CINEPASS_ADMIN_PASSWORD;else process.env.CINEPASS_ADMIN_PASSWORD=previo;}
});

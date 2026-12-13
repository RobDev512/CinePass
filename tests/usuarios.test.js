const {test}=require('node:test');const assert=require('node:assert/strict');const {once}=require('node:events');const app=require('../src/server');
test('API de usuarios: cookies, aislamiento y permisos del servidor',async()=>{
 process.env.CINEPASS_ADMIN_EMAIL='admin@cinepass.test';process.env.CINEPASS_ADMIN_PASSWORD='Prueba-local-123';
 process.env.CINEPASS_SESSION_SECRET=require('node:crypto').randomBytes(32).toString('hex');
 const s=app.listen(0,'127.0.0.1');try{await once(s,'listening');const base=`http://127.0.0.1:${s.address().port}/api`;
 async function q(m,p,d,cookie=''){const r=await fetch(base+p,{method:m,headers:{Cookie:cookie,...(d===undefined?{}:{'Content-Type':'application/json'})},...(d===undefined?{}:{body:JSON.stringify(d)})});return {status:r.status,d:await r.json(),cookie:r.headers.get('set-cookie'),diagnostico:r.headers.get('x-cinepass-session'),modo:r.headers.get('x-cinepass-auth-mode')};}
 const datos={nombre:'Cliente Prueba',correo:'cliente@example.test',contrasena:'Prueba-local-123',rol:'admin'};
 assert.equal((await q('GET','/peliculas')).status,200);assert.equal((await q('POST','/peliculas',{})).status,401);
 const reg=await q('POST','/usuarios/registro',datos);assert.equal(reg.status,201);assert.equal(reg.d.rol,'cliente');assert.equal(reg.d.clave,undefined);assert.match(reg.cookie,/HttpOnly/i);assert.match(reg.cookie,/SameSite=Strict/i);assert.match(reg.cookie,/Max-Age=3600/i);assert.match(reg.cookie,/cinepass_sesion=[A-Za-z0-9_-]+\.[a-f0-9]{64};/);const c=reg.cookie.split(';')[0];
 const activa=await q('GET','/usuarios/sesion',undefined,c);assert.equal(activa.d.usuario.correo,datos.correo);assert.equal(activa.diagnostico,'activa');assert.equal(activa.modo,'firmada');
 assert.equal((await q('GET','/usuarios/sesion')).diagnostico,'sin-cookie');
 assert.equal((await q('GET','/usuarios/sesion',undefined,'cinepass_sesion=incorrecta')).diagnostico,'cookie-no-valida');
 const secreto=process.env.CINEPASS_SESSION_SECRET;process.env.CINEPASS_SESSION_SECRET='incorrecto';
 const sinConfig=await q('GET','/usuarios/sesion',undefined,c);assert.equal(sinConfig.status,503);assert.equal(sinConfig.diagnostico,'configuracion-invalida');process.env.CINEPASS_SESSION_SECRET=secreto;
 for(const ruta of ['/peliculas','/salas','/funciones']){assert.equal((await q('POST',ruta,{},c)).status,403);assert.equal((await q('PUT',ruta+'/x',{},c)).status,403);assert.equal((await q('DELETE',ruta+'/x',undefined,c)).status,403);}
 assert.equal((await q('GET','/reservaciones',undefined,c)).status,403);assert.equal((await q('POST','/usuarios/login',{...datos,contrasena:'incorrecta'})).status,401);
 const admin=await q('POST','/usuarios/login',{correo:'admin@cinepass.test',contrasena:process.env.CINEPASS_ADMIN_PASSWORD});assert.equal(admin.status,200);assert.equal(admin.d.rol,'admin');assert.equal((await q('GET','/reservaciones',undefined,admin.cookie.split(';')[0])).status,200);
 await q('POST','/usuarios/logout',{},c);assert.equal((await q('GET','/usuarios/sesion',undefined,c)).d.usuario,null);assert.equal((await q('GET','/reservaciones/mias',undefined,c)).status,401);
 const login=await q('POST','/usuarios/login',datos);assert.equal(login.status,200);assert.notEqual(login.cookie.split(';')[0],c);
 }finally{await new Promise((r,j)=>s.close(e=>e?j(e):r()));}
});

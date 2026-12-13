const {test}=require('node:test');const assert=require('node:assert/strict');
const {registrar,autenticar,sesionNueva,sesion,cerrar,seguro}=require('../src/datos/usuarios');
test('Usuarios: registro, credenciales, roles y cierre de sesión',()=>{
 process.env.CINEPASS_ADMIN_EMAIL='admin@cinepass.test';process.env.CINEPASS_ADMIN_PASSWORD='Prueba-local-123';
 const d={nombre:'Cliente Prueba',correo:'cliente@example.test',contrasena:'Prueba-local-123',rol:'admin'};
 assert.equal(registrar({...d,contrasena:'123'}).codigo,400);assert.equal(registrar({...d,correo:'admin@cinepass.test'}).codigo,409);
 const u=registrar(d);assert.equal(u.rol,'cliente');assert.equal(registrar({...d,correo:'CLIENTE@EXAMPLE.TEST'}).codigo,409);
 assert.equal(seguro(u).hash,undefined);assert.equal(seguro(u).clave,undefined);assert.equal(autenticar({...d,contrasena:'incorrecta'}),null);
 assert.equal(autenticar(d),u);const t=sesionNueva(u);assert.ok(t);assert.deepEqual(seguro(sesion(t)),seguro(u));assert.equal(sesion(t).clave,u.clave);cerrar(t);assert.equal(sesion(t),null);
 assert.equal(autenticar({correo:'admin@cinepass.test',contrasena:process.env.CINEPASS_ADMIN_PASSWORD}).rol,'admin');
});

// Una segunda carga del módulo representa una instancia sin cuentas ni sesiones previas.
test('Sesiones firmadas: otra instancia, integridad, expiración y configuración',()=>{
 const {randomBytes,createHmac}=require('node:crypto');
 const anterior=process.env.CINEPASS_SESSION_SECRET,vercel=process.env.VERCEL;
 const ruta=require.resolve('../src/datos/usuarios');
 const cargar=()=>{delete require.cache[ruta];return require(ruta);};
 try{
  process.env.CINEPASS_SESSION_SECRET=randomBytes(32).toString('hex');process.env.VERCEL='1';
  const a=cargar(),u=a.registrar({nombre:'Cliente Nuevo',correo:'nuevo@example.test',contrasena:'Prueba-local-123'});
  const t=a.sesionNueva(u),b=cargar();
  assert.deepEqual(b.sesion(t),{...a.seguro(u),clave:u.clave});
  process.env.CINEPASS_SESSION_SECRET=' '+process.env.CINEPASS_SESSION_SECRET+'\n';assert.deepEqual(b.sesion(t),{...a.seguro(u),clave:u.clave});process.env.CINEPASS_SESSION_SECRET=process.env.CINEPASS_SESSION_SECRET.trim();
  assert.equal(b.autenticar({correo:u.correo,contrasena:'Prueba-local-123'}),null);
  const admin=a.autenticar({correo:'admin@cinepass.test',contrasena:process.env.CINEPASS_ADMIN_PASSWORD});
  assert.equal(b.sesion(a.sesionNueva(admin)).rol,'admin');
  const reloj=Date.now;try{Date.now=()=>reloj()-2000;assert.equal(b.sesion(t).correo,u.correo);}finally{Date.now=reloj;}
  const [cuerpo,mac]=t.split('.');
  const datos=JSON.parse(Buffer.from(cuerpo,'base64url'));
  assert.equal(datos.hash,undefined);assert.equal(datos.salt,undefined);
  const falso=Buffer.from(JSON.stringify({...datos,rol:'admin'})).toString('base64url');
  assert.equal(b.sesion(falso+'.'+mac),null);
  const vencido=Buffer.from(JSON.stringify({...datos,exp:Date.now()-1})).toString('base64url');
  const firma=createHmac('sha256',Buffer.from(process.env.CINEPASS_SESSION_SECRET,'hex')).update('cinepass-sesion-v1.'+vencido).digest('hex');
  assert.equal(b.sesion(vencido+'.'+firma),null);
  a.cerrar(t);assert.equal(a.sesion(t),null);assert.ok(b.sesion(t)); // Revocación no compartida.
  process.env.CINEPASS_SESSION_SECRET=randomBytes(32).toString('hex');assert.equal(b.sesion(t),null);
  delete process.env.CINEPASS_SESSION_SECRET;assert.equal(b.sesionDisponible(),false);assert.equal(b.sesionNueva(u),null);
 }finally{
  if(anterior===undefined)delete process.env.CINEPASS_SESSION_SECRET;else process.env.CINEPASS_SESSION_SECRET=anterior;
  if(vercel===undefined)delete process.env.VERCEL;else process.env.VERCEL=vercel;
  delete require.cache[ruta];
 }
});

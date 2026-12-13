const {test}=require('node:test');const assert=require('node:assert/strict');
const {registrar,autenticar,sesionNueva,sesion,cerrar,seguro}=require('../src/datos/usuarios');
test('Usuarios: registro, credenciales, roles y cierre de sesión',()=>{
 process.env.CINEPASS_ADMIN_EMAIL='admin@cinepass.test';process.env.CINEPASS_ADMIN_PASSWORD='Prueba-local-123';
 const d={nombre:'Cliente Prueba',correo:'cliente@example.test',contrasena:'Prueba-local-123',rol:'admin'};
 assert.equal(registrar({...d,contrasena:'123'}).codigo,400);assert.equal(registrar({...d,correo:'admin@cinepass.test'}).codigo,409);
 const u=registrar(d);assert.equal(u.rol,'cliente');assert.equal(registrar({...d,correo:'CLIENTE@EXAMPLE.TEST'}).codigo,409);
 assert.equal(seguro(u).hash,undefined);assert.equal(seguro(u).clave,undefined);assert.equal(autenticar({...d,contrasena:'incorrecta'}),null);
 assert.equal(autenticar(d),u);const t=sesionNueva(u);assert.match(t,/^[a-f0-9]{64}$/);assert.equal(sesion(t),u);cerrar(t);assert.equal(sesion(t),null);
 assert.equal(autenticar({correo:'admin@cinepass.test',contrasena:process.env.CINEPASS_ADMIN_PASSWORD}).rol,'admin');
});

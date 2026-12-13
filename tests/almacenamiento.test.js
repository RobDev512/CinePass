const {test}=require('node:test');
const assert=require('node:assert/strict');
const {crearAlmacen,transaccion,Conflicto,rutaEntorno}=require('../src/almacenamiento/blob');
const {registrar,autenticar,seguro}=require('../src/datos/usuarios');
const peliculas=require('../src/datos/peliculas');
const {funciones}=require('../src/datos/programacion');
const {crear,disponibilidad,reservaciones,cancelar}=require('../src/datos/reservaciones');
function simularBlob(){
 const archivos=new Map();let revision=0;let falla=false;
 class BlobPreconditionFailedError extends Error{}
 const sdk={BlobPreconditionFailedError,
  async get(path,opts){assert.equal(opts.access,'private');assert.equal(opts.useCache,false);assert.equal(opts.headers['Accept-Encoding'],'identity');const r=archivos.get(path);return r?{statusCode:200,blob:{etag:r.etag,size:Buffer.byteLength(r.texto)},stream:new Response(r.texto).body}:null;},
  async put(path,texto,opts){assert.equal(opts.access,'private');assert.equal(opts.addRandomSuffix,false);if(falla)throw new Error('Sin conexión');const anterior=archivos.get(path);if(anterior&&!opts.allowOverwrite)throw new Error('Ya existe');if(opts.ifMatch!==undefined&&anterior?.etag!==opts.ifMatch)throw new BlobPreconditionFailedError();archivos.set(path,{texto,etag:`"${++revision}"`});return {etag:archivos.get(path).etag};}
 };return {sdk,archivos,falla(v){falla=v;}};
}
const respuesta=(codigo,datos)=>({codigo,datos});
test('Blob: cuentas y reservas compartidas, propiedad y ambientes separados',async()=>{
 const mock=simularBlob(),a=crearAlmacen(mock.sdk,rutaEntorno('preview'),'token-ficticio'),b=crearAlmacen(mock.sdk,rutaEntorno('preview'),'token-ficticio');
 const d={nombre:'Cliente Prueba',correo:'blob@example.test',contrasena:'Prueba-123456'};
 const reg=await transaccion(a,()=>respuesta(201,seguro(registrar(d))),true);assert.equal(reg.datos.correo,d.correo);
 const usuario=(await transaccion(b,()=>respuesta(200,autenticar(d)),true)).datos;assert.equal(usuario.correo,d.correo);
 assert.equal(autenticar(d),null); // El estado de Blob no queda instalado en la memoria local.
 const f=funciones[0],p=peliculas.find(p=>p.id===f.peliculaId);
 const datos={funcionId:f.id,peliculaId:p.id,fechaISO:f.fechaISO,asientos:['A1'],cliente:d.nombre,correo:d.correo,metodo:'Tarjeta',terminos:true,precioBoleto:p.precioBoleto};
 const r=await transaccion(a,()=>{const v=crear(datos,usuario.clave);return respuesta(v.codigo||201,v);},true);assert.equal(r.codigo,201);
 const mias=await transaccion(b,()=>respuesta(200,reservaciones.filter(r=>r.clave===usuario.clave)),false);assert.equal(mias.datos[0].folio,r.datos.folio);
 const datos2=await transaccion(b,()=>respuesta(200,disponibilidad(f.id)),false);assert.ok(datos2.datos.ocupados.includes('A1'));
 const otra=await transaccion(b,()=>{const v=crear(datos,'otra-cuenta');return respuesta(v.codigo||201,v);},true);assert.equal(otra.codigo,409);
 assert.equal((await transaccion(b,()=>respuesta(200,cancelar(r.datos.folio)),true)).datos.estado,'cancelada');
 assert.ok(!(await transaccion(a,()=>respuesta(200,disponibilidad(f.id)),false)).datos.ocupados.includes('A1'));
 const prod=crearAlmacen(mock.sdk,rutaEntorno('production'),'token-ficticio');assert.equal((await transaccion(prod,()=>respuesta(200,autenticar(d)),false)).datos,null);
 const guardado=mock.archivos.get(rutaEntorno('preview')).texto;assert.ok(!guardado.includes(d.contrasena));assert.match(JSON.parse(guardado).usuarios[0].hash,/^[a-f0-9]{128}$/);assert.throws(()=>rutaEntorno(undefined));
});
test('Blob: escrituras concurrentes, error de proveedor y rotación administrativa',async()=>{
 const mock=simularBlob(),a=crearAlmacen(mock.sdk,rutaEntorno('preview'),'token'),b=crearAlmacen(mock.sdk,rutaEntorno('preview'),'token');
 await Promise.all([a.cargar(),b.cargar()]);assert.equal(mock.archivos.size,1);
 const d={nombre:'Cliente Prueba',correo:'concurrente@example.test',contrasena:'Prueba-123456'};
 const op=()=>respuesta(201,seguro(registrar(d)));
 const resultados=await Promise.allSettled([transaccion(a,op,true),transaccion(b,op,true)]);
 assert.equal(resultados.filter(r=>r.status==='fulfilled').length,1);assert.ok(resultados.find(r=>r.status==='rejected').reason instanceof Conflicto);
 const previo=await a.cargar();mock.falla(true);
 await assert.rejects(transaccion(a,()=>respuesta(201,seguro(registrar({...d,correo:'fallo@example.test'}))),true),/Sin conexión/);
 assert.deepEqual(await b.cargar(),previo);mock.falla(false);
 const correoAnterior=process.env.CINEPASS_ADMIN_EMAIL,passAnterior=process.env.CINEPASS_ADMIN_PASSWORD;
 try{
  process.env.CINEPASS_ADMIN_EMAIL='admin@cinepass.test';process.env.CINEPASS_ADMIN_PASSWORD='Prueba-admin-1';
  const admin=(await transaccion(a,()=>respuesta(200,autenticar({correo:process.env.CINEPASS_ADMIN_EMAIL,contrasena:process.env.CINEPASS_ADMIN_PASSWORD})),true)).datos;
  process.env.CINEPASS_ADMIN_PASSWORD='Prueba-admin-2';
  assert.equal((await transaccion(b,()=>respuesta(401,autenticar({correo:process.env.CINEPASS_ADMIN_EMAIL,contrasena:'Prueba-admin-1'})),true)).datos,null);
  const nuevo=(await transaccion(b,()=>respuesta(200,autenticar({correo:process.env.CINEPASS_ADMIN_EMAIL,contrasena:process.env.CINEPASS_ADMIN_PASSWORD})),true)).datos;
  assert.equal(admin.clave,nuevo.clave);assert.notDeepEqual(admin.hash,nuevo.hash);
 }finally{if(correoAnterior===undefined)delete process.env.CINEPASS_ADMIN_EMAIL;else process.env.CINEPASS_ADMIN_EMAIL=correoAnterior;if(passAnterior===undefined)delete process.env.CINEPASS_ADMIN_PASSWORD;else process.env.CINEPASS_ADMIN_PASSWORD=passAnterior;}
});
test('Blob: la respuesta de éxito y la cookie esperan la confirmación de escritura',async()=>{
 const {conDatos}=require('../src/almacenamiento/ruta');
 const mock=simularBlob(),almacen=crearAlmacen(mock.sdk,rutaEntorno('preview'),'token');await almacen.cargar();
 function resSimulada(){return {codigo:200,datos:null,headers:{},confirmada:false,set(v){Object.assign(this.headers,v);return this;},status(v){this.codigo=v;return this;},json(v){this.datos=v;return this;}};}
 const req={method:'POST',body:{nombre:'Cliente Ruta',correo:'ruta@example.test',contrasena:'Prueba-123456'}};
 const handler=conDatos((req,res)=>{const u=registrar(req.body);return res.status(201).alConfirmar(real=>{real.confirmada=true;return real.status(201).json(seguro(u));}).json(seguro(u));},async()=>almacen,()=>true);
 mock.falla(true);const fallo=resSimulada();await handler(req,fallo);assert.equal(fallo.codigo,503);assert.equal(fallo.confirmada,false);assert.equal((await almacen.cargar()).estado.usuarios.length,0);
 mock.falla(false);const bien=resSimulada();await handler(req,bien);assert.equal(bien.codigo,201);assert.equal(bien.confirmada,true);assert.equal((await almacen.cargar()).estado.usuarios.length,1);assert.equal(bien.datos.hash,undefined);
 const privado=conDatos((req,res)=>res.json({exito:true}),async()=>almacen,()=>true);const sinCuenta=resSimulada();await privado({method:'GET',usuario:{correo:req.body.correo,clave:'incorrecta',rol:'cliente'}},sinCuenta);assert.equal(sinCuenta.codigo,401);
});

 test('Blob: reintento de conflicto vuelve a leer y confirma una sola vez',async()=>{
  const {conDatos}=require('../src/almacenamiento/ruta');
  const mock=simularBlob(),almacen=crearAlmacen(mock.sdk,rutaEntorno('preview'),'token');await almacen.cargar();
  const original=mock.sdk.put;let choques=1,lecturas=0,confirmaciones=0;
  const getOriginal=mock.sdk.get;mock.sdk.get=async(...args)=>{lecturas++;return getOriginal(...args);};
  mock.sdk.put=async(...args)=>{if(args[2].ifMatch!==undefined&&choques-->0)throw new mock.sdk.BlobPreconditionFailedError();return original(...args);};
  mock.sdk.head=async(path)=>({etag:mock.archivos.get(path).etag});
  const req={method:'POST',body:{nombre:'Cliente Reintento',correo:'reintento@example.test',contrasena:'Prueba-123456'}};
  const resSimulada=()=>({codigo:200,set(){return this;},status(v){this.codigo=v;return this;},json(v){this.datos=v;return this;}});
  const handler=conDatos((req,res)=>{const u=registrar(req.body);if(u.codigo)return res.status(u.codigo).json({mensaje:u.mensaje});return res.status(201).alConfirmar(real=>{confirmaciones++;return real.status(201).json(seguro(u));}).json(seguro(u));},async()=>almacen,()=>true);
  const res=resSimulada();await handler(req,res);assert.equal(res.codigo,201);assert.equal(lecturas,2);assert.equal(confirmaciones,1);assert.equal((await almacen.cargar()).estado.usuarios.length,1);
  choques=3;lecturas=0;const fallo=resSimulada();await handler({...req,body:{...req.body,correo:'persistente@example.test'}},fallo);assert.equal(fallo.codigo,409);assert.equal(lecturas,3);assert.equal(confirmaciones,1);assert.equal((await almacen.cargar()).estado.usuarios.length,1);
 });

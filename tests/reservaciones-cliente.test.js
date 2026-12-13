const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {readFileSync}=require('node:fs');
const {webcrypto}=require('node:crypto');
const path=require('node:path');
const codigo=readFileSync(path.join(__dirname,'../public/js/reserva-datos.js'),'utf8');
function entorno(modo,fetch){
 const almacen=new Map();
 const pelicula={id:'pelicula-prueba',nombre:'Prueba',precioBoleto:90,genero:'Acción',estado:'En cartelera'};
 const funcion={id:'funcion-prueba',peliculaId:pelicula.id,fechaISO:'2099-01-01',hora:'17:00',sala:'Sala 1'};
 const window={CinePassCatalogoModo:modo,CinePassCatalogo:{peliculas:[pelicula]},CinePassFuncionesDemo:{porId:{[funcion.id]:funcion},vigente:()=>true}};
 const sessionStorage={getItem:k=>almacen.get(k)||null,setItem:(k,v)=>almacen.set(k,v)};
 vm.runInNewContext(codigo,{window,sessionStorage,crypto:webcrypto,fetch,console,URLSearchParams,location:{search:''}});
 return {window,almacen,ctx:{pelicula,funcion,precio:90,asientos:['A1','A2']}};
}
const respuesta=(datos,status=200)=>({ok:status<400,status,json:async()=>datos});
test('Cliente API: disponibilidad, clave privada, reserva y consulta sin fallback',async()=>{
 const peticiones=[];
 const e=entorno('api',async(ruta,opts)=>{
   peticiones.push({ruta,opts});
   if(ruta.includes('/disponibilidad/'))return respuesta({funcionId:'funcion-prueba',capacidad:80,ocupados:['A2']});
   if(opts.method==='POST')return respuesta({folio:'CP-PRUEBA'},201);
   if(ruta.endsWith('/mias'))return respuesta([{folio:'CP-PRUEBA'}]);
   if(ruta.endsWith('/cancelacion'))return respuesta({estado:'cancelada'});
   return respuesta([]);
 });
 const api=await e.window.CinePassReservaLista;
 assert.deepEqual(Array.from(await api.consultarOcupados(e.ctx.funcion.id)),['A2']);
 const r=await api.crearReserva(e.ctx,'Cliente Prueba','prueba@example.com','','Tarjeta',true);
 assert.equal(r.folio,'CP-PRUEBA');
 const cuerpo=JSON.parse(peticiones[1].opts.body);
 assert.equal(cuerpo.funcionId,e.ctx.funcion.id);assert.equal(cuerpo.precioBoleto,90);assert.equal(cuerpo.terminos,true);assert.equal(cuerpo.total,undefined);
 const clave=peticiones[1].opts.headers['X-CinePass-Cliente'];assert.match(clave,/^[a-f0-9]{64}$/);
 assert.equal((await api.cargarReservas())[0].folio,r.folio);assert.equal(peticiones[2].opts.headers['X-CinePass-Cliente'],clave);
 await api.consultarAdmin('clave-de-prueba');await api.cancelarAdmin(r.folio,'clave-de-prueba');
 assert.equal(peticiones[3].opts.headers['X-CinePass-Admin'],'clave-de-prueba');assert.equal(peticiones[4].opts.method,'PUT');
 assert.throws(()=>api.asientosOcupados(e.ctx.funcion.id),/servidor/);
 assert.equal(e.almacen.has('cinepass_reservas_v3_claude'),false);
 const fallo=entorno('api',async()=>respuesta({mensaje:'Sin servicio'},503));
 const apiFallo=await fallo.window.CinePassReservaLista;
 await assert.rejects(apiFallo.consultarOcupados('funcion-prueba'),/Sin servicio/);
 await assert.rejects(apiFallo.cargarReservas(),/Sin servicio/);
});
test('Cliente DEMO: conserva selección y reservas locales sin solicitar la API',async()=>{
 const e=entorno('demo',async()=>{throw Error('No debe consultar API');});
 const api=await e.window.CinePassReservaLista;
 assert.equal((await api.consultarOcupados(e.ctx.funcion.id)).has('A3'),true);
 const r=await api.crearReserva(e.ctx,'Cliente Prueba','prueba@example.com','','Tarjeta',true);
 assert.match(r.folio,/^CP-DEMO-/);assert.equal((await api.cargarReservas())[0].folio,r.folio);
 assert.equal(e.almacen.has('cinepass_cliente_api_v1'),false);
});

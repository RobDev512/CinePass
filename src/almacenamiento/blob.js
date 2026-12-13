const {semilla,validar,ejecutar}=require('./estado');
const MAX_BYTES=2*1024*1024;
class Conflicto extends Error{}
// SDK inyectable para probar sin credenciales ni consumo de Vercel.
function crearAlmacen(sdk,pathname,token){
 const base={access:'private',token};
 function serializar(estado){const texto=JSON.stringify(estado);if(Buffer.byteLength(texto)>MAX_BYTES)throw new Error('Límite del archivo de demostración.');return texto;}
 async function leer(){
  const r=await sdk.get(pathname,{...base,useCache:false});
  if(!r)return null;
  if(r.statusCode!==200||!r.stream||!r.blob?.etag)throw new Error('Respuesta de almacenamiento inválida.');
  if(r.blob.size>MAX_BYTES)throw new Error('Archivo demasiado grande.');
  const texto=await new Response(r.stream).text();if(Buffer.byteLength(texto)>MAX_BYTES)throw new Error('Archivo demasiado grande.');
  const estado=JSON.parse(texto);validar(estado);return {estado,etag:r.blob.etag};
 }
 async function cargar(){
  const existente=await leer();if(existente)return existente;
  // Una sola instancia puede crear el nombre inicial. Si otra ganó, leer su copia.
  try{await sdk.put(pathname,serializar(semilla()),{...base,contentType:'application/json',addRandomSuffix:false,allowOverwrite:false});}
  catch(error){const otro=await leer();if(otro)return otro;throw error;}
  const creado=await leer();if(!creado)throw new Error('No se pudo inicializar el almacén.');return creado;
 }
 async function guardar(estado,etag){
  try{await sdk.put(pathname,serializar(estado),{...base,contentType:'application/json',addRandomSuffix:false,allowOverwrite:true,ifMatch:etag});}
  catch(error){if(sdk.BlobPreconditionFailedError&&error instanceof sdk.BlobPreconditionFailedError)throw new Conflicto('Los datos cambiaron.');throw error;}
 }
 return {cargar,guardar};
}
async function transaccion(almacen,operacion,escritura){
 const anterior=await almacen.cargar();
 const {respuesta,estado}=ejecutar(anterior.estado,operacion);
 if(escritura&&respuesta.codigo>=200&&respuesta.codigo<300&&JSON.stringify(estado)!==JSON.stringify(anterior.estado))await almacen.guardar(estado,anterior.etag);
 return respuesta;
}
function rutaEntorno(entorno){if(!['preview','production'].includes(entorno))throw new Error('Entorno de Vercel no configurado.');return `cinepass/${entorno}/datos.json`;}
async function almacenVercel(){
 const pathname=rutaEntorno(process.env.VERCEL_ENV),token=process.env.BLOB_READ_WRITE_TOKEN;
 if(!token?.trim())throw new Error('Token de almacenamiento no configurado.');
 // Importación dinámica: la aplicación local no requiere credenciales ni conexión.
 return crearAlmacen(await import('@vercel/blob'),pathname,token);
}
module.exports={crearAlmacen,transaccion,almacenVercel,Conflicto,rutaEntorno};

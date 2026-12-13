const {almacenVercel,transaccion,Conflicto}=require('./blob');
const {cuentaExiste}=require('./estado');
// Las operaciones existentes usan únicamente status(), location() y json().
// Capturamos la respuesta para enviarla solo después de confirmar la escritura.
function capturarRespuesta(handler,req){
 const salida={codigo:200};let enviada=false;
 const r={status(codigo){salida.codigo=codigo;return r;},location(url){salida.location=url;return r;},alConfirmar(fn){salida.alConfirmar=fn;return r;},json(datos){if(enviada)throw new Error('Respuesta duplicada.');enviada=true;salida.datos=structuredClone(datos);return r;}};
 if(req.usuario&&!cuentaExiste(req.usuario))return {codigo:401,datos:{mensaje:'La cuenta ya no existe en este entorno. Inicia sesión nuevamente.'}};
 const retorno=handler(req,r);if(retorno&&typeof retorno.then==='function')throw new Error('Ruta de datos asíncrona no admitida.');
 if(!enviada)throw new Error('Falta la respuesta JSON.');return salida;
}
function usarBlob(){return process.env.VERCEL==='1'||process.env.NODE_ENV==='production'||!!process.env.BLOB_READ_WRITE_TOKEN||['preview','production'].includes(process.env.VERCEL_ENV);}
function conDatos(handler,cargarAlmacen=almacenVercel,modo=usarBlob){
 return async function(req,res,next){
  if(!modo())return handler(req,res,next);
  res.set({'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Vercel-CDN-Cache-Control':'no-store','X-CinePass-Storage':'blob'});
  try{
   const almacen=await cargarAlmacen();
   const r=await transaccion(almacen,()=>capturarRespuesta(handler,req),!['GET','HEAD','OPTIONS'].includes(req.method));
   if(r.location)res.location(r.location);
   if(r.alConfirmar)return r.alConfirmar(res);
   return res.status(r.codigo).json(r.datos);
  }catch(error){
   if(error instanceof Conflicto)return res.status(409).json({mensaje:'Los datos cambiaron mientras realizabas la operación. Actualiza la página e inténtalo nuevamente.'});
   // No devolver errores del proveedor, tokens ni información de cuentas.
   console.error('CinePass: almacenamiento no disponible.',error?.name||'Error');
   return res.status(503).json({mensaje:'El almacenamiento no está disponible. Intenta nuevamente más tarde.'});
  }
 };
}
module.exports={conDatos};

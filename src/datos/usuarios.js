// Cuentas de CinePass y sesiones locales o firmadas.
const {randomBytes,scryptSync,timingSafeEqual,createHmac}=require('node:crypto');
const usuarios=new Map(), sesiones=new Map();
const DURACION=8*60*60*1000;
const DURACION_FIRMADA=60*60*1000;
// Tolerar pequeños desfases de reloj entre instancias al comprobar la fecha máxima.
const DESFASE_MAXIMO=60*1000;
const revocadas=new Map();
const normalizar=c=>typeof c==='string'?c.trim().toLowerCase():'';
const correoValido=c=>c.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c);
const contrasenaValida=p=>typeof p==='string'&&p.length>=8&&p.length<=128;
const seguro=u=>({nombre:u.nombre,correo:u.correo,rol:u.rol});
function crearUsuario(nombre,correo,contrasena,rol){
 const salt=randomBytes(16).toString('hex');
 const u={nombre,correo,rol,salt,hash:scryptSync(contrasena,salt,64),clave:randomBytes(32).toString('hex')};
 usuarios.set(correo,u);return u;
}
function correoAdmin(){return normalizar(process.env.CINEPASS_ADMIN_EMAIL||'admin@cinepass.test');}
function prepararAdmin(){
 const correo=correoAdmin(),pass=process.env.CINEPASS_ADMIN_PASSWORD;
 if(!correoValido(correo)||!contrasenaValida(pass))return null;
 const u=usuarios.get(correo);
 if(u?.rol==='admin')return u;
 if(u)return null;
 return crearUsuario('Administrador CinePass',correo,pass,'admin');
}
function registrar(d){
 const nombre=typeof d?.nombre==='string'?d.nombre.trim().replace(/\s+/g,' '):'',correo=normalizar(d?.correo);
 if(nombre.length<3||nombre.length>100||nombre.split(' ').length<2||!correoValido(correo)||!contrasenaValida(d?.contrasena))return {codigo:400,mensaje:'Indica nombre y apellido, correo válido y contraseña de 8 a 128 caracteres.'};
 if(correo===correoAdmin()||usuarios.has(correo))return {codigo:409,mensaje:'Este correo ya está registrado o reservado.'};
 if(usuarios.size>=500)return {codigo:503,mensaje:'Límite de cuentas de demostración alcanzado.'};
 return crearUsuario(nombre,correo,d.contrasena,'cliente');
}
const saltFalso=randomBytes(16).toString('hex'), hashFalso=randomBytes(64);
function autenticar(d){
 const correo=normalizar(d?.correo),pass=d?.contrasena;
 if(!correoValido(correo)||!contrasenaValida(pass))return null;
 if(correo===correoAdmin()){
  const u=prepararAdmin();if(!u)return null;
  // La contraseña administrativa siempre procede del entorno, no de una copia antigua.
  const hash=scryptSync(pass,u.salt,64), esperado=scryptSync(process.env.CINEPASS_ADMIN_PASSWORD,u.salt,64);
  if(!timingSafeEqual(hash,esperado))return null;
  u.hash=esperado;return u;
 }
 const u=usuarios.get(correo);
 const hash=scryptSync(pass,u?.salt||saltFalso,64);
 return timingSafeEqual(hash,u?.hash||hashFalso)&&u&&u.rol==='cliente'?u:null;
}
// El secreto se configura únicamente en el entorno del servidor.
// En producción no se permite volver silenciosamente a sesiones en memoria.
function modoSesion(){
 const valor=process.env.CINEPASS_SESSION_SECRET?.trim();
 if(typeof valor==='string'&&/^[a-fA-F0-9]{64}$/.test(valor))return 'firmada';
 if(valor!==undefined||process.env.VERCEL==='1'||process.env.NODE_ENV==='production')return 'invalida';
 return 'local';
}
function sesionDisponible(){return modoSesion()!=='invalida';}
function duracionSesion(){return modoSesion()==='firmada'?DURACION_FIRMADA:DURACION;}
function firma(cuerpo){return createHmac('sha256',Buffer.from(process.env.CINEPASS_SESSION_SECRET.trim(),'hex')).update('cinepass-sesion-v1.'+(['production','preview'].includes(process.env.VERCEL_ENV)?process.env.VERCEL_ENV+'.':'')+cuerpo).digest('hex');}
function limpiarRevocadas(ahora){for(const [id,exp] of revocadas)if(exp<=ahora)revocadas.delete(id);}
function leerFirmada(token){
 if(typeof token!=='string'||token.length>2048||!/^[A-Za-z0-9_-]+\.[a-f0-9]{64}$/.test(token))return null;
 const [cuerpo,mac]=token.split('.');
 if(!timingSafeEqual(Buffer.from(mac,'hex'),Buffer.from(firma(cuerpo),'hex')))return null;
 try{
  const d=JSON.parse(Buffer.from(cuerpo,'base64url').toString('utf8')),ahora=Date.now();
  if(d.v!==1||!Number.isSafeInteger(d.exp)||d.exp<=ahora||d.exp>ahora+DURACION_FIRMADA+DESFASE_MAXIMO||!(/^[a-f0-9]{32}$/.test(d.id))||!(/^[a-f0-9]{64}$/.test(d.clave)))return null;
  if(typeof d.nombre!=='string'||d.nombre.length<3||d.nombre.length>100||typeof d.correo!=='string'||!correoValido(d.correo)||d.correo!==normalizar(d.correo))return null;
  if(d.rol==='admin'){
   if(d.correo!==correoAdmin()||!contrasenaValida(process.env.CINEPASS_ADMIN_PASSWORD))return null;
  }else if(d.rol!=='cliente'||d.correo===correoAdmin())return null;
  limpiarRevocadas(ahora);if(revocadas.has(d.id))return null;
  return d;
 }catch{return null;}
}
function sesionNueva(u){
 const modo=modoSesion();if(modo==='invalida')return null;
 if(modo==='firmada'){
  const d={v:1,...seguro(u),clave:u.clave,id:randomBytes(16).toString('hex'),exp:Date.now()+DURACION_FIRMADA};
  const cuerpo=Buffer.from(JSON.stringify(d)).toString('base64url');return cuerpo+'.'+firma(cuerpo);
 }
 const ahora=Date.now();for(const [k,s] of sesiones)if(s.expira<=ahora)sesiones.delete(k);
 if(sesiones.size>=2000)return null;
 const token=randomBytes(32).toString('hex');sesiones.set(token,{u,expira:ahora+DURACION});return token;
}
function sesion(token){
 const modo=modoSesion();if(modo==='invalida')return null;
 if(modo==='firmada'){
  const d=leerFirmada(token);if(!d)return null;
  // La clave de cuenta conserva la propiedad de los boletos sin confiar en el navegador.
  return {nombre:d.nombre,correo:d.correo,rol:d.rol,clave:d.clave};
 }
 const s=sesiones.get(token);if(!s)return null;if(s.expira<=Date.now()){sesiones.delete(token);return null;}return s.u;}
function cerrar(token){
 if(modoSesion()==='firmada'){
  const d=leerFirmada(token);if(d){
   // Revocación de mejor esfuerzo, solo en esta instancia. La cookie se borra siempre.
   if(revocadas.size>=2000)revocadas.delete(revocadas.keys().next().value);
   revocadas.set(d.id,d.exp);
  }
 }else sesiones.delete(token);
}
// Solo se exportan al almacén privado los hashes y los identificadores de cuenta.
function exportarUsuarios(){return [...usuarios.values()].map(u=>({...u,hash:u.hash.toString('hex')}));}
function importarUsuarios(registros){
 if(!Array.isArray(registros)||registros.length>501)throw new Error('Usuarios inválidos.');
 const nuevos=new Map();
 for(const u of registros){
  if(!u||typeof u.nombre!=='string'||u.nombre.length<3||u.nombre.length>100||typeof u.correo!=='string'||!correoValido(u.correo)||u.correo!==normalizar(u.correo)||!['cliente','admin'].includes(u.rol)||!(/^[a-f0-9]{32}$/.test(u.salt))||!(/^[a-f0-9]{128}$/.test(u.hash))||!(/^[a-f0-9]{64}$/.test(u.clave))||nuevos.has(u.correo))throw new Error('Cuenta almacenada inválida.');
  nuevos.set(u.correo,{nombre:u.nombre,correo:u.correo,rol:u.rol,salt:u.salt,hash:Buffer.from(u.hash,'hex'),clave:u.clave});
 }
 usuarios.clear();for(const [correo,u] of nuevos)usuarios.set(correo,u);
}
function cuentaExiste(u){const actual=usuarios.get(u.correo);return !!actual&&actual.clave===u.clave&&actual.rol===u.rol;}
module.exports={registrar,autenticar,sesionNueva,sesion,cerrar,seguro,DURACION,sesionDisponible,duracionSesion,modoSesion,exportarUsuarios,importarUsuarios,cuentaExiste};

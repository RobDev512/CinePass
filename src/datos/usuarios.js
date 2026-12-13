// Cuentas y sesiones temporales para la demostración de CinePass.
const {randomBytes,scryptSync,timingSafeEqual}=require('node:crypto');
const usuarios=new Map(), sesiones=new Map();
const DURACION=8*60*60*1000;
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
 if(correo===correoAdmin())prepararAdmin();
 const u=usuarios.get(correo);
 const hash=scryptSync(pass,u?.salt||saltFalso,64);
 return timingSafeEqual(hash,u?.hash||hashFalso)&&u?u:null;
}
function sesionNueva(u){
 const ahora=Date.now();for(const [k,s] of sesiones)if(s.expira<=ahora)sesiones.delete(k);
 if(sesiones.size>=2000)return null;
 const token=randomBytes(32).toString('hex');sesiones.set(token,{u,expira:ahora+DURACION});return token;
}
function sesion(token){const s=sesiones.get(token);if(!s)return null;if(s.expira<=Date.now()){sesiones.delete(token);return null;}return s.u;}
function cerrar(token){sesiones.delete(token);}
module.exports={registrar,autenticar,sesionNueva,sesion,cerrar,seguro,DURACION};

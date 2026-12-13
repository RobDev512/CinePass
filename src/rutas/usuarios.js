const {conDatos}=require('../almacenamiento/ruta');
const express=require('express');
const {registrar,autenticar,sesionNueva,sesion,cerrar,seguro,sesionDisponible,duracionSesion,modoSesion}=require('../datos/usuarios');
const router=express.Router();
function token(req){return /(?:^|;\s*)cinepass_sesion=([A-Za-z0-9_.-]{1,2048})(?:;|$)/.exec(req.get('Cookie')||'')?.[1];}
function usuario(req){return sesion(token(req));}
function requiereUsuario(req,res,next){req.usuario=usuario(req);if(!req.usuario)return res.status(401).json({mensaje:'Inicia sesión para continuar.'});next();}
function requiereAdmin(req,res,next){req.usuario=usuario(req);if(!req.usuario)return res.status(401).json({mensaje:'Inicia sesión para continuar.'});if(req.usuario.rol!=='admin')return res.status(403).json({mensaje:'Se requiere una cuenta administrativa.'});next();}
function escrituraAdmin(req,res,next){return ['GET','HEAD','OPTIONS'].includes(req.method)?next():requiereAdmin(req,res,next);}
function cookie(req){return {httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production'||process.env.VERCEL==='1'||req.secure,path:'/'};}
function iniciar(req,res,u,codigo){const t=sesionNueva(u);if(!t)return res.status(503).json({mensaje:'Límite de sesiones alcanzado.'});cerrar(token(req));res.cookie('cinepass_sesion',t,{...cookie(req),maxAge:duracionSesion()});return res.status(codigo).json(seguro(u));}
// Límite temporal de intentos por IP, sin servicios adicionales.
const intentos=new Map();
function limitar(req,res,next){const ahora=Date.now();for(const [k,v] of intentos)if(v.hasta<=ahora)intentos.delete(k);const ip=req.ip;let i=intentos.get(ip);if(!i){if(intentos.size>=2000)return res.status(429).json({mensaje:'Demasiados intentos. Intenta más tarde.'});i={n:0,hasta:ahora+60000};intentos.set(ip,i);}if(++i.n>20)return res.status(429).json({mensaje:'Demasiados intentos. Intenta en un minuto.'});next();}
router.use((req,res,next)=>{res.set({'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Vercel-CDN-Cache-Control':'no-store'});next();});
function configurada(req,res,next){if(!sesionDisponible())return res.status(503).json({mensaje:'La autenticación del servidor no está configurada.'});next();}
function iniciarGuardado(req,res,u,codigo){return res.alConfirmar?res.status(codigo).alConfirmar(real=>iniciar(req,real,u,codigo)).json(seguro(u)):iniciar(req,res,u,codigo);}
router.post('/registro',configurada,limitar,conDatos((req,res)=>{const u=registrar(req.body);if(u.codigo)return res.status(u.codigo).json({mensaje:u.mensaje});return iniciarGuardado(req,res,u,201);}));
router.post('/login',configurada,limitar,conDatos((req,res)=>{const u=autenticar(req.body);return u?iniciarGuardado(req,res,u,200):res.status(401).json({mensaje:'Correo o contraseña incorrectos.'});}));
router.get('/sesion',(req,res)=>{
 const modo=modoSesion();
 const t=token(req);
 const u=sesion(t);
 // Diagnóstico sin revelar valores de cookies, claves, correos ni firmas.
 res.set('X-CinePass-Auth-Mode',modo);
 res.set('X-CinePass-Session',modo==='invalida'?'configuracion-invalida':u?'activa':t?'cookie-no-valida':'sin-cookie');
 if(modo==='invalida')return res.status(503).json({mensaje:'La autenticación del servidor no está configurada.'});
 return res.json({usuario:u?seguro(u):null});
});
router.post('/logout',(req,res)=>{cerrar(token(req));res.clearCookie('cinepass_sesion',cookie(req));res.json({mensaje:'Sesión cerrada.'});});
module.exports={router,requiereUsuario,requiereAdmin,escrituraAdmin};

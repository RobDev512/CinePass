const express=require('express');
const {timingSafeEqual}=require('node:crypto');
const {reservaciones,disponibilidad,crear,cancelar,publico,propio}=require('../datos/reservaciones');
const router=express.Router();
const responder=(res,r,codigo=200)=>res.status(r.codigo||codigo).json(r.codigo?{mensaje:r.mensaje}:r);
router.use((req,res,next)=>{res.set('Cache-Control','no-store');next();});
function cliente(req,res,next){const clave=req.get('X-CinePass-Cliente');if(!clave||!/^[a-f0-9]{64}$/i.test(clave))return res.status(401).json({mensaje:'Se requiere una clave privada de sesión de 64 caracteres hexadecimales.'});req.claveCliente=clave.toLowerCase();next();}
function admin(req,res,next){const configurada=process.env.CINEPASS_ADMIN_TOKEN;if(!configurada)return res.status(503).json({mensaje:'Configura CINEPASS_ADMIN_TOKEN en el servidor para habilitar estas operaciones.'});const recibida=req.get('X-CinePass-Admin')||'';const a=Buffer.from(configurada),b=Buffer.from(recibida);if(a.length!==b.length||!timingSafeEqual(a,b))return res.status(403).json({mensaje:'Acceso administrativo no autorizado.'});next();}
router.get('/disponibilidad/:id',(req,res)=>responder(res,disponibilidad(req.params.id)));
router.get('/mias',cliente,(req,res)=>res.json(reservaciones.filter(r=>r.clave===req.claveCliente).map(propio)));
router.get('/',admin,(req,res)=>res.json(reservaciones.map(publico)));
router.get('/:folio',cliente,(req,res)=>{const r=reservaciones.find(r=>r.folio===req.params.folio&&r.clave===req.claveCliente);return r?res.json(propio(r)):res.status(404).json({mensaje:'Reservación no encontrada.'});});
router.post('/',cliente,(req,res)=>responder(res,crear(req.body,req.claveCliente),201));
router.put('/:folio/cancelacion',admin,(req,res)=>responder(res,cancelar(req.params.folio)));
module.exports=router;

const {conDatos}=require('../almacenamiento/ruta');
const express=require('express');
const {salas,funciones,protegidas,nuevaId,validarSala,validarFuncion,publicar}=require('../datos/programacion');
const {tieneReservaciones}=require('../datos/reservaciones');
const rutasSalas=express.Router(), rutasFunciones=express.Router();
function configurar(router,lista,recurso,validar,campos,mostrar,impedirEdicion,impedirBaja){
 const buscar=id=>lista.find(x=>x.id===id);
 const error=(res,e)=>res.status(e.codigo).json({mensaje:e.mensaje});
 const noExiste=res=>error(res,{codigo:404,mensaje:'Registro no encontrado.'});
 router.get('/',conDatos((req,res)=>res.json(lista.map(mostrar))));
 router.get('/:id',conDatos((req,res)=>{const r=buscar(req.params.id);return r?res.json(mostrar(r)):noExiste(res);}));
 router.post('/',conDatos((req,res)=>{const e=validar(req.body);if(e)return error(res,e);const r={id:nuevaId(recurso),...campos(req.body)};lista.push(r);res.location(`/api/${recurso==='sala'?'salas':'funciones'}/${r.id}`).status(201).json(mostrar(r));}));
 router.put('/:id',conDatos((req,res)=>{const r=buscar(req.params.id);if(!r)return noExiste(res);const e=impedirEdicion(r,req.body)||validar(req.body,r.id);if(e)return error(res,e);Object.assign(r,campos(req.body));res.json(mostrar(r));}));
 router.delete('/:id',conDatos((req,res)=>{const r=buscar(req.params.id);if(!r)return noExiste(res);const e=impedirBaja(r);if(e)return error(res,e);lista.splice(lista.indexOf(r),1);res.json({mensaje:'Registro eliminado.',id:r.id});}));
}
const vinculoSala=r=>funciones.some(f=>f.salaId===r.id)?{codigo:409,mensaje:'La sala tiene funciones asignadas. Retira o reasigna sus funciones primero.'}:null;
const vinculoFuncion=r=>tieneReservaciones(r.id)?{codigo:409,mensaje:'La función tiene reservaciones registradas y está protegida.'}:protegidas.has(r.id)?{codigo:409,mensaje:'La función tiene boletos DEMO de ejemplo y está protegida.'}:null;
configurar(rutasSalas,salas,'sala',validarSala,d=>({nombre:d.nombre.trim(),capacidad:80}),r=>r,(r,d)=>typeof d?.nombre==='string'&&d.nombre.trim()!==r.nombre?vinculoSala(r):null,vinculoSala);
configurar(rutasFunciones,funciones,'funcion',validarFuncion,d=>({peliculaId:d.peliculaId,salaId:d.salaId,fechaISO:d.fechaISO,hora:d.hora}),publicar,vinculoFuncion,vinculoFuncion);
module.exports={rutasSalas,rutasFunciones};

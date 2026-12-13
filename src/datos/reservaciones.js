// Reservaciones de demostración: memoria de un único proceso de Express.
const { randomBytes } = require('node:crypto');
const peliculas = require('./peliculas');
const { funciones, publicar, ahoraLocal } = require('./programacion');
const reservaciones = [];
const todos = [...'ABCDEFGH'].flatMap(f => Array.from({length:10}, (_,i) => f+(i+1)));
function error(codigo,mensaje){return {codigo,mensaje};}
function funcionVigente(id){const f=funciones.find(x=>x.id===id);const p=f&&peliculas.find(x=>x.id===f.peliculaId);return f&&p&&p.estado==='En cartelera'&&f.fechaISO+'T'+f.hora>ahoraLocal()?{f,p}:null;}
function ocupados(id){return new Set(reservaciones.filter(r=>r.funcionId===id&&r.estado==='confirmada').flatMap(r=>r.asientos));}
function disponibilidad(id){
 if(!funcionVigente(id))return error(404,'Función no disponible.');
 const usados=ocupados(id);return {funcionId:id,capacidad:80,ocupados:todos.filter(a=>usados.has(a)),disponibles:todos.filter(a=>!usados.has(a))};
}
function publico(r){const {clave,cliente,correo,telefono,...datos}=r;return {...datos,asientos:[...datos.asientos]};}
function propio(r){return {...publico(r),cliente:r.cliente};}
function crear(d,clave){
 if(!d||typeof d!=='object'||Array.isArray(d))return error(400,'Se requiere un objeto JSON.');
 const contexto=funcionVigente(d.funcionId);
 if(!contexto)return error(404,'Función no disponible.');
 const {f,p}=contexto;
 if(d.peliculaId!==p.id||d.fechaISO!==f.fechaISO)return error(409,'La película o fecha no corresponde a la función.');
 if(!Array.isArray(d.asientos)||d.asientos.length<1||d.asientos.length>6||new Set(d.asientos).size!==d.asientos.length||!d.asientos.every(a=>todos.includes(a)))return error(400,'Selecciona de uno a seis asientos válidos y distintos.');
 const nombre=typeof d.cliente==='string'?d.cliente.trim().replace(/\s+/g,' '):'';
 const correo=typeof d.correo==='string'?d.correo.trim():'';
 const telefono=typeof d.telefono==='string'?d.telefono.replace(/\D/g,''):'';
 if(nombre.length<3||nombre.length>100||nombre.split(' ').length<2||correo.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)|| (d.telefono!==undefined&&(typeof d.telefono!=='string'||(d.telefono.trim()&&!(telefono.length===10||telefono.length===12&&telefono.startsWith('52')))))||d.terminos!==true)return error(400,'Revisa nombre, correo, teléfono opcional y aceptación de términos.');
 if(!['Tarjeta','Efectivo en taquilla','PayPal'].includes(d.metodo))return error(400,'Selecciona un método de pago simulado.');
 // Se exige el precio mostrado al cliente; el importe se recalcula en el servidor.
 if(d.precioBoleto!==p.precioBoleto)return error(409,'El precio cambió. Vuelve a consultar la función.');
 const usados=ocupados(f.id);
 if(d.asientos.some(a=>usados.has(a)))return error(409,'Uno o más asientos ya están reservados.');
 // Sin await entre la comprobación y la inserción: no se intercalan solicitudes en este proceso.
 let folio; do{folio='CP-'+randomBytes(6).toString('hex').toUpperCase();}while(reservaciones.some(r=>r.folio===folio));
 const reserva={folio,clave,cliente:nombre,peliculaId:p.id,peliculaNombre:p.nombre,cartel:p.cartel||'',funcionId:f.id,fechaISO:f.fechaISO,hora:f.hora,sala:publicar(f).sala,asientos:[...d.asientos],precioBoleto:p.precioBoleto,total:Math.round(p.precioBoleto*100*d.asientos.length)/100,metodo:d.metodo,estado:'confirmada',creadaEn:new Date().toISOString(),ejemplo:false};
 // Correo y teléfono se validan pero no se almacenan: no se envían correos ni SMS.
 reservaciones.unshift(reserva);return propio(reserva);
}
function cancelar(folio){const r=reservaciones.find(x=>x.folio===folio);if(!r)return error(404,'Reservación no encontrada.');if(r.estado!=='confirmada'||!funcionVigente(r.funcionId))return error(409,'La reservación ya no se puede cancelar.');r.estado='cancelada';return publico(r);}
function tieneReservaciones(id){return reservaciones.some(r=>r.funcionId===id);}
module.exports={reservaciones,disponibilidad,crear,cancelar,publico,propio,tieneReservaciones};

const peliculas = require('./peliculas');
const { randomUUID } = require('node:crypto');
const salas = Array.from({length:7}, (_,i) => ({id:`sala-${i+1}`,nombre:`Sala ${i+1}`,capacidad:80}));
const funciones = [];
const protegidas = new Set();
// Fecha del cine (Tepic), independiente de la zona del servidor.
const zona = 'America/Mazatlan';
function ahoraLocal() {
  const p = new Intl.DateTimeFormat('en-CA',{timeZone:zona,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
  const v=Object.fromEntries(p.map(x=>[x.type,x.value]));return `${v.year}-${v.month}-${v.day}T${v.hour}:${v.minute}`;
}
function fechaRelativa(dias) {const f=new Date(ahoraLocal().slice(0,10)+'T12:00:00Z');f.setUTCDate(f.getUTCDate()+dias);return f.toISOString().slice(0,10);}
function alta(id,peliculaId,fechaISO,hora,salaId){funciones.push({id,peliculaId,fechaISO,hora,salaId});}
// Ocho películas, dos funciones diarias durante tres días: 48 funciones.
for(const [i,p] of peliculas.entries()) for(let d=1;d<=3;d++) {
 const fecha=fechaRelativa(d),sala='sala-'+(i%7+1);
 const horas=i<7?['17:10','23:10']:['14:00','20:15'];
 horas.forEach((hora,j)=>alta(`detalle-${p.id}-${fecha}-${j+1}`,p.id,fecha,hora,sala));
}
const nuevaId= prefijo => `${prefijo}-${randomUUID()}`;
const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
function validarSala(d,id) {
 if(!d || typeof d.nombre!=='string' || !d.nombre.trim() || d.nombre.trim().length>100 || d.capacidad!==80) return {codigo:400,mensaje:'Indica un nombre válido y una capacidad de 80 butacas.'};
 if(salas.some(s=>s.id!==id&&normalizar(s.nombre)===normalizar(d.nombre))) return {codigo:409,mensaje:'Ya existe una sala con ese nombre.'};
}
function fechaValida(f){if(typeof f!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(f))return false;const d=new Date(f+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===f;}
function inicio(f){return Date.parse(f.fechaISO+'T'+f.hora+':00Z')/60000;}
function conflicto(f,duracion,excluir=f.id,actualizada=null){return funciones.some(o=>o.id!==excluir&&o.salaId===f.salaId&&inicio(f)<inicio(o)+(actualizada?.id===o.peliculaId?actualizada.duracion:peliculas.find(p=>p.id===o.peliculaId)?.duracion||0)&&inicio(o)<inicio(f)+duracion);}
function validarFuncion(d,id){
 if(!d||typeof d!=='object'||Array.isArray(d)||!fechaValida(d.fechaISO)||typeof d.hora!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(d.hora))return {codigo:400,mensaje:'Indica fecha y horario válidos (AAAA-MM-DD y HH:MM).'};
 const p=peliculas.find(p=>p.id===d.peliculaId);if(!p||!salas.some(s=>s.id===d.salaId))return {codigo:400,mensaje:'Selecciona una película y una sala existentes.'};
 if(p.estado!=='En cartelera')return {codigo:409,mensaje:'La película no está en cartelera.'};
 if(d.fechaISO+'T'+d.hora<=ahoraLocal())return {codigo:400,mensaje:'La función debe programarse en el futuro.'};
 if(conflicto(d,p.duracion,id??null))return {codigo:409,mensaje:'La sala tiene otra función que se cruza con ese horario.'};
}
function publicar(f){return {...f,sala:salas.find(s=>s.id===f.salaId)?.nombre||'Sala desconocida'};}
module.exports={salas,funciones,protegidas,nuevaId,validarSala,validarFuncion,publicar,conflicto,ahoraLocal};

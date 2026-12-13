// Los modelos existentes siguen siendo síncronos. Cada operación recibe una copia
// del estado; nunca se mantiene un estado de Blob instalado durante un await.
const peliculas=require('../datos/peliculas');
const {salas,funciones}=require('../datos/programacion');
const {reservaciones}=require('../datos/reservaciones');
const {exportarUsuarios,importarUsuarios,cuentaExiste}=require('../datos/usuarios');
const listas={peliculas,salas,funciones,reservaciones};
function capturar(){return structuredClone({version:1,peliculas,salas,funciones,reservaciones,usuarios:exportarUsuarios()});}
const inicial=capturar();
function semilla(){return structuredClone(inicial);}
function validar(e){
 if(!e||e.version!==1)throw new Error('Versión del estado no reconocida.');
 for(const k of [...Object.keys(listas),'usuarios'])if(!Array.isArray(e[k])||e[k].some(v=>!v||typeof v!=='object'||Array.isArray(v)))throw new Error('Estado inválido.');
 for(const [k,identificador] of [['peliculas','id'],['salas','id'],['funciones','id'],['reservaciones','folio']]){
  const ids=e[k].map(v=>v[identificador]);if(ids.some(id=>typeof id!=='string'||!id)||new Set(ids).size!==ids.length)throw new Error('Identificadores inválidos.');
 }
}
function cargar(e){
 validar(e);importarUsuarios(e.usuarios);
 for(const k of Object.keys(listas)){listas[k].length=0;for(const v of e[k])listas[k].push(v);}
}
function ejecutar(e,operacion){
 const anterior=capturar();
 try{
  cargar(structuredClone(e));
  const respuesta=operacion();
  if(!respuesta||typeof respuesta.then==='function')throw new Error('La operación de datos debe ser síncrona.');
  return {respuesta,estado:capturar()};
 }finally{cargar(anterior);}
}
module.exports={semilla,validar,ejecutar,cuentaExiste};

/* Interacciones de la pantalla original de Lance. Consulta API o DEMO estática; la confirmación se valida en Express. */
(async function(){
  'use strict';
  await window.CinePassReservaLista;
  const $=id=>document.getElementById(id), API=window.CinePassReserva;
  const params=new URLSearchParams(location.search), ctx=API?.leerFuncion(params);
  if(!ctx){if(!API)$('asientos-error').querySelector('p').textContent='No se pudo consultar el catálogo del servidor. Regresa a Cartelera e inténtalo de nuevo.';$('asientos-error').hidden=false;$('regresar-detalle').textContent='← Volver a Cartelera';return;}
  const {pelicula,funcion,precio}=ctx;
  const query={pelicula:pelicula.id,funcion:funcion.id,fecha:funcion.fechaISO};
  const retorno='detalle-pelicula.html?'+new URLSearchParams(query);
  $('regresar-detalle').href=retorno;$('volver-funcion').href=retorno;
  for(const id of ['asientos-poster','resumen-poster-asientos']){$(id).src=pelicula.cartel||'img/logo-cinepass.svg';$(id).alt='Cartel de '+pelicula.nombre;}
  for(const id of ['asientos-pelicula','compra-pelicula'])$(id).textContent=pelicula.nombre;
  for(const id of ['asientos-fecha','compra-fecha'])$(id).textContent=API.fechaLegible(funcion.fechaISO);
  for(const id of ['asientos-hora','compra-hora'])$(id).textContent=API.horaLegible(funcion.hora);
  for(const id of ['asientos-sala','compra-sala'])$(id).textContent=funcion.sala;
  $('compra-precio').textContent=API.dinero(precio);
  document.title='Asientos · '+pelicula.nombre+' | CinePass';
  let ocupados;
  try { ocupados=await API.consultarOcupados(funcion.id); }
  catch(error){$('asientos-error').querySelector('p').textContent='No se pudo consultar la disponibilidad. '+error.message;$('asientos-error').hidden=false;return;}
  if(API.modoAPI){
    document.querySelector('.asientos-demo').textContent='DISPONIBILIDAD DEL SERVIDOR';
    document.querySelectorAll('.asientos-nota').forEach(p=>{if(p.textContent.includes('Disponibilidad simulada'))p.textContent='Disponibilidad consultada en Express. La reserva se confirma al finalizar.';if(p.textContent.includes('función de ejemplo'))p.textContent='Elige hasta seis butacas para esta función.';});
  }
  let consultando=false, disponible=true;
  const elegidos=new Set((API.validarAsientos(params.get('asientos'))||[]).filter(a=>!ocupados.has(a)));
  const botones=new Map();
  const orden=()=>Array.from(elegidos).sort((a,b)=>a[0].localeCompare(b[0])||Number(a.slice(1))-Number(b.slice(1)));
  function actualizar(aviso){
    const lista=orden();
    for(const [a,b] of botones){
      b.disabled=ocupados.has(a)||consultando||!disponible;b.setAttribute('aria-pressed',String(elegidos.has(a)));
      b.setAttribute('aria-label','Asiento '+a+', '+(ocupados.has(a)?'ocupado':consultando||!disponible?'disponibilidad por consultar':elegidos.has(a)?'seleccionado':'disponible'));
    }
    $('compra-asientos').textContent=lista.length?API.listaAsientos(lista):'—';
    $('compra-cantidad').textContent=String(lista.length);
    $('compra-subtotal').textContent=API.dinero(lista.length*precio);
    $('compra-total').textContent=API.dinero(lista.length*precio);
    $('continuar-confirmacion').disabled=!lista.length||consultando||!disponible;
    $('limpiar-asientos').disabled=!lista.length;
    $('estado-seleccion').textContent=aviso||(lista.length===6?'Máximo de seis asientos alcanzado.':lista.length+' de 6 asientos seleccionados.');
  }
  for(const fila of 'ABCDEFGH'){
    const row=document.createElement('div');row.className='fila';
    const letra=document.createElement('span');letra.className='fila-letra';letra.textContent=fila;row.append(letra);
    for(let n=1;n<=10;n++){
      const a=fila+n,b=document.createElement('button');b.type='button';b.className='butaca';b.textContent=a;b.dataset.asiento=a;botones.set(a,b);
      b.addEventListener('click',()=>{
        if(ocupados.has(a))return;
        if(elegidos.has(a))elegidos.delete(a);
        else if(elegidos.size>=6){actualizar('Puedes seleccionar un máximo de seis asientos.');window.CinePassExtras?.notificar('Puedes seleccionar un máximo de seis asientos.','info',false);return;}
        else elegidos.add(a);
        actualizar();
      });row.append(b);
    }
    $('mapa-asientos').append(row);
  }
  async function refrescar(){
    if(consultando)return false;
    consultando=true;actualizar('Consultando disponibilidad…');
    let cambio=false,aviso;
    try{ocupados=await API.consultarOcupados(funcion.id);disponible=true;for(const a of elegidos){if(ocupados.has(a)){elegidos.delete(a);cambio=true;}}if(cambio)aviso='Algunos asientos ya están ocupados. Selecciona otros.';}
    catch(error){disponible=false;aviso='No se pudo actualizar la disponibilidad. Recarga la página. '+error.message;}
    finally{consultando=false;actualizar(aviso);if(aviso)window.CinePassExtras?.notificar(aviso,disponible?'info':'error',false);}
    return disponible&&!cambio;
  }
  $('limpiar-asientos').addEventListener('click',()=>{elegidos.clear();actualizar();});
  $('continuar-confirmacion').addEventListener('click',async()=>{
    if(!API.leerFuncion(params)){actualizar('Esta función ya no está disponible. Regresa a Detalle.');window.CinePassExtras?.notificar('Esta función ya no está disponible. Regresa a Detalle.','error',false);return;}
    if(!await refrescar()||!elegidos.size)return;
    location.assign('confirmacion.html?'+new URLSearchParams({...query,asientos:orden().join(',')}));
  });
  window.addEventListener('pageshow',refrescar);
  actualizar();$('asientos-contenido').hidden=false;
})();

/* CinePass — interacciones de Detalle, a partir de la interfaz de Lance.
   Sin API ni persistencia real. No modifica las reservaciones existentes. */
(async function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const crear = (tag,clase,texto) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const catalogo = await window.CinePassCatalogoListo;
  await window.CinePassReservaLista;
  const proveedor = window.CinePassFuncionesDemo;
  const formatos = window.CinePassReserva;
  const params = new URLSearchParams(location.search);
  const id = params.get('pelicula');
  const pelicula = catalogo && Object.hasOwn(catalogo.porId,id) ? catalogo.porId[id] : null;
  if (!pelicula || !proveedor || !formatos) {
    $('detalle-error').hidden = false;
    if (!catalogo || !proveedor || !formatos) { $('titulo-error').textContent = 'Catálogo no disponible'; $('mensaje-error').textContent = 'No se pudieron cargar los datos. Verifica el servidor y vuelve a intentarlo.'; }
    return;
  }
  document.title = pelicula.nombre + ' | CinePass';
  const cartel = p => p.cartel || 'img/logo-cinepass.svg';
  $('cartel-pelicula').src = cartel(pelicula);
  $('cartel-pelicula').alt = 'Cartel de ' + pelicula.nombre;
  $('titulo-pelicula').textContent = pelicula.nombre;
  $('clasificacion-pelicula').textContent = pelicula.clasificacion;
  $('duracion-pelicula').textContent = pelicula.duracion + ' min';
  $('genero-pelicula').textContent = pelicula.generoDetalle || pelicula.genero;
  $('sinopsis-pelicula').textContent = pelicula.sinopsis || 'Sinopsis próximamente.';
  if (Number.isFinite(pelicula.calificacion)) {
    $('puntaje-pelicula').textContent = pelicula.calificacion.toFixed(1);
    $('votos-pelicula').textContent = '(' + new Intl.NumberFormat('es-MX').format(pelicula.votos) + ' calificaciones DEMO)';
    $('calificacion-pelicula').hidden = false;
  }
  const imagenTrailer = crear('img'); imagenTrailer.alt = ''; imagenTrailer.src = cartel(pelicula);
  const portada=$('trailer-portada');portada.prepend(imagenTrailer);
  // Reproducir únicamente identificadores válidos de YouTube, sin HTML de terceros.
  let url=null,video=null;
  try {const u=new URL(pelicula.trailer);if(u.protocol==='https:'&&!u.username&&!u.password){url=u;const h=u.hostname; if(['youtube.com','www.youtube.com','m.youtube.com'].includes(h)&&u.pathname==='/watch')video=u.searchParams.get('v');else if(h==='youtu.be')video=u.pathname.slice(1);else if(['youtube.com','www.youtube.com','www.youtube-nocookie.com'].includes(h)&&u.pathname.startsWith('/embed/'))video=u.pathname.split('/')[2];if(!/^[A-Za-z0-9_-]{11}$/.test(video||''))video=null;}}catch(_){}
  if(url){
    const texto=portada.querySelector('.detalle-trailer-texto');texto.replaceChildren();
    if(video){
      const b=crear('button','cp-trailer-enlace','▶ Reproducir tráiler');
      b.type='button';
      b.addEventListener('click',()=>{
        const iframe=crear('iframe','cp-trailer-video');
        iframe.src='https://www.youtube-nocookie.com/embed/'+video+'?autoplay=1&playsinline=1&hl=es&cc_lang_pref=es';
        iframe.title='Tráiler de '+pelicula.nombre;
        iframe.referrerPolicy='strict-origin-when-cross-origin';
        iframe.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        iframe.allowFullscreen=true;
        portada.replaceChildren(iframe);
      });
      texto.append(b);
    }else{
      const enlace=crear('a','cp-trailer-enlace','Ver tráiler en el sitio oficial');
      enlace.href=url.href;enlace.target='_blank';enlace.rel='noopener noreferrer';texto.append(enlace);
    }
    const pie=crear('p','detalle-nota','Material promocional de sus respectivos titulares.');portada.after(pie);
    if(pelicula.fuente){const f=crear('a','cp-fuente-pelicula','Ficha oficial');f.href=pelicula.fuente;f.target='_blank';f.rel='noopener noreferrer';pie.append(' · ',f);}
  }
  const recomendaciones = catalogo.peliculas.filter(p => p.id !== id).slice(0,3);
  recomendaciones.forEach(p => {
    const articulo = crear('article','detalle-recomendada');
    const enlace = crear('a'); enlace.href = 'detalle-pelicula.html?' + new URLSearchParams({pelicula:p.id}).toString();
    const img = crear('img'); img.src = cartel(p); img.alt = 'Cartel de ' + p.nombre; img.loading = 'lazy';
    const texto = crear('div','detalle-recomendada-texto');
    texto.append(crear('h3','',p.nombre),crear('p','',p.genero + ' · ' + p.duracion + ' min'),crear('p','detalle-ver','Ver detalles →'));
    enlace.append(img,texto); articulo.append(enlace); $('recomendaciones').append(articulo);
  });
  const funciones = pelicula.estado === 'Próximamente' ? [] : proveedor.listar(pelicula.id);
  document.querySelector('.detalle-demo').textContent = window.CinePassCatalogoModo === 'demo' ? 'DATOS DE DEMOSTRACIÓN' : 'CATÁLOGO Y FUNCIONES API · PAGO SIMULADO';
  const fechas = [...new Set(funciones.map(f=>f.fechaISO))];
  let seleccion = funciones.find(f=>f.id===params.get('funcion') && (!params.has('fecha') || params.get('fecha')===f.fechaISO)) || null;
  let fecha = seleccion?.fechaISO || fechas[0] || null;
  function etiquetaFecha(iso) { const [y,m,d] = iso.split('-').map(Number); return new Intl.DateTimeFormat('es-MX',{weekday:'short',day:'numeric',month:'short'}).format(new Date(y,m-1,d,12)); }
  function actualizarResumen() {
    $('resumen-funcion').textContent = seleccion ? `${formatos.fechaLegible(seleccion.fechaISO)} · ${formatos.horaLegible(seleccion.hora)} · ${seleccion.sala} · ${formatos.dinero(pelicula.precioBoleto)} por boleto (DEMO)` : funciones.length ? 'Selecciona un horario para consultar los datos de la función.' : 'Esta película todavía no tiene funciones disponibles.';
    // Contrato para la futura pantalla: ID de película y función, nunca datos personales.
    $('seleccionar-asientos').dataset.pelicula = pelicula.id;
    $('seleccionar-asientos').dataset.funcion = seleccion ? seleccion.id : '';
    $('seleccionar-asientos').disabled = !seleccion;
    $('aviso-asientos').textContent = seleccion ? 'Consulta los asientos disponibles. El pago es simulado.' : funciones.length ? 'Selecciona una función para continuar.' : 'No es posible reservar hasta que se programe una función.';
  }
  function renderFechas() {
    $('fechas').replaceChildren();
    fechas.forEach(f => {
      const grupo = crear('div','dia'); const b = crear('button','',etiquetaFecha(f)); b.type = 'button'; b.dataset.fecha = f;
      b.setAttribute('aria-pressed',String(f===fecha));
      b.addEventListener('click',()=>{
        if (fecha === f) return;
        fecha = f; seleccion = null;
        $('fechas').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.fecha===fecha)));
        renderFunciones();
      });
      grupo.append(b); $('fechas').append(grupo);
    });
  }
  function renderFunciones() {
    $('funciones').replaceChildren();
    const disponibles = funciones.filter(f=>f.fechaISO===fecha);
    if (!disponibles.length) $('funciones').append(crear('p','detalle-nota',pelicula.estado === 'Próximamente' ? 'Próximamente en CinePass.' : 'No hay funciones disponibles para esta película.'));
    disponibles.forEach(f=>{
      const b=crear('button','sala'); b.type='button'; b.dataset.funcion=f.id; b.setAttribute('aria-pressed',String(seleccion?.id===f.id));
      const icono=crear('img','ticket'); icono.src='img/lance/ticket-outline-svgrepo-com.svg'; icono.alt='';
      const info=crear('span','funcion-info'); info.append(crear('strong','',formatos.horaLegible(f.hora)),crear('span','',f.sala)); b.append(icono,info);
      b.addEventListener('click',()=>{
        seleccion=f; $('funciones').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.funcion===f.id))); actualizarResumen();
      });
      $('funciones').append(b);
    });
    actualizarResumen();
  }
  $('seleccionar-asientos').addEventListener('click',()=>{ if(seleccion) location.assign('asientos.html?'+new URLSearchParams({pelicula:id,funcion:seleccion.id,fecha:seleccion.fechaISO})); });
  renderFechas(); renderFunciones(); $('ficha-pelicula').hidden=false;
})();

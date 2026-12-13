/* CinePass | Confirmar reservación.
   Basado en el módulo de Iván Vladimir: resumen, validaciones por campo,
   método de pago simulado y paso a Mis boletos.
   Express valida y guarda según el entorno (memoria local o Blob privado); Pages conserva el DEMO local.
*/
(async function () {
  'use strict';
  const usuario=await window.CinePassSesionLista;
  if(!window.CinePassSesion.demo&&!usuario){window.CinePassSesion.acceso();return;}
  await window.CinePassReservaLista;
  const API = window.CinePassReserva;
  const ctx = API?.leerContexto();
  const $ = id => document.getElementById(id);
  const poner = (id, valor) => { $(id).textContent = valor; };

  if (!ctx) { if(!API) $('error-contexto-mensaje').textContent='No se pudo consultar el catálogo del servidor. Vuelve a Cartelera.'; $('confirmacion-error').hidden=false; return; }
  const volver='asientos.html?'+new URLSearchParams({pelicula:ctx.pelicula.id,funcion:ctx.funcion.id,fecha:ctx.funcion.fechaISO,asientos:ctx.asientos.join(',')});
  $('volver-asientos').href=volver;
  let conflicto;
  try {const ocupados=await API.consultarOcupados(ctx.funcion.id);conflicto=ctx.asientos.some(a=>ocupados.has(a));}
  catch(error){$('confirmacion-error').hidden=false;$('error-contexto-mensaje').textContent='No se pudo consultar la disponibilidad. '+error.message;return;}
  if (conflicto) {
    $('confirmacion-error').hidden=false;
    $('error-contexto-mensaje').textContent='Uno o más asientos no están disponibles para esta función.';
    const enlace=document.createElement('a'); enlace.href=volver; enlace.textContent='Elegir otros asientos'; $('confirmacion-error').querySelector('div').append(enlace);
    return;
  }
  if(API.modoAPI){document.querySelector('#dialogo-terminos p:nth-of-type(2)').textContent='Los datos se envían a Express para validar la reservación. El nombre se conserva en la reservación; el correo y teléfono del formulario no se guardan en la reservación ni se envían notificaciones. Los boletos se asocian a tu cuenta. No uses datos personales reales.';}
  if(API.modoAPI&&usuario){$('nombre').value=usuario.nombre;$('correo').value=usuario.correo;$('nombre').readOnly=true;$('correo').readOnly=true;}
  $('confirmacion-contenido').hidden=false;
  /* ---------- Resumen ---------- */
  const peli = ctx.pelicula;
  $('resumen-poster').src = peli.cartel || 'img/logo-cinepass.svg';
  $('resumen-poster').alt = 'Cartel de ' + peli.nombre;
  poner('resumen-titulo', peli.nombre);
  poner('resumen-clasificacion', peli.clasificacion);
  poner('resumen-duracion', peli.duracion + ' min');
  poner('resumen-genero', peli.genero);
  if(Number.isFinite(peli.calificacion)){
    poner('resumen-calificacion', peli.calificacion.toFixed(1));
    poner('resumen-votos', '(' + new Intl.NumberFormat('es-MX').format(peli.votos) + ' calificaciones DEMO)');
  } else { $('resumen-calificacion').parentElement.hidden=true; }
  poner('resumen-sinopsis', peli.sinopsis);
  poner('resumen-fecha', API.fechaLegible(ctx.funcion.fechaISO));
  poner('resumen-hora', API.horaLegible(ctx.funcion.hora));
  poner('resumen-sala', ctx.funcion.sala);
  poner('resumen-asientos', ctx.asientos.length ? API.listaAsientos(ctx.asientos) : 'Sin seleccionar');
  poner('resumen-cantidad', ctx.asientos.length + (ctx.asientos.length === 1 ? ' boleto' : ' boletos'));
  poner('resumen-total', API.dinero(ctx.total));

  /* ---------- Avisos ---------- */
  let temporizador;
  function toast(texto, error) {
    if(window.CinePassExtras){window.CinePassExtras.notificar(texto,error?'error':'exito');return;}
    const t = $('toast');
    t.textContent = texto;
    t.classList.toggle('error', !!error);
    t.classList.add('visible');
    clearTimeout(temporizador);
    temporizador = setTimeout(() => t.classList.remove('visible'), 4200);
  }

  function errorCampo(id, mensaje) {
    const p = $('error-' + id);
    p.textContent = mensaje || '';
    p.hidden = !mensaje;
    const control = $(id);
    if (control) control.setAttribute('aria-invalid', String(!!mensaje));
  }

  /* ---------- Método de pago ---------- */
  const metodos = Array.from(document.querySelectorAll('[data-metodo]'));
  let metodo = 'Tarjeta';
  function elegir(boton) {
    metodo = boton.dataset.metodo;
    metodos.forEach(b => {
      const activo = b === boton;
      b.classList.toggle('seleccionado', activo);
      b.setAttribute('aria-checked', String(activo));
      b.tabIndex = activo ? 0 : -1;
    });
  }
  metodos.forEach((b, i) => {
    b.addEventListener('click', () => elegir(b));
    // Flechas para moverse entre opciones (patrón radiogroup)
    b.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const paso = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      const sig = metodos[(i + paso + metodos.length) % metodos.length];
      elegir(sig); sig.focus();
    });
  });
  elegir(metodos[0]);

  /* ---------- Términos ---------- */
  $('abrir-terminos').addEventListener('click', e => {
    e.preventDefault();
    const d = $('dialogo-terminos');
    if (typeof d.showModal === 'function') d.showModal();
  });

  ['nombre', 'correo', 'telefono'].forEach(id => $(id).addEventListener('input', () => errorCampo(id, '')));
  $('terminos').addEventListener('change', () => errorCampo('terminos', ''));

  /* ---------- Envío ---------- */
  let enviando=false;
  $('formulario-confirmacion').addEventListener('submit', async e => {
    e.preventDefault();
    if(enviando)return;
    const nombre = $('nombre').value.trim().replace(/\s+/g, ' ');
    const correo = $('correo').value.trim();
    const telefono = $('telefono').value.trim();
    const digitos = telefono.replace(/\D/g, '');
    let valido = true;
    const revisar = (id, ok, mensaje) => { errorCampo(id, ok ? '' : mensaje); if (!ok) valido = false; };

    revisar('nombre', nombre.length >= 3 && nombre.length <= 100 && nombre.split(' ').length >= 2, 'Escribe tu nombre y al menos un apellido.');
    revisar('correo', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo), 'Escribe un correo electrónico válido.');
    revisar('telefono', !telefono || digitos.length === 10 || (digitos.length === 12 && digitos.startsWith('52')),
      'El teléfono debe tener 10 dígitos (puedes anteponer +52).');
    revisar('terminos', $('terminos').checked, 'Debes aceptar los términos y condiciones.');

    if (!ctx.asientos.length) { valido = false; toast('No hay asientos seleccionados. Regresa al paso anterior.', true); }
    if (!valido) { if(ctx.asientos.length)toast('Revisa los campos señalados antes de confirmar.',true); document.querySelector('[aria-invalid="true"]')?.focus(); return; }

    if (!API.leerContexto()) { toast('La función ya no está disponible. Regresa a Cartelera.',true); return; }
    const boton=$('formulario-confirmacion').querySelector('[type=submit]');
    enviando=true;boton.disabled=true;
    try {
      const reserva=await API.crearReserva(ctx,nombre,correo,telefono,metodo,$('terminos').checked);
      const siguiente='mis-boletos.html?folio='+encodeURIComponent(reserva.folio);
      window.CinePassExtras?.siguiente('Reservación confirmada. Tu boleto de demostración está listo.',siguiente);
      location.assign(siguiente);
    } catch(error) {
      toast('No se confirmó la reservación. '+error.message+' Consulta Mis boletos o regresa a Asientos.',true);
      enviando=false;boton.disabled=false;
    }
  });
})();

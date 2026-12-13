/* CinePass | Datos y utilidades del flujo de reservación.
   Basado en el trabajo de Iván Vladimir (rama-ivan) y ajustado al diseño conceptual.

   IMPORTANTE: catálogo y programación usan API, las reservaciones todavía no.
   - Las reservaciones se guardan en sessionStorage (solo en esta pestaña).
   - La programación inicial tiene fechas relativas al día actual para que
     los filtros Activos / Próximos / Historial no muestren fechas vencidas como futuras.

   Contrato DEMO con la pantalla de Asientos (Lance):
   confirmacion.html?pelicula=sombras&funcion=demo-01&fecha=AAAA-MM-DD&asientos=D5,D6
   Nunca pasar nombre, correo ni teléfono por URL.
*/
window.CinePassReservaLista = (async function () {
  'use strict';
  if (window.CinePassCatalogoListo && !await window.CinePassCatalogoListo) return null;

  if (window.CinePassFuncionesLista && !await window.CinePassFuncionesLista) return null;

  const CLAVE_RESERVAS = 'cinepass_reservas_v3_claude';
  const CLAVE_ACTUAL = 'cinepass_reserva_actual_v3_claude';
  const HOY_DEMO = new Date();
  const proveedor = window.CinePassFuncionesDemo;
  const PELICULAS = Object.freeze(Object.fromEntries(window.CinePassCatalogo.peliculas.map(p => [p.id,Object.freeze({...p,genero:p.generoDetalle||p.genero})])));
  const FUNCIONES = proveedor.porId;

  // Reservaciones de ejemplo que se muestran la primera vez (como en el concepto).
  const SEMILLA = [
    { folio: 'CP-2026-1148', funcionId: 'demo-01', asientos: ['D5', 'D6'], cliente: 'Alex García (ejemplo)', estado: 'confirmada' },
    { folio: 'CP-2026-1097', funcionId: 'demo-02', asientos: ['F7', 'F8'], cliente: 'Alex García (ejemplo)', estado: 'confirmada' },
    { folio: 'CP-2026-0983', funcionId: 'demo-00', asientos: ['C3'], cliente: 'Alex García (ejemplo)', estado: 'usada' }
  ];

  /* ---------- Formatos ---------- */
  const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  function fechaDesdeISO(iso, hora) {
    const [y, m, d] = iso.split('-').map(Number);
    const [h, min] = (hora || '12:00').split(':').map(Number);
    return new Date(y, m - 1, d, h, min);
  }

  // "Sáb 21 Nov 2026" → { dia: 'Sáb', resto: '21 Nov 2026' }
  function partesFecha(iso) {
    const f = fechaDesdeISO(iso);
    return { dia: DIAS[f.getDay()], resto: f.getDate() + ' ' + MESES[f.getMonth()] + ' ' + f.getFullYear() };
  }
  function fechaLegible(iso) { const p = partesFecha(iso); return p.dia + ' ' + p.resto; }

  // "19:30" → "7:30 p. m."
  function horaLegible(hora) {
    const [h, m] = hora.split(':').map(Number);
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + String(m).padStart(2, '0') + (h < 12 ? ' a. m.' : ' p. m.');
  }

  function dinero(cantidad) {
    return '$' + new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 }).format(cantidad) + ' MXN';
  }

  function listaAsientos(asientos) {
    if (asientos.length <= 1) return asientos.join('');
    return asientos.slice(0, -1).join(', ') + ' y ' + asientos[asientos.length - 1];
  }

  /* ---------- Contexto de la confirmación ---------- */
  const ASIENTO_VALIDO = /^(?:[A-H](?:10|[1-9]))$/;

  // La URL nunca decide el precio ni permite mezclar una función con otra película.
  function leerFuncion(params = new URLSearchParams(location.search)) {
    const id = params.get('pelicula'), fid = params.get('funcion');
    const pelicula = Object.hasOwn(PELICULAS,id) ? PELICULAS[id] : null;
    const funcion = Object.hasOwn(FUNCIONES,fid) ? FUNCIONES[fid] : null;
    if (!pelicula || pelicula.estado === 'Próximamente' || !funcion || funcion.peliculaId !== pelicula.id || !proveedor.vigente(funcion)) return null;
    // La fecha enviada permite detectar enlaces obsoletos de los IDs históricos.
    if (params.has('fecha') && params.get('fecha') !== funcion.fechaISO) return null;
    return {pelicula,funcion,precio:pelicula.precioBoleto};
  }
  function validarAsientos(texto) {
    if (!texto) return null;
    const asientos=texto.split(',').map(s=>s.trim().toUpperCase());
    if (asientos.length>6 || new Set(asientos).size!==asientos.length || !asientos.every(s=>ASIENTO_VALIDO.test(s))) return null;
    return asientos;
  }
  function leerContexto() {
    const p=new URLSearchParams(location.search), ctx=leerFuncion(p), asientos=validarAsientos(p.get('asientos'));
    if (!ctx || !asientos) return null;
    return {...ctx,asientos,total:asientos.length*ctx.precio};
  }

  /* ---------- Almacenamiento (sessionStorage) ---------- */
  function completar(r) {
    const funcion = FUNCIONES[r.funcionId];
    return Object.assign({
      peliculaId: funcion.peliculaId,
      fechaISO: funcion.fechaISO,
      hora: funcion.hora,
      sala: funcion.sala,
      precioBoleto: (window.CinePassCatalogoDemo?.porId[funcion.peliculaId] || PELICULAS[funcion.peliculaId]).precioBoleto,
      ejemplo: true
    }, r);
  }

  function leerCrudo() {
    try {
      const valor = JSON.parse(sessionStorage.getItem(CLAVE_RESERVAS));
      return Array.isArray(valor) ? valor : null;
    } catch (_) { return null; }
  }

  function guardarLista(lista) {
    try { sessionStorage.setItem(CLAVE_RESERVAS, JSON.stringify(lista)); return true; }
    catch (error) { console.error('No se pudo guardar en sessionStorage:', error); return false; }
  }

  function obtenerReservas() {
    let lista = leerCrudo();
    if (!lista) {
      lista = SEMILLA.filter(r=>FUNCIONES[r.funcionId] && Object.hasOwn(PELICULAS,FUNCIONES[r.funcionId].peliculaId)).map(completar);
      guardarLista(lista);
    }
    return lista.filter(r => r && typeof r.folio === 'string' && Object.hasOwn(PELICULAS,r.peliculaId) && Array.isArray(r.asientos));
  }

  function guardarReserva(reserva) {
    const funcion=Object.hasOwn(FUNCIONES,reserva.funcionId)?FUNCIONES[reserva.funcionId]:null;
    if (!funcion || !PELICULAS[funcion.peliculaId] || PELICULAS[funcion.peliculaId].estado === 'Próximamente' || !proveedor.vigente(funcion) || funcion.peliculaId!==reserva.peliculaId || funcion.fechaISO!==reserva.fechaISO || funcion.hora!==reserva.hora || funcion.sala!==reserva.sala || reserva.precioBoleto!==PELICULAS[funcion.peliculaId].precioBoleto || !validarAsientos(reserva.asientos.join(',')) || choqueDeAsientos(funcion.id,reserva.asientos)) return false;
    const lista = obtenerReservas();
    lista.unshift(reserva);
    const ok = guardarLista(lista);
    if (ok) { try { sessionStorage.setItem(CLAVE_ACTUAL, reserva.folio); } catch (_) {} }
    return ok;
  }

  // Ocupación ficticia determinista por función. Los boletos de ejemplo no bloquean asientos.
  function asientosOcupados(funcionId) {
    const f=Object.hasOwn(FUNCIONES,funcionId)?FUNCIONES[funcionId]:null;
    if (!f) return new Set();
    const ocupados=new Set(['A3','A4','B6','B7','C2','C3','E5','E6','F8','G4','G5','H9']);
    obtenerReservas().forEach(r=>{
      if (!r.ejemplo && r.estado==='confirmada' && r.funcionId===f.id && r.fechaISO===f.fechaISO && r.hora===f.hora && r.sala===f.sala) r.asientos.forEach(a=>ocupados.add(a));
    });
    return ocupados;
  }
  function choqueDeAsientos(funcionId, asientos) {
    const ocupados=asientosOcupados(funcionId);
    return asientos.some(a=>ocupados.has(a));
  }

  function folioNuevo() {
    const usados = new Set(obtenerReservas().map(r => r.folio));
    let folio;
    do { folio = 'CP-DEMO-' + Math.random().toString(36).slice(2, 8).toUpperCase(); } while (usados.has(folio));
    return folio;
  }

  // activos: confirmada y la función no ha pasado · proximos: dentro de 3 días · historial: usada/cancelada/pasada
  function estadoReserva(r) {
    if (r.estado !== 'confirmada') return 'historial';
    const inicio = fechaDesdeISO(r.fechaISO, r.hora).getTime();
    const ahora = HOY_DEMO.getTime();
    if (inicio < ahora) return 'historial';
    return inicio - ahora <= 3 * 24 * 3600 * 1000 ? 'proximos' : 'activos';
  }

  /* ---------- Código QR (biblioteca qrcode-generator, MIT) ---------- */
  function textoQR(r) {
    return 'CINEPASS-DEMO|NO_VALIDO|' + r.folio + '|' + r.fechaISO + ' ' + r.hora + '|' + r.sala + '|' + r.asientos.join(',');
  }

  function qrSVG(r) {
    if (typeof window.qrcode !== 'function') return '';
    const qr = window.qrcode(0, 'M');
    qr.addData(textoQR(r));
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    return '<svg viewBox="0 0 ' + n + ' ' + n + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="Código QR del folio ' + r.folio + '"><path d="' + d + '" fill="#0b0f19"/></svg>';
  }

  function qrMatriz(r) {
    if (typeof window.qrcode !== 'function') return null;
    const qr = window.qrcode(0, 'M');
    qr.addData(textoQR(r));
    qr.make();
    return qr;
  }

  window.CinePassReserva = {
    PELICULAS, FUNCIONES, CLAVE_ACTUAL,
    leerFuncion, validarAsientos, asientosOcupados, leerContexto, obtenerReservas, guardarReserva, choqueDeAsientos, folioNuevo, estadoReserva,
    fechaLegible, partesFecha, horaLegible, dinero, listaAsientos, qrSVG, qrMatriz
  };
  return window.CinePassReserva;
})();

/* CinePass | Datos y utilidades del flujo de reservación.
   Basado en el trabajo de Iván Vladimir (rama-ivan) y ajustado al diseño conceptual.

   Express: catálogo, programación y reservaciones usan API. Pages: DEMO local.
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

  const modoAPI = window.CinePassCatalogoModo === 'api';
  const CLAVE_CLIENTE = 'cinepass_cliente_api_v1';
  let reservasAPI = [];
  const CLAVE_RESERVAS = 'cinepass_reservas_v3_claude';
  const CLAVE_ACTUAL = modoAPI ? 'cinepass_actual_api_v1' : 'cinepass_reserva_actual_v3_claude';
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
    if (modoAPI) return reservasAPI.slice();
    let lista = leerCrudo();
    if (!lista) {
      lista = SEMILLA.filter(r=>FUNCIONES[r.funcionId] && Object.hasOwn(PELICULAS,FUNCIONES[r.funcionId].peliculaId)).map(completar);
      guardarLista(lista);
    }
    return lista.filter(r => r && typeof r.folio === 'string' && Object.hasOwn(PELICULAS,r.peliculaId) && Array.isArray(r.asientos));
  }

  function guardarReserva(reserva) {
    if (modoAPI) throw new Error("En modo API usa crearReserva.");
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
    if (modoAPI) throw new Error("En modo API consulta disponibilidad en el servidor.");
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

  // API de reservaciones. La clave privada vive únicamente en esta pestaña.
  function claveCliente() {
    let clave = sessionStorage.getItem(CLAVE_CLIENTE);
    if (!/^[a-f0-9]{64}$/.test(clave || '')) {
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      clave = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
      sessionStorage.setItem(CLAVE_CLIENTE, clave);
    }
    return clave;
  }
  async function peticion(ruta, opciones = {}) {
    const respuesta = await fetch('/api/reservaciones' + ruta, {cache:'no-store', ...opciones});
    const datos = await respuesta.json().catch(() => null);
    if (!respuesta.ok) throw new Error(datos?.mensaje || 'Error HTTP ' + respuesta.status);
    if (datos === null) throw new Error('Respuesta de reservaciones no válida.');
    return datos;
  }
  async function consultarOcupados(id) {
    if (!modoAPI) return asientosOcupados(id);
    const datos = await peticion('/disponibilidad/' + encodeURIComponent(id));
    if (!Array.isArray(datos.ocupados) || datos.funcionId !== id || datos.capacidad !== 80 || !datos.ocupados.every(a=>ASIENTO_VALIDO.test(a))) throw new Error('Disponibilidad no válida.');
    return new Set(datos.ocupados);
  }
  async function cargarReservas() {
    if (!modoAPI) return obtenerReservas();
    const datos = await peticion('/mias', {headers:{'X-CinePass-Cliente':claveCliente()}});
    if (!Array.isArray(datos)) throw new Error('Lista de reservaciones no válida.');
    reservasAPI = datos;
    return obtenerReservas();
  }
  async function crearReserva(ctx, cliente, correo, telefono, metodo, terminos) {
    if (!modoAPI) {
      const r = {folio:folioNuevo(),peliculaId:ctx.pelicula.id,funcionId:ctx.funcion.id,fechaISO:ctx.funcion.fechaISO,hora:ctx.funcion.hora,sala:ctx.funcion.sala,asientos:ctx.asientos.slice(),precioBoleto:ctx.precio,cliente,correo,telefono,metodo,estado:'confirmada',creadaEn:new Date().toISOString(),ejemplo:false};
      if (!guardarReserva(r)) throw new Error('No se pudo guardar la reservación DEMO.');
      return r;
    }
    const r = await peticion('',{method:'POST',headers:{'Content-Type':'application/json','X-CinePass-Cliente':claveCliente()},body:JSON.stringify({peliculaId:ctx.pelicula.id,funcionId:ctx.funcion.id,fechaISO:ctx.funcion.fechaISO,asientos:ctx.asientos,precioBoleto:ctx.precio,cliente,correo,telefono,metodo,terminos})});
    if (typeof r.folio !== 'string') throw new Error('Respuesta sin folio. Consulta Mis boletos antes de volver a intentar.');
    try {sessionStorage.setItem(CLAVE_ACTUAL,r.folio);} catch (_) {}
    return r;
  }
  async function consultarAdmin(clave) {
    const datos=await peticion('',{headers:{'X-CinePass-Admin':clave}});
    if(!Array.isArray(datos))throw new Error('Lista administrativa no válida.');
    return datos;
  }
  function cancelarAdmin(folio,clave) {
    return peticion('/'+encodeURIComponent(folio)+'/cancelacion',{method:'PUT',headers:{'X-CinePass-Admin':clave}});
  }

  // activos: confirmada y la función no ha pasado · proximos: dentro de 3 días · historial: usada/cancelada/pasada
  function estadoReserva(r) {
    if (r.estado !== 'confirmada' || !proveedor.vigente(r)) return 'historial';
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
    PELICULAS, FUNCIONES, CLAVE_ACTUAL, modoAPI, consultarOcupados, cargarReservas, crearReserva, consultarAdmin, cancelarAdmin,
    leerFuncion, validarAsientos, asientosOcupados, leerContexto, obtenerReservas, guardarReserva, choqueDeAsientos, folioNuevo, estadoReserva,
    fechaLegible, partesFecha, horaLegible, dinero, listaAsientos, qrSVG, qrMatriz
  };
  return window.CinePassReserva;
})();

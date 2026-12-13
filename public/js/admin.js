/* CinePass | Panel de Jorge, integrado por Robert. Catálogo, programación y reservaciones mediante API REST; Pages DEMO. */
(async function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const catalogo = await window.CinePassCatalogoListo;
  await window.CinePassReservaLista;
  const proveedor = window.CinePassFuncionesDemo;
  const reserva = window.CinePassReserva;
  if (!catalogo || !proveedor || !reserva) {
    $('admin-contador').textContent = 'No se pudieron cargar los datos. Recarga la página con Express funcionando.';
    $('admin-aviso-api').textContent='No hay conexión con el catálogo o la programación.';
    return;
  }
  const vistaEstatica = location.protocol === 'file:' || location.hostname.endsWith('.github.io');
  let peliculas = [...catalogo.peliculas];
  let apiLista = false, ocupado = false, idEdicion = null;
  let funciones = Object.values(proveedor.porId);
  let salas = [...new Set(funciones.map(f=>f.sala))].sort((a,b)=>a.localeCompare(b,'es',{numeric:true})).map(nombre=>({id:nombre,nombre,capacidad:80}));
  let idRegistro=null;
  // Los ejemplos locales se usan solo en GitHub Pages.
  let reservaciones = vistaEstatica ? reserva.obtenerReservas() : [];
  let claveAdmin="", reservasListas=vistaEstatica, errorReservas="";
  let modulo = 'peliculas', pagina = 1;
  let orden = {col:null,dir:1};
  const porPagina = 6;
  const modulos = {
    peliculas: { titulo:'Películas', descripcion:'Consulta y gestiona el catálogo de películas del servidor.', buscar:'Buscar película...', columnas:['Título','Género','Duración','Estado','Acciones'] },
    funciones: { titulo:'Funciones', descripcion:'Consulta y programa funciones del cine.', buscar:'Buscar película, fecha o sala...', columnas:['Película','Fecha','Horario','Sala','Precio por boleto','Acciones'] },
    salas: { titulo:'Salas', descripcion:'Administra salas con el mapa de 80 butacas (A1–H10).', buscar:'Buscar sala...', columnas:['Sala','Capacidad','Funciones próximas','Acciones'] },
    reservaciones: { titulo:'Reservaciones', descripcion:vistaEstatica?'Registros DEMO de esta pestaña.':'Consulta y cancela reservaciones del servidor.', buscar:'Buscar folio, película o estado...', columnas:['Folio','Película','Función','Asientos','Estado','Importe DEMO',...(vistaEstatica?[]:['Acciones'])] }
  };
  const crear = (tag, clase, texto) => { const e = document.createElement(tag); if(clase)e.className=clase; if(texto!==undefined)e.textContent=texto; return e; };
  const normalizar = s => String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const nombre = id => peliculas.find(p=>p.id===id)?.nombre || catalogo.porId[id]?.nombre || 'Película desconocida';
  const fecha = r => reserva.fechaLegible(r.fechaISO)+' · '+reserva.horaLegible(r.hora);
  const importe = r => Number.isFinite(r.total)?r.total:r.asientos.length*Number(r.precioBoleto||0);
  const estado = r => ({confirmada:'Confirmada',usada:'Usada',cancelada:'Cancelada'})[r.estado]||'Sin estado';
  const textoEstado = r => estado(r)+(r.ejemplo?' · Ejemplo':' · DEMO');
  function actualizarEstadisticas() {
    $('stat-peliculas').textContent = apiLista || vistaEstatica ? peliculas.length : '—';
    $('stat-funciones').textContent = funciones.filter(proveedor.vigente).length;
    $('stat-reservaciones').textContent = reservasListas?reservaciones.length:'—';
    $('stat-ingresos').textContent = !reservasListas?'—':reserva.dinero(reservaciones.filter(r=>['confirmada','usada'].includes(r.estado)).reduce((s,r)=>s+importe(r),0));
  }
  function datos() {
    if(modulo==='peliculas')return peliculas;
    if(modulo==='funciones')return funciones.slice().sort((a,b)=>(a.fechaISO+a.hora).localeCompare(b.fechaISO+b.hora));
    if(modulo==='salas')return salas.map(s=>({...s,sala:s.nombre,cantidad:funciones.filter(f=>(f.salaId===s.id||vistaEstatica&&f.sala===s.nombre)&&proveedor.vigente(f)).length}));
    return reservaciones;
  }
  function valores(r) {
    if(modulo==='peliculas')return [r.nombre,r.generoDetalle||r.genero,r.duracion,r.clasificacion,r.estado||'En cartelera'];
    if(modulo==='funciones')return [nombre(r.peliculaId),r.fechaISO,fecha(r),r.sala];
    if(modulo==='salas')return [r.sala];
    return [r.folio,r.peliculaNombre||nombre(r.peliculaId),fecha(r),r.sala,r.asientos.join(' '),textoEstado(r)];
  }
  function celda(tr,valor) { const td=crear('td'); if(valor instanceof Node)td.append(valor);else td.textContent=valor;tr.append(td);return td; }
  function etiqueta(texto,neutra=false) { return crear('span','admin-estado'+(neutra?' admin-estado-neutro':''),texto); }
  function mensaje(texto,error=false) { const e=$('admin-mensaje');e.textContent=texto;e.hidden=false;e.classList.toggle('error',error); }
  const panelAcceso=crear('form','admin-formulario');
  const campoAcceso=crear('div','admin-campo admin-campo-completo');
  const etiquetaAcceso=crear('label','','Clave administrativa de reservaciones');etiquetaAcceso.htmlFor='admin-clave-reservaciones';
  const entradaClave=crear('input');entradaClave.id=etiquetaAcceso.htmlFor;entradaClave.type='password';entradaClave.autocomplete='off';entradaClave.required=true;
  const botonAcceso=crear('button','admin-boton admin-boton-neutro','Consultar reservaciones');botonAcceso.type='submit';
  const botonSalir=crear('button','admin-boton admin-boton-neutro','Cerrar acceso');botonSalir.type='button';botonSalir.hidden=true;
  const avisoAcceso=crear('p','admin-ayuda');avisoAcceso.setAttribute('role','status');
  campoAcceso.append(etiquetaAcceso,entradaClave,botonAcceso,botonSalir,avisoAcceso);panelAcceso.append(campoAcceso);
  if(!vistaEstatica)$('admin-aviso-api').after(panelAcceso);
  panelAcceso.addEventListener('submit',async e=>{
    e.preventDefault();if(ocupado||!entradaClave.value)return;
    claveAdmin=entradaClave.value;entradaClave.value='';ocupado=true;repintar();
    try{await consultarReservaciones();}
    catch(error){claveAdmin='';errorReservas=error.message;}
    finally{ocupado=false;repintar();}
  });
  botonSalir.addEventListener('click',()=>{if(ocupado)return;claveAdmin='';reservasListas=false;reservaciones=[];errorReservas='';repintar();});
  async function consultarReservaciones(){
    if(vistaEstatica){reservaciones=reserva.obtenerReservas();reservasListas=true;return;}
    if(!claveAdmin){reservasListas=false;reservaciones=[];return;}
    try{reservaciones=await reserva.consultarAdmin(claveAdmin);reservasListas=true;errorReservas='';}
    catch(error){reservasListas=false;reservaciones=[];errorReservas=error.message;throw error;}
  }
  function sincronizarControles() {
    const bloqueado = ocupado || !apiLista;
    $('admin-formulario').querySelectorAll('input,select,button').forEach(c=>c.disabled=bloqueado);
    $('admin-edicion').querySelectorAll('input,select,button').forEach(c=>c.disabled=bloqueado);
    $('admin-recargar').hidden=vistaEstatica;
    $('admin-recargar').disabled=ocupado;
    document.querySelectorAll('[data-modulo],#admin-ver-todas').forEach(b=>b.disabled=ocupado);
    $('admin-guardar').textContent=idEdicion?'Guardar cambios':'Guardar película';
    entradaClave.disabled=ocupado;botonAcceso.disabled=ocupado;botonSalir.disabled=ocupado;botonSalir.hidden=!claveAdmin;avisoAcceso.textContent=errorReservas||(reservasListas?'Acceso habilitado.':'Introduce la clave configurada en Express para consultar y cancelar.');
  }
  async function peticion(metodo, id='', datos, recurso='peliculas') {
    const opciones={method:metodo,cache:'no-store'};
    if(datos!==undefined){opciones.headers={'Content-Type':'application/json'};opciones.body=JSON.stringify(datos);}
    const respuesta=await fetch('/api/'+recurso+(id?'/'+encodeURIComponent(id):''),opciones);
    const cuerpo=await respuesta.json().catch(()=>null);
    if(!respuesta.ok)throw new Error([cuerpo?.mensaje||'Error HTTP '+respuesta.status,...(Array.isArray(cuerpo?.errores)?cuerpo.errores:[])].join(' '));
    if(cuerpo===null)throw new Error('El servidor no devolvió JSON válido.');
    return cuerpo;
  }
  function estadoConexion() {
    $('admin-aviso-api').textContent=vistaEstatica?'GitHub Pages: datos DEMO de solo lectura.':apiLista?'Películas, salas y funciones conectadas a Express. Reservaciones con acceso por clave. Datos en memoria; sin cobros reales.':ocupado?'Consultando la API…':'API no disponible. Verifica Express y actualiza los datos.';
    $('admin-form-ayuda').textContent=modulo==='reservaciones'?(vistaEstatica?'Consulta de reservaciones DEMO.':'Puedes cancelar una reservación confirmada de una función vigente.'):apiLista?'Los cambios se guardan en memoria hasta reiniciar el servidor.':'Vista de solo lectura.';
  }
  function repintar(){actualizarEstadisticas();recientes();render();sincronizarControles();estadoConexion();}
  async function consultarTodo(){
    const listas=await Promise.all(['peliculas','salas','funciones'].map(r=>peticion('GET','',undefined,r)));
    if(listas.some(x=>!Array.isArray(x)))throw new Error('Respuesta de API no válida.');
    [peliculas,salas,funciones]=listas;apiLista=true;
    try{await consultarReservaciones();}catch(error){errorReservas=error.message;}
  }
  async function cargarPeliculas(){
    if(vistaEstatica||ocupado)return;
    ocupado=true;repintar();
    try{await consultarTodo();prepararPanel();}
    catch(error){apiLista=false;mensaje('No se pudo actualizar la información. '+error.message,true);}
    finally{ocupado=false;repintar();}
  }
  function limpiar() {
    idEdicion=null;
    $('admin-formulario').reset();$('titulo-agregar').textContent='Agregar película';
    sincronizarControles();
    $('admin-formulario').querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));$('admin-mensaje').hidden=true;
  }
  function editar(p) {
    if(!apiLista||ocupado)return;
    limpiar();idEdicion=p.id;$('titulo-agregar').textContent='Editar película';
    $('pelicula-titulo').value=p.nombre;$('pelicula-genero').value=p.genero;
    $('pelicula-duracion').value=p.duracion;$('pelicula-clasificacion').value=p.clasificacion;
    $('pelicula-estreno').value=p.estreno||'';$('pelicula-precio').value=p.precioBoleto;
    $('pelicula-estado').value=p.estado||'En cartelera';$('pelicula-sinopsis').value=p.sinopsis||'';
    sincronizarControles();mensaje('Editando '+p.nombre+'. El identificador se conservará.');
    $('pelicula-titulo').focus();
  }
  const nombresModulo={funciones:'función',salas:'sala'};
  function campoEdicion(id,label,tipo,valor,opciones=null,soloLectura=false) {
    const wrap=crear('div','admin-campo');const lab=crear('label','',label);lab.htmlFor='edicion-'+id;
    const control=crear(opciones?'select':'input');control.id=lab.htmlFor;control.name=id;
    if(opciones){const vacio=crear('option','','Selecciona…');vacio.value='';control.append(vacio);opciones.forEach(([v,t])=>{const opt=crear('option','',t);opt.value=v;control.append(opt);});}else control.type=tipo;
    control.value=valor??'';control.required=!soloLectura;control.readOnly=soloLectura;
    if(tipo==='text')control.maxLength=100;
    wrap.append(lab,control);$('admin-edicion-campos').append(wrap);return control;
  }
  function prepararPanel(r=null) {
    $('admin-mensaje').hidden=true;idRegistro=r?.id||null;
    $('admin-edicion-campos').replaceChildren();$('admin-formulario').hidden=modulo!=='peliculas';
    $('admin-edicion').hidden=modulo==='peliculas'||modulo==='reservaciones';$('admin-edicion-vacio').hidden=modulo!=='reservaciones';
    $('titulo-agregar').textContent=modulo==='reservaciones'?(vistaEstatica?'Reservaciones (consulta)':'Reservaciones (cancelación)'):modulo==='peliculas'?'Agregar película':(r?'Editar ':'Agregar ')+nombresModulo[modulo];
    if(modulo==='peliculas')limpiar();
    if(modulo==='funciones'){
      campoEdicion('pelicula','Película','',r?.peliculaId,peliculas.filter(p=>p.estado!=='Próximamente').map(p=>[p.id,p.nombre]));
      campoEdicion('sala','Sala','',r?.salaId,salas.map(s=>[s.id,s.nombre]));
      campoEdicion('fecha','Fecha','date',r?.fechaISO);campoEdicion('hora','Horario','time',r?.hora);
    }else if(modulo==='salas'){
      campoEdicion('nombre','Nombre de sala','text',r?.nombre);
      campoEdicion('capacidad','Capacidad (mapa fijo)','number','80',null,true);
    }
    $('admin-edicion').querySelector('[type=submit]').textContent=r?'Guardar cambios':'Guardar '+(nombresModulo[modulo]||'');
    $('admin-edicion-vacio').textContent=vistaEstatica?'Las reservaciones DEMO son de solo consulta.':'Utiliza Cancelar en la fila de la reservación; no se editan los boletos.';
    sincronizarControles();estadoConexion();
  }
  function tieneReserva(r){return modulo==='funciones'&&reservaciones.some(b=>b.funcionId===r.id&&b.estado!=='cancelada');}
  function editarRegistro(r){if(!apiLista||ocupado)return;if(tieneReserva(r)){mensaje('La función tiene reservaciones asociadas. No se permite cambiarla.',true);return;}prepararPanel(r);$('admin-edicion').querySelector('input:not([readonly]),select')?.focus();}
  async function eliminarRegistro(r){
    if(!apiLista||ocupado)return;if(tieneReserva(r)){mensaje('La función tiene reservaciones asociadas.',true);return;}
    if(!window.confirm('¿Eliminar este registro?'))return;
    const recurso=modulo;ocupado=true;repintar();
    try{await peticion('DELETE',r.id,undefined,recurso);await consultarTodo();prepararPanel();mensaje('Registro eliminado correctamente.');}
    catch(error){mensaje('No se confirmó la operación. '+error.message,true);}
    finally{ocupado=false;repintar();}
  }
  function accionRegistro(tr,r){
    const acciones=crear('div','admin-acciones');for(const [clase,texto,fn] of [['editar','✎ Editar',editarRegistro],['eliminar','Eliminar',eliminarRegistro]]){const b=crear('button','admin-boton admin-boton-'+clase,texto);b.type='button';b.disabled=ocupado||!apiLista;b.addEventListener('click',()=>fn(r));acciones.append(b);}celda(tr,acciones);
  }
  async function cancelarReserva(r){
    if(vistaEstatica||!reservasListas||ocupado||!claveAdmin||r.estado!=='confirmada'||!proveedor.vigente(r))return;
    if(!window.confirm('¿Cancelar la reservación '+r.folio+' y liberar sus asientos?'))return;
    ocupado=true;repintar();
    try{await reserva.cancelarAdmin(r.folio,claveAdmin);await consultarReservaciones();mensaje('Reservación cancelada. Asientos liberados.');}
    catch(error){mensaje('No se pudo confirmar la cancelación. '+error.message,true);}
    finally{ocupado=false;repintar();}
  }
  const comparador = new Intl.Collator('es',{numeric:true,sensitivity:'base'});
  const clavesOrden=[p=>p.nombre,p=>p.generoDetalle||p.genero,p=>Number(p.duracion),p=>p.estado||'En cartelera'];
  function ordenar(col) { orden={col,dir:orden.col===col?-orden.dir:1};pagina=1;render();$('admin-cabecera-tabla').querySelector(`[data-orden="${col}"]`)?.focus(); }
  function fila(r) {
    const tr=crear('tr');
    if(modulo==='peliculas') {
      const ficha=crear('div','admin-tabla-poster');const img=crear('img');img.src=r.cartel||'img/logo-cinepass.svg';img.alt='';img.loading='lazy';ficha.append(img,crear('span','',r.nombre));celda(tr,ficha);
      celda(tr,r.generoDetalle||r.genero);celda(tr,r.duracion+' min');celda(tr,etiqueta(r.estado||'En cartelera',r.estado==='Próximamente'));
      const acciones=crear('div','admin-acciones');
      const botonEditar=crear('button','admin-boton admin-boton-editar','✎ Editar');botonEditar.type='button';botonEditar.setAttribute('aria-label','Editar '+r.nombre);botonEditar.disabled=ocupado||!apiLista;botonEditar.addEventListener('click',()=>editar(r));
      const botonEliminar=crear('button','admin-boton admin-boton-eliminar','Eliminar');botonEliminar.type='button';botonEliminar.setAttribute('aria-label','Eliminar '+r.nombre);botonEliminar.disabled=ocupado||!apiLista;botonEliminar.addEventListener('click',()=>eliminarPelicula(r));
      acciones.append(botonEditar,botonEliminar);celda(tr,acciones);
    } else if(modulo==='funciones') {
      [nombre(r.peliculaId),reserva.fechaLegible(r.fechaISO),reserva.horaLegible(r.hora),r.sala,reserva.dinero((peliculas.find(p=>p.id===r.peliculaId)||catalogo.porId[r.peliculaId])?.precioBoleto||0)].forEach(v=>celda(tr,v));accionRegistro(tr,r);
    } else if(modulo==='salas') {
      [r.sala,r.capacidad+' butacas',r.cantidad].forEach(v=>celda(tr,v));accionRegistro(tr,r);
    } else {
      [r.folio,r.peliculaNombre||nombre(r.peliculaId),fecha(r)+' · '+r.sala,r.asientos.join(', ')].forEach(v=>celda(tr,v));celda(tr,etiqueta(textoEstado(r),r.estado!=='confirmada'));celda(tr,reserva.dinero(importe(r)));
      if(!vistaEstatica){const b=crear('button','admin-boton admin-boton-eliminar','Cancelar');b.type='button';b.disabled=ocupado||!reservasListas||r.estado!=='confirmada'||!proveedor.vigente(r);b.addEventListener('click',()=>cancelarReserva(r));celda(tr,b);}
    }
    return tr;
  }
  function render() {
    const cfg=modulos[modulo];const q=normalizar($('buscar-admin').value);
    const lista=datos();const filtrados=lista.filter(r=>normalizar(valores(r).join(' ')).includes(q));
    if(modulo==='peliculas' && orden.col!==null){const clave=clavesOrden[orden.col];filtrados.sort((a,b)=>orden.dir*(orden.col===2?clave(a)-clave(b):comparador.compare(clave(a),clave(b)))||comparador.compare(a.nombre,b.nombre));}
    const paginas=Math.max(1,Math.ceil(filtrados.length/porPagina));pagina=Math.min(Math.max(1,pagina),paginas);
    const inicio=(pagina-1)*porPagina;const visibles=filtrados.slice(inicio,inicio+porPagina);
    const cabecera=crear('tr');cfg.columnas.forEach((c,i)=>{const th=crear('th','',c);th.scope='col';if(modulo==='peliculas'&&i<4){th.textContent='';th.setAttribute('aria-sort',orden.col===i?(orden.dir===1?'ascending':'descending'):'none');const b=crear('button','admin-orden',c);b.type='button';b.dataset.orden=i;b.setAttribute('aria-label','Ordenar por '+c+(orden.col===i?(orden.dir===1?', actualmente ascendente':', actualmente descendente'):''));const indicador=crear('span','admin-orden-icono',orden.col===i?(orden.dir===1?'↑':'↓'):'↕');indicador.setAttribute('aria-hidden','true');b.append(indicador);b.addEventListener('click',()=>ordenar(i));th.append(b);}cabecera.append(th);});$('admin-cabecera-tabla').replaceChildren(cabecera);
    $('admin-caption').textContent=cfg.titulo+(!vistaEstatica&&(modulo==='reservaciones'?reservasListas:apiLista)?' API':' DEMO');$('admin-filas').replaceChildren(...visibles.map(fila));
    if(!visibles.length){const tr=crear('tr');const td=crear('td','admin-vacio',modulo==='reservaciones'&&!reservasListas?'Introduce la clave administrativa para consultar reservaciones.':modulo!=='reservaciones'&&!apiLista&&!vistaEstatica?(ocupado?'Cargando datos…':'No se pudo consultar la API.'):'No hay registros que coincidan con la búsqueda.');td.colSpan=cfg.columnas.length;tr.append(td);$('admin-filas').append(tr);}
    $('admin-contador').textContent=visibles.length?`Mostrando ${inicio+1}–${inicio+visibles.length} de ${filtrados.length} registros${q?' (filtrados de '+lista.length+')':''}`:`Mostrando 0 de ${lista.length} registros`;
    $('admin-pagina').textContent=pagina+' / '+paginas;$('admin-anterior').disabled=pagina<=1;$('admin-siguiente').disabled=pagina>=paginas;
  }
  function cambiarModulo(m) {
    if(ocupado||!Object.hasOwn(modulos,m))return;modulo=m;pagina=1;orden={col:null,dir:1};$('buscar-admin').value='';prepararPanel();
    const cfg=modulos[m];$('titulo-peliculas').textContent=cfg.titulo;$('admin-descripcion').textContent=cfg.descripcion;$('buscar-admin').placeholder=cfg.buscar;
    document.querySelectorAll('[data-modulo]').forEach(b=>{const activo=b.dataset.modulo===m;b.classList.toggle('activa',activo);b.setAttribute('aria-pressed',String(activo));});render();
  }
  function recientes() {
    const lista=$('admin-recientes');lista.replaceChildren();
    for(const r of reservaciones.slice(0,4)) {
      const tr=crear('tr');
      const folio=crear('span','admin-reciente-folio',r.folio);const primera=celda(tr,folio);
      if(r.ejemplo)primera.append(crear('small','admin-reciente-meta','Ejemplo'));
      celda(tr,r.peliculaNombre||nombre(r.peliculaId));
      const info=celda(tr,crear('span','admin-reciente-fecha',reserva.fechaLegible(r.fechaISO)));info.append(crear('span','admin-reciente-hora',reserva.horaLegible(r.hora)),crear('small','admin-reciente-meta',estado(r)));
      celda(tr,crear('span','admin-reciente-boletos',r.asientos.length+(r.asientos.length===1?' boleto':' boletos')));
      lista.append(tr);
    }
    if(!lista.children.length){const tr=crear('tr');const td=celda(tr,!reservasListas?'Consulta reservaciones con la clave administrativa.':'No hay reservaciones.');td.colSpan=4;td.className='admin-vacio';lista.append(tr);}
  }
  document.querySelectorAll('[data-modulo]').forEach(b=>b.addEventListener('click',()=>cambiarModulo(b.dataset.modulo)));
  $('buscar-admin').addEventListener('input',()=>{pagina=1;render();});
  $('admin-anterior').addEventListener('click',()=>{pagina--;render();});$('admin-siguiente').addEventListener('click',()=>{pagina++;render();});
  $('admin-ver-todas').addEventListener('click',()=>{cambiarModulo('reservaciones');$('buscar-admin').focus();});
  $('admin-limpiar').addEventListener('click',limpiar);
  $('admin-cancelar-edicion').addEventListener('click',()=>prepararPanel());
  $('admin-edicion').addEventListener('submit',async e=>{
    e.preventDefault();if(!apiLista||ocupado||!['salas','funciones'].includes(modulo))return;
    const campos=[...e.currentTarget.querySelectorAll('input:not([readonly]),select')];const errores=campos.filter(c=>!c.value.trim()||!c.validity.valid);
    campos.forEach(c=>c.setAttribute('aria-invalid',String(errores.includes(c))));if(errores.length){mensaje('Completa los campos obligatorios.',true);errores[0].focus();return;}
    const recurso=modulo,id=idRegistro;
    const datos=recurso==='salas'?{nombre:$('edicion-nombre').value.trim(),capacidad:80}:{peliculaId:$('edicion-pelicula').value,salaId:$('edicion-sala').value,fechaISO:$('edicion-fecha').value,hora:$('edicion-hora').value};
    ocupado=true;repintar();try{await peticion(id?'PUT':'POST',id||'',datos,recurso);await consultarTodo();prepararPanel();$('buscar-admin').value='';mensaje(id?'Registro actualizado correctamente.':'Registro agregado correctamente.');}
    catch(error){mensaje('No se confirmó el guardado. '+error.message,true);}finally{ocupado=false;repintar();}
  });
  async function eliminarPelicula(p){
    if(!apiLista||ocupado)return;
    if(reservaciones.some(r=>r.peliculaId===p.id)){mensaje('La película tiene boletos asociados.',true);return;}
    if(!window.confirm('¿Eliminar «'+p.nombre+'» del catálogo?'))return;
    ocupado=true;repintar();
    try{await peticion('DELETE',p.id);peliculas=peliculas.filter(x=>x.id!==p.id);if(idEdicion===p.id)limpiar();mensaje('Película eliminada correctamente.');}
    catch(error){mensaje('No se confirmó la eliminación. '+error.message,true);}
    finally{ocupado=false;repintar();}
  }
  $('admin-formulario').addEventListener('submit',async e=>{
    e.preventDefault();if(!apiLista||ocupado)return;
    const form=e.currentTarget;
    const campos=[...form.querySelectorAll('input,select')];
    const errores=campos.filter(c=>(c.required&&!c.value.trim())||!c.validity.valid);
    campos.forEach(c=>c.setAttribute('aria-invalid',String(errores.includes(c))));
    if(errores.length){mensaje('Completa los campos obligatorios con valores válidos. Revisa duración y precio.',true);errores[0].focus();return;}
    const datos={nombre:$('pelicula-titulo').value.trim(),genero:$('pelicula-genero').value.trim(),duracion:Number($('pelicula-duracion').value),clasificacion:$('pelicula-clasificacion').value,precioBoleto:Number($('pelicula-precio').value),estado:$('pelicula-estado').value,estreno:$('pelicula-estreno').value||null,sinopsis:$('pelicula-sinopsis').value.trim()};
    const id=idEdicion;ocupado=true;repintar();
    try{const p=await peticion(id?'PUT':'POST',id||'',datos);if(!p.id)throw new Error('Respuesta sin identificador.');if(id)peliculas=peliculas.map(x=>x.id===id?p:x);else peliculas.push(p);limpiar();$('buscar-admin').value='';if(!id){orden={col:null,dir:1};pagina=Math.ceil(peliculas.length/porPagina);}mensaje(id?'Película actualizada correctamente.':'Película agregada correctamente.');}
    catch(error){mensaje('No se confirmó el guardado. '+error.message,true);}
    finally{ocupado=false;repintar();}
  });
  $('admin-recargar').addEventListener('click',cargarPeliculas);
  // Al regresar desde otra página de la misma pestaña, reflejar cambios de la sesión.
  window.addEventListener('pageshow',async()=>{if(ocupado)return;try{await consultarReservaciones();}catch(_){}repintar();});
  if(!vistaEstatica){document.querySelector('.admin-stat-reservaciones .admin-stat-cambio').textContent='Registros del servidor';const recientesInfo=$('admin-recientes').closest('table').parentElement.previousElementSibling;if(recientesInfo)recientesInfo.textContent='Reservaciones recientes del servidor (acceso por clave).';}
  prepararPanel();
  repintar();
  cargarPeliculas();
})();

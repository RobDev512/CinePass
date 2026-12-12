/* CinePass | Panel de Jorge, integrado por Robert. Películas mediante API REST; otros módulos DEMO. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const catalogo = window.CinePassCatalogo;
  const proveedor = window.CinePassFuncionesDemo;
  const reserva = window.CinePassReserva;
  if (!catalogo || !proveedor || !reserva) {
    $('admin-contador').textContent = 'No se pudieron cargar los datos de demostración.';
    return;
  }
  const vistaEstatica = location.protocol === 'file:' || location.hostname.endsWith('.github.io');
  let peliculas = vistaEstatica ? [...catalogo.peliculas] : [];
  let apiLista = false, ocupado = false, idEdicion = null;
  const funciones = catalogo.peliculas.flatMap(p => proveedor.listar(p.id)).sort((a,b) => (a.fechaISO+a.hora).localeCompare(b.fechaISO+b.hora));
  const salas = [...new Set(Object.values(proveedor.porId).map(f=>f.sala))].sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
  // obtenerReservas reutiliza las reservas y ejemplos de Iván, en esta misma pestaña.
  let reservaciones = reserva.obtenerReservas();
  let modulo = 'peliculas', pagina = 1;
  let orden = {col:null,dir:1};
  const porPagina = 6;
  const modulos = {
    peliculas: { titulo:'Películas', descripcion:'Consulta y gestiona el catálogo de películas del servidor.', buscar:'Buscar película...', columnas:['Título','Género','Duración','Estado','Acciones'] },
    funciones: { titulo:'Funciones', descripcion:'Consulta fechas, horarios y salas disponibles de ejemplo.', buscar:'Buscar película, fecha o sala...', columnas:['Película','Fecha','Horario','Sala','Precio DEMO','Acciones'] },
    salas: { titulo:'Salas', descripcion:'Salas derivadas de las funciones DEMO. El mapa de referencia tiene 80 butacas.', buscar:'Buscar sala...', columnas:['Sala','Mapa DEMO','Funciones próximas','Acciones'] },
    reservaciones: { titulo:'Reservaciones', descripcion:'Registros de esta pestaña, incluidos los ejemplos iniciales.', buscar:'Buscar folio, película o estado...', columnas:['Folio','Película','Función','Asientos','Estado','Importe DEMO','Acciones'] }
  };
  const crear = (tag, clase, texto) => { const e = document.createElement(tag); if(clase)e.className=clase; if(texto!==undefined)e.textContent=texto; return e; };
  const normalizar = s => String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const nombre = id => peliculas.find(p=>p.id===id)?.nombre || catalogo.porId[id]?.nombre || 'Película desconocida';
  const fecha = r => reserva.fechaLegible(r.fechaISO)+' · '+reserva.horaLegible(r.hora);
  const importe = r => r.asientos.length*Number(r.precioBoleto||0);
  const estado = r => ({confirmada:'Confirmada',usada:'Usada',cancelada:'Cancelada'})[r.estado]||'Sin estado';
  const textoEstado = r => estado(r)+(r.ejemplo?' · Ejemplo':' · DEMO');
  function actualizarEstadisticas() {
    $('stat-peliculas').textContent = apiLista || vistaEstatica ? peliculas.length : '—';
    $('stat-funciones').textContent = funciones.length;
    $('stat-reservaciones').textContent = reservaciones.length;
    $('stat-ingresos').textContent = reserva.dinero(reservaciones.filter(r=>['confirmada','usada'].includes(r.estado)).reduce((s,r)=>s+importe(r),0));
  }
  function datos() {
    if(modulo==='peliculas')return peliculas;
    if(modulo==='funciones')return funciones;
    if(modulo==='salas')return salas.map(sala=>({sala,cantidad:funciones.filter(f=>f.sala===sala).length}));
    return reservaciones;
  }
  function valores(r) {
    if(modulo==='peliculas')return [r.nombre,r.generoDetalle||r.genero,r.duracion,r.clasificacion,r.estado||'En cartelera'];
    if(modulo==='funciones')return [nombre(r.peliculaId),r.fechaISO,fecha(r),r.sala];
    if(modulo==='salas')return [r.sala];
    return [r.folio,nombre(r.peliculaId),fecha(r),r.sala,r.asientos.join(' '),textoEstado(r)];
  }
  function celda(tr,valor) { const td=crear('td'); if(valor instanceof Node)td.append(valor);else td.textContent=valor;tr.append(td);return td; }
  function etiqueta(texto,neutra=false) { return crear('span','admin-estado'+(neutra?' admin-estado-neutro':''),texto); }
  function mensaje(texto,error=false) { const e=$('admin-mensaje');e.textContent=texto;e.hidden=false;e.classList.toggle('error',error); }
  function sincronizarControles() {
    const bloqueado = ocupado || !apiLista;
    $('admin-formulario').querySelectorAll('input,select,button').forEach(c=>c.disabled=bloqueado);
    $('admin-recargar').hidden=vistaEstatica||modulo!=='peliculas';
    $('admin-recargar').disabled=ocupado;
    document.querySelectorAll('[data-modulo],#admin-ver-todas').forEach(b=>b.disabled=ocupado);
    $('admin-guardar').textContent=idEdicion?'Guardar cambios':'Guardar película';
  }
  async function peticion(metodo, id='', datos) {
    const opciones={method:metodo,cache:'no-store'};
    if(datos!==undefined){opciones.headers={'Content-Type':'application/json'};opciones.body=JSON.stringify(datos);}
    const respuesta=await fetch('/api/peliculas'+(id?'/'+encodeURIComponent(id):''),opciones);
    const cuerpo=await respuesta.json().catch(()=>null);
    if(!respuesta.ok)throw new Error([cuerpo?.mensaje||'Error HTTP '+respuesta.status,...(Array.isArray(cuerpo?.errores)?cuerpo.errores:[])].join(' '));
    if(cuerpo===null)throw new Error('El servidor no devolvió JSON válido.');
    return cuerpo;
  }
  function estadoConexion() {
    $('admin-aviso-api').textContent=vistaEstatica?'Vista estática de GitHub Pages: catálogo DEMO de solo lectura. Para usar el CRUD inicia Express.':apiLista?'Películas conectadas a Express (datos en memoria). Inicio, Cartelera y Detalle consultan la misma API; funciones y reservaciones siguen en DEMO. Sin autenticación ni persistencia.':ocupado?'Consultando la API de películas…':'API de películas no disponible. Verifica el servidor Express y pulsa Actualizar catálogo.';
    if(modulo==='peliculas')$('admin-form-ayuda').textContent=apiLista?'Los cambios se guardan en la memoria del servidor hasta reiniciarlo.': 'Catálogo de solo lectura hasta conectar la API.';
  }
  function repintar(){actualizarEstadisticas();recientes();render();sincronizarControles();estadoConexion();}
  async function cargarPeliculas(){
    if(vistaEstatica||ocupado)return;
    ocupado=true;repintar();
    try{const lista=await peticion('GET');if(!Array.isArray(lista))throw new Error('Se esperaba un arreglo de películas.');peliculas=lista;apiLista=true;limpiar();}
    catch(error){apiLista=false;peliculas=[];mensaje('No se pudo cargar el catálogo. '+error.message,true);}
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
  // Los borradores de los otros tres módulos siguen sin escritura.
  const nombresModulo={funciones:'función',salas:'sala',reservaciones:'reservación'};
  function prepararPanel() {
    $('admin-mensaje').hidden=true;
    $('admin-edicion').hidden=true;
    $('admin-edicion-campos').replaceChildren();
    $('admin-formulario').hidden=modulo!=='peliculas';
    $('admin-edicion-vacio').hidden=modulo==='peliculas';
    $('titulo-agregar').textContent=modulo==='peliculas'?'Agregar película':'Editar '+nombresModulo[modulo]+' (DEMO)';
    $('admin-form-ayuda').textContent=modulo==='peliculas'?'Formulario de preparación. Guardar aún no modifica el catálogo.':'Vista previa de edición. No hay escritura de datos hasta conectar la API.';
    if(modulo==='peliculas')limpiar();
    $('admin-recargar').hidden=modulo!=='peliculas'||vistaEstatica;estadoConexion();
  }
  function campoEdicion(id,label,tipo,valor,opciones=null,soloLectura=false) {
    const wrap=crear('div','admin-campo');const lab=crear('label','',label);lab.htmlFor='edicion-'+id;
    const control=crear(opciones?'select':'input');control.id=lab.htmlFor;control.name=id;
    if(opciones) opciones.forEach(([v,t])=>{const opt=crear('option','',t);opt.value=v;control.append(opt);});else control.type=tipo;
    control.value=valor;control.required=!soloLectura;
    if(soloLectura)control.readOnly=true;
    if(tipo==='text')control.maxLength=100;
    wrap.append(lab,control);$('admin-edicion-campos').append(wrap);return control;
  }
  function editarRegistro(r) {
    prepararPanel();$('admin-edicion-vacio').hidden=true;$('admin-edicion').hidden=false;
    if(modulo==='funciones') {
      campoEdicion('pelicula','Película','',r.peliculaId,catalogo.peliculas.map(p=>[p.id,p.nombre]));
      campoEdicion('fecha','Fecha','date',r.fechaISO);
      campoEdicion('hora','Horario','time',r.hora);
      campoEdicion('sala','Sala','',r.sala,salas.map(s=>[s,s]));
    } else if(modulo==='salas') {
      campoEdicion('sala','Nombre de sala','text',r.sala);
      campoEdicion('capacidad','Butacas del mapa actual','number','80',null,true);
      campoEdicion('funciones','Funciones próximas','number',String(r.cantidad),null,true);
    } else {
      campoEdicion('folio','Folio','text',r.folio,null,true);
      campoEdicion('pelicula','Película','text',nombre(r.peliculaId),null,true);
      campoEdicion('asientos','Asientos reservados','text',r.asientos.join(', '),null,true);
      campoEdicion('estado','Estado','',r.estado,[['confirmada','Confirmada'],['usada','Usada'],['cancelada','Cancelada']]);
    }
    mensaje('Borrador de edición. Los cambios no se aplicarán a las funciones, salas ni reservaciones.');
    $('admin-edicion').querySelector('input:not([readonly]),select')?.focus();
  }
  function accionRegistro(tr,r) {
    const acciones=crear('div','admin-acciones');const b=crear('button','admin-boton admin-boton-editar','✎ Editar');b.type='button';b.setAttribute('aria-label','Preparar edición de '+(modulo==='funciones'?nombre(r.peliculaId)+' '+fecha(r):modulo==='salas'?r.sala:r.folio));b.addEventListener('click',()=>editarRegistro(r));acciones.append(b);celda(tr,acciones);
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
      [nombre(r.peliculaId),reserva.fechaLegible(r.fechaISO),reserva.horaLegible(r.hora),r.sala,reserva.dinero((peliculas.find(p=>p.id===r.peliculaId)||catalogo.porId[r.peliculaId]).precioBoleto)].forEach(v=>celda(tr,v));accionRegistro(tr,r);
    } else if(modulo==='salas') {
      [r.sala,'80 butacas de referencia',r.cantidad].forEach(v=>celda(tr,v));accionRegistro(tr,r);
    } else {
      [r.folio,nombre(r.peliculaId),fecha(r)+' · '+r.sala,r.asientos.join(', ')].forEach(v=>celda(tr,v));celda(tr,etiqueta(textoEstado(r),r.estado!=='confirmada'));celda(tr,reserva.dinero(importe(r)));accionRegistro(tr,r);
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
    $('admin-caption').textContent=cfg.titulo+(modulo==='peliculas'&&apiLista?' API':' DEMO');$('admin-filas').replaceChildren(...visibles.map(fila));
    if(!visibles.length){const tr=crear('tr');const td=crear('td','admin-vacio',modulo==='peliculas'&&!apiLista&&!vistaEstatica?(ocupado?'Cargando películas…':'No se pudo consultar la API.'):'No hay registros que coincidan con la búsqueda.');td.colSpan=cfg.columnas.length;tr.append(td);$('admin-filas').append(tr);}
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
      celda(tr,nombre(r.peliculaId));
      const info=celda(tr,crear('span','admin-reciente-fecha',reserva.fechaLegible(r.fechaISO)));info.append(crear('span','admin-reciente-hora',reserva.horaLegible(r.hora)),crear('small','admin-reciente-meta',estado(r)));
      celda(tr,crear('span','admin-reciente-boletos',r.asientos.length+(r.asientos.length===1?' boleto':' boletos')));
      lista.append(tr);
    }
    if(!lista.children.length){const tr=crear('tr');const td=celda(tr,'No hay reservaciones en esta sesión.');td.colSpan=4;td.className='admin-vacio';lista.append(tr);}
  }
  document.querySelectorAll('[data-modulo]').forEach(b=>b.addEventListener('click',()=>cambiarModulo(b.dataset.modulo)));
  $('buscar-admin').addEventListener('input',()=>{pagina=1;render();});
  $('admin-anterior').addEventListener('click',()=>{pagina--;render();});$('admin-siguiente').addEventListener('click',()=>{pagina++;render();});
  $('admin-ver-todas').addEventListener('click',()=>{cambiarModulo('reservaciones');$('buscar-admin').focus();});
  $('admin-limpiar').addEventListener('click',limpiar);
  $('admin-cancelar-edicion').addEventListener('click',prepararPanel);
  $('admin-edicion').addEventListener('submit',e=>{
    e.preventDefault();const campos=[...e.currentTarget.querySelectorAll('input:not([readonly]),select')];
    const errores=campos.filter(c=>!c.value.trim()||!c.validity.valid);
    campos.forEach(c=>c.setAttribute('aria-invalid',String(errores.includes(c))));
    if(errores.length){mensaje('Completa los campos de edición con valores válidos.',true);errores[0].focus();return;}
    mensaje('Borrador válido. No se guardó ningún cambio; la escritura se habilitará con la API y sus validaciones.');
  });
  async function eliminarPelicula(p){
    if(!apiLista||ocupado)return;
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
  window.addEventListener('pageshow',()=>{reservaciones=reserva.obtenerReservas();actualizarEstadisticas();recientes();render();});
  repintar();
  cargarPeliculas();
})();

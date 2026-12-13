/* CinePass: tarjetas de película desde un catálogo único de demostración.
   Renderizado mediante DOM y textContent: evita inyectar datos como HTML.
*/
(async function () {
  'use strict';
  const carteleraInicial = document.getElementById('lista-peliculas');
  const destacadasInicial = document.getElementById('peliculas-destacadas');
  const contenedor = carteleraInicial || destacadasInicial;
  if (!contenedor) return;
  const aviso = document.getElementById('contador-peliculas') || document.createElement('p');
  if (!aviso.id) { aviso.className = 'descripcion'; aviso.setAttribute('role','status'); contenedor.before(aviso); }
  contenedor.replaceChildren(); aviso.textContent = 'Consultando catálogo…';
  const catalogo = await window.CinePassCatalogoListo;
  if (!catalogo) { aviso.textContent = 'No se pudo consultar el catálogo. Verifica el servidor y recarga la página.'; return; }
  const modo = window.CinePassCatalogoModo === 'demo' ? ' · Catálogo DEMO estático' : ' · Catálogo del servidor';
  const crear = (etiqueta, clase, texto) => {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };

  function tarjeta(p, encabezado) {
    const card = crear('article','tarjeta');
    card.dataset.titulo = p.nombre;
    card.dataset.genero = p.genero;
    card.dataset.peliculaId = p.id;

    const poster = crear('div','poster ' + (p.cartel ? 'poster-foto' : p.posterClase));
    if (p.cartel) {
      const img = crear('img','poster-imagen');
      img.src = p.cartel;
      img.alt = 'Cartel de ' + p.nombre;
      img.loading = 'lazy';
      poster.appendChild(img);
    } else {
      poster.setAttribute('aria-hidden','true');
      poster.append(crear('span','poster-simbolo',p.simbolo),crear('span','poster-lema',p.lema));
    }
    const content = crear('div','tarjeta-contenido');
    content.append(crear('span','categoria',p.genero),crear(encabezado,'',p.nombre),
      crear('p','',p.duracion + ' min · Clasificación ' + p.clasificacion));
    if (p.estado === 'Próximamente') content.append(crear('p','','Próximamente'));

    const detalle = crear('a','enlace-tarjeta','Ver detalles →');
    detalle.href = 'detalle-pelicula.html?' + new URLSearchParams({pelicula:p.id}).toString();
    detalle.setAttribute('aria-label','Ver detalles de ' + p.nombre);
    content.appendChild(detalle);

    card.append(poster,content);
    return card;
  }

  // Los artículos originales del HTML quedan como contenido de respaldo sin JS.
  const cartelera = document.getElementById('lista-peliculas');
  if (cartelera) {
    cartelera.replaceChildren(...catalogo.peliculas.map(p => tarjeta(p,'h2')));
    const buscador = document.getElementById('buscar-pelicula');
    const selector = document.getElementById('filtrar-genero');
    const contador = document.getElementById('contador-peliculas');
    selector.replaceChildren(new Option('Todos los géneros','todos'),...Array.from(new Set(catalogo.peliculas.map(p=>p.genero))).sort((a,b)=>a.localeCompare(b,'es')).map(g=>new Option(g,g)));
    const sinResultados = document.getElementById('sin-resultados');
    const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    function filtrar(animacion = true) {
      const extra = window.CinePassExtras;
      const antes = animacion !== false ? extra?.antesDeFiltrar(cartelera) : null;
      const query = normalizar(buscador.value);
      const genero = selector.value;
      let visibles = 0;
      cartelera.querySelectorAll('.tarjeta').forEach(card => {
        const mostrar = normalizar(card.dataset.titulo).includes(query) && (genero === 'todos' || genero === card.dataset.genero);
        card.hidden = !mostrar;
        if (mostrar) visibles++;
      });
      contador.textContent = 'Mostrando ' + visibles + ' de ' + catalogo.peliculas.length + ' películas' + modo;
      sinResultados.hidden = visibles !== 0;
      if (antes) extra.despuesDeFiltrar(cartelera, antes);
    }
    buscador.addEventListener('input',filtrar);
    selector.addEventListener('change',filtrar);
    filtrar(false);
  }

  const destacadas = document.getElementById('peliculas-destacadas');
  if (destacadas) {
    const activas = catalogo.peliculas.filter(p=>p.estado!=='Próximamente');
    const elegidas = activas.filter(p=>p.destacada);
    const lista = (elegidas.length ? elegidas : activas).slice(0,3);
    destacadas.replaceChildren(...lista.map(p=>tarjeta(p,'h3')));
    aviso.textContent = (lista.length ? 'Películas destacadas' : 'No hay películas destacadas disponibles') + modo;
  }

})();

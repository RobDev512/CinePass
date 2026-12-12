/* CinePass: tarjetas de película desde un catálogo único de demostración.
   Renderizado mediante DOM y textContent: evita inyectar datos como HTML.
*/
(function () {
  'use strict';
  const catalogo = window.CinePassCatalogo;
  if (!catalogo) return;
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
    const sinResultados = document.getElementById('sin-resultados');
    const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    function filtrar() {
      const query = normalizar(buscador.value);
      const genero = selector.value;
      let visibles = 0;
      cartelera.querySelectorAll('.tarjeta').forEach(card => {
        const mostrar = normalizar(card.dataset.titulo).includes(query) && (genero === 'todos' || genero === card.dataset.genero);
        card.hidden = !mostrar;
        if (mostrar) visibles++;
      });
      contador.textContent = 'Mostrando ' + visibles + ' de ' + catalogo.peliculas.length + ' películas de ejemplo';
      sinResultados.hidden = visibles !== 0;
    }
    buscador.addEventListener('input',filtrar);
    selector.addEventListener('change',filtrar);
    filtrar();
  }

  const destacadas = document.getElementById('peliculas-destacadas');
  if (destacadas) destacadas.replaceChildren(...catalogo.peliculas.filter(p=>p.destacada).map(p=>tarjeta(p,'h3')));

})();

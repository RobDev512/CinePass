/* CinePass: carrusel opcional del inicio; reutiliza la consulta del catálogo. */
(async function () {
  'use strict';
  const hero = document.getElementById('carrusel-hero');
  if (!hero) return;
  const imagenes = hero.querySelector('[data-hero-imagenes]');
  const puntos = hero.querySelector('[data-hero-puntos]');
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const INTERVALO = 5500;
  const catalogo = await window.CinePassCatalogoListo;
  if (!catalogo || !Array.isArray(catalogo.peliculas)) return;

  // Priorizar destacadas y completar con el resto de la cartelera, hasta ocho.
  const MAX_CARTELES = 8;
  const disponibles = catalogo.peliculas.filter(p => p.estado === 'En cartelera' && typeof p.cartel === 'string' && p.cartel.trim());
  const candidatas = [
    ...disponibles.filter(p => p.destacada),
    ...disponibles.filter(p => !p.destacada)
  ].slice(0, MAX_CARTELES);
  const entradas = [];
  let actual = 0, reloj = null, pausaManual = false, dentro = false, foco = false;

  function detener() { clearTimeout(reloj); reloj = null; }
  function programar() {
    detener();
    if (entradas.length > 1 && !pausaManual && !dentro && !foco && !document.hidden && !reducir.matches) {
      reloj = setTimeout(() => { mostrar((actual + 1) % entradas.length); programar(); }, INTERVALO);
    }
  }
  function mostrar(indice) {
    actual = indice;
    entradas.forEach(({slide, punto, pelicula}, i) => {
      const activa = i === actual;
      slide.classList.toggle('activa', activa);
      slide.setAttribute('aria-hidden', String(!activa));
      if (activa) punto.setAttribute('aria-current', 'true');
      else punto.removeAttribute('aria-current');
      const etiqueta = activa && !reducir.matches
        ? `${pelicula.nombre}. Imagen actual. ${pausaManual ? 'Reanudar' : 'Pausar'} cambio automático.`
        : `Mostrar imagen de ${pelicula.nombre}`;
      punto.setAttribute('aria-label', etiqueta);
      punto.title = etiqueta;
    });
  }
  function agregar(pelicula, img) {
    const slide = document.createElement('div');
    slide.className = 'cp-hero-diapositiva';
    const fondo = document.createElement('img');
    fondo.className = 'cp-hero-fondo';
    fondo.src = img.src;
    fondo.alt = '';
    fondo.setAttribute('aria-hidden', 'true');
    img.className = 'cp-hero-cartel';
    img.alt = `Cartel de ${pelicula.nombre}`;
    slide.append(fondo, img);
    const punto = document.createElement('button');
    punto.type = 'button';
    punto.className = 'cp-hero-punto';
    const entrada = {slide, punto, pelicula};
    punto.addEventListener('click', () => {
      const i = entradas.indexOf(entrada);
      // Los únicos controles visibles son puntos: seleccionar pausa la rotación;
      // activar el punto actual de nuevo alterna pausa/reanudación.
      pausaManual = i === actual ? !pausaManual : true;
      mostrar(i);
      programar();
    });
    entradas.push(entrada);
    imagenes.append(slide);
    puntos.append(punto);
  }
  function cargar(pelicula) {
    return new Promise(resolve => {
      const img = new Image();
      let terminado = false;
      const finalizar = resultado => {
        if (terminado) return;
        terminado = true; clearTimeout(limite); img.onload = img.onerror = null; resolve(resultado);
      };
      const limite = setTimeout(() => finalizar(null), 8000);
      img.onload = () => finalizar({pelicula, img});
      img.onerror = () => finalizar(null);
      img.src = pelicula.cartel;
    });
  }
  // Mostrar la primera imagen disponible sin esperar al resto. Conservar el
  // orden del catálogo en cuanto todas las cargas se hayan resuelto.
  const cargas = candidatas.map(cargar);
  const primera = await Promise.any(cargas.map(p => p.then(x => x || Promise.reject()))).catch(() => null);
  if (!primera) return;
  agregar(primera.pelicula, primera.img);
  imagenes.querySelector('.cp-hero-respaldo')?.remove();
  mostrar(0);
  const resultados = (await Promise.all(cargas)).filter(Boolean);
  const seleccionada = entradas[actual];
  resultados.forEach(x => { if (x !== primera) agregar(x.pelicula, x.img); });
  entradas.sort((a,b) => candidatas.indexOf(a.pelicula) - candidatas.indexOf(b.pelicula));
  entradas.forEach(({slide,punto}) => { imagenes.append(slide); puntos.append(punto); });
  mostrar(entradas.indexOf(seleccionada));
  puntos.hidden = entradas.length < 2;

  hero.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { dentro = true; detener(); } });
  hero.addEventListener('pointerleave', () => { dentro = false; programar(); });
  hero.addEventListener('focusin', () => { foco = true; detener(); });
  hero.addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) { foco = false; programar(); } });
  document.addEventListener('visibilitychange', programar);
  reducir.addEventListener('change', () => { mostrar(actual); programar(); });
  window.addEventListener('pagehide', detener);
  window.addEventListener('pageshow', programar);
  dentro = hero.matches(':hover');
  foco = hero.contains(document.activeElement);
  programar();
})();

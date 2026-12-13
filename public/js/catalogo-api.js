/* CinePass: una consulta al catálogo del servidor por página.
   La vista estática conserva el catálogo DEMO; un fallo del servidor no lo sustituye. */
(function () {
  'use strict';
  const demo = window.CinePassCatalogo;
  window.CinePassCatalogoDemo = demo;
  const estatica = location.protocol === 'file:' || location.hostname.endsWith('.github.io');
  window.CinePassCatalogoModo = estatica ? 'demo' : 'api';
  window.CinePassCatalogoListo = (async function () {
    if (estatica) return demo;
    try {
      const respuesta = await fetch('/api/peliculas', {cache:'no-store', headers:{Accept:'application/json'}});
      if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
      const peliculas = await respuesta.json();
      if (!Array.isArray(peliculas) || peliculas.some(p => !p || typeof p.id !== 'string' || typeof p.nombre !== 'string' || typeof p.genero !== 'string' || !Number.isFinite(p.precioBoleto))) throw new Error('Catálogo no válido.');
      peliculas.forEach(Object.freeze);
      const porId = Object.freeze(Object.fromEntries(peliculas.map(p => [p.id,p])));
      window.CinePassCatalogo = Object.freeze({peliculas:Object.freeze(peliculas),porId});
      return window.CinePassCatalogo;
    } catch (error) {
      console.error('CinePass: no se pudo consultar el catálogo.',error);
      window.CinePassCatalogo = null;
      return null;
    }
  })();
})();

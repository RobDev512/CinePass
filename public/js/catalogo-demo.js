/* CINEPASS · Catálogo único de películas de DEMOSTRACIÓN.
   Los datos se comparten entre Inicio, Cartelera y el flujo de reserva de Iván.
   Próximo reemplazo: GET /api/peliculas y GET /api/funciones.
   Detalle consume esta misma fuente. Sinopsis y precios adicionales son ficticios;
   la sinopsis de Aventura Pixel procede de Lance. */
(function () {
  'use strict';
  const peliculas = [
    {id:'orbita-9',nombre:'Órbita 9',genero:'Ciencia ficción',duracion:120,clasificacion:'B',posterClase:'poster-uno',simbolo:'✦',lema:'MÁS ALLÁ DE LAS ESTRELLAS',destacada:true,cartel:'img/poster-orbita-9.svg',sinopsis:'Una expedición espacial descubre una señal misteriosa más allá de la órbita conocida y debe decidir hasta dónde está dispuesta a llegar.',precioBoleto:90},
    {id:'sombras',nombre:'Sombras del Faro',genero:'Misterio',generoDetalle:'Misterio / Suspenso',duracion:105,clasificacion:'B15',posterClase:'poster-dos',simbolo:'◆',lema:'EL MISTERIO TE ESPERA',destacada:true,cartel:'img/poster-sombras-del-faro.svg',arteBoleto:'img/boleto-sombras-faro.svg',calificacion:8.4,votos:2316,sinopsis:'Un pueblo costero, un faro y un oscuro secreto del pasado que sale a la luz.',precioBoleto:90,funcionDemo:'demo-01'},
    {id:'aventura-pixel',nombre:'Aventura Pixel',genero:'Animación',duracion:95,clasificacion:'A',posterClase:'poster-tres',simbolo:'★',lema:'EL JUEGO APENAS COMIENZA',destacada:true,cartel:'img/poster-aventura-pixel.svg',sinopsis:'La gran aventura de un grupo de amigos pixelados que llega a un mundo desconocido para ellos.',calificacion:8.9,votos:2316,precioBoleto:75},
    {id:'ruta-salvaje',nombre:'Ruta Salvaje',genero:'Aventura',duracion:112,clasificacion:'B',posterClase:'poster-cuatro',simbolo:'▲',lema:'NADA ESTÁ ESCRITO',cartel:'img/poster-ruta-salvaje.svg',sinopsis:'Un grupo de viajeros se adentra en una ruta desconocida, donde cada decisión pone a prueba su amistad y su capacidad de sobrevivir.',precioBoleto:85},
    {id:'ultima-toma',nombre:'La Última Toma',genero:'Drama',duracion:108,clasificacion:'B',posterClase:'poster-cinco',simbolo:'◈',lema:'UNA HISTORIA POR CONTAR',cartel:'img/poster-la-ultima-toma.svg',sinopsis:'Una cineasta regresa a su ciudad para terminar una película que la obliga a enfrentar recuerdos y decisiones pendientes.',precioBoleto:85},
    {id:'codigo-eclipse',nombre:'Código Eclipse',genero:'Acción',duracion:118,clasificacion:'B15',posterClase:'poster-seis',simbolo:'✧',lema:'CADA SEGUNDO CUENTA',cartel:'img/poster-codigo-eclipse.svg',sinopsis:'Un mensaje cifrado desencadena una carrera contra el tiempo para descubrir quién está detrás de un apagón tecnológico.',precioBoleto:95}
  ];
  const porId = Object.freeze(Object.fromEntries(peliculas.map(p => [p.id,Object.freeze(p)])));
  window.CinePassCatalogo = Object.freeze({peliculas:Object.freeze(peliculas),porId});
})();

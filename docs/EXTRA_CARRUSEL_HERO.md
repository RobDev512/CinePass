# Extra visual — Carrusel del hero

Base: v0.9.0, commit `e822ea5`. No modifica la API, la versión ni las reglas de reservación.

- Inicio reutiliza `CinePassCatalogoListo`, sin otra consulta de películas. Muestra hasta ocho carteles de películas en cartelera, primero las destacadas y después las demás en el orden del catálogo. Las tres tarjetas destacadas de Inicio se mantienen independientes. No depende de una lista fija de títulos. Se actualiza al volver a cargar Inicio.
- Los carteles verticales se conservan completos sobre un fondo desenfocado de la misma imagen. No se agregan fuentes de imágenes ni banners externos nuevos.
- Cambio automático cada 5.5 segundos; transición de opacidad de 540 ms y zoom leve. Los puntos son los únicos controles visibles. Seleccionar otro punto pausa el cambio automático; activar de nuevo el punto actual alterna pausa y reanudación. También pausa mientras el puntero o el foco permanecen dentro y cuando la pestaña no está visible.
- Respeta `prefers-reduced-motion`: sin rotación automática ni transiciones. Los puntos siguen funcionando. Los carteles tienen texto alternativo; los controles son botones nativos accesibles por teclado.
- Si falta catálogo o no hay carteles en cartelera válidos, se conserva el logo. Los carteles que no cargan se excluyen. Si solo carga uno, no hay puntos ni rotación.
- Archivos del extra: `public/css/extras/carrusel-hero.css`, `public/js/extras/carrusel-hero.js`. Integración exclusiva en `public/index.html`.

## Comprobaciones locales

1. Abrir Inicio: ver ocho carteles iniciales (si todos cargan), sin flechas, botones de reserva ni texto superpuesto.
2. Esperar 5.5 segundos sin puntero sobre el cuadro; comprobar el cambio suave y el punto activo.
3. Pulsar un punto; comprobar cambio y pausa. Pulsar el punto activo de nuevo y retirar el puntero y el foco para reanudar.
4. En Administración, destacar una película en cartelera con cartel válido; volver a Inicio y verificar que pasa al grupo prioritario. Retirar la marca al terminar la prueba.
5. Comprobar ancho móvil y movimiento reducido. Ejecutar `npm test` para verificar las funciones anteriores.

# Integración de Detalle de película — prueba previa a v0.5.0

**Los HTTPepes · Equipo 5 · CinePass**

Aportación original: Soto López Lance Gianni (`CambiosLance.rar`, `detalle-pelicula.html`, `css/estilosLance.css`). Adaptación e integración: Robert. Se conserva la estructura de ficha, clasificación, duración, género, calificación, sinopsis, botones de fechas y salas, tráiler y recomendaciones, además de tres SVG de su entrega. Se conserva la idea de la sinopsis de Aventura Pixel con corrección de redacción. Los estilos se aislaron de Asientos; no se importó su hoja global ni su copia del logo.

## Prueba local

- La pantalla recibe `detalle-pelicula.html?pelicula=aventura-pixel` (el mismo identificador del catálogo). Una URL ausente o inválida muestra una salida segura hacia Cartelera.
- Inicio (3 destacadas) y Cartelera (6) enlazan a Detalle; las recomendaciones excluyen la película actual.
- Seleccionar fecha cambia las funciones; seleccionar horario muestra resumen, sala y precio de ejemplo. Para Sombras se reutilizan `demo-01` y `demo-02` de `reserva-datos.js` sin modificar ese archivo; la función histórica no aparece. Las otras películas tienen horarios de ejemplo en `funciones-demo.js`. Los IDs de ejemplo incluyen fecha; las funciones de Iván conservan sus IDs y fechas relativas.
- Los horarios de otras películas y las sinopsis/precios adicionales son inventados para la maqueta. Se muestran como DEMO. El video entregado por Lance no se publica porque no se ha confirmado que sea un tráiler de Aventura Pixel ni su autorización de publicación. Se conserva la sección con estado explícito próximamente.
- El botón Seleccionar asientos permanece deshabilitado con explicación; no hay enlace a una página inexistente. Los atributos `data-pelicula` y `data-funcion` del botón reflejan la selección. En v0.6.0 conectar con `asientos.html?pelicula=...&funcion=...`, validar que ambos IDs correspondan y preservar la función hasta Confirmación. Será necesario ampliar el contrato de reservaciones de Iván para los otros títulos antes de habilitar ese flujo. La reserva DEMO existente de Sombras sigue disponible desde Cartelera; no representa una continuación de la selección de Detalle.
- La futura API REST reemplazará las fuentes DEMO. No se implementa base de datos, API, CRUD ni autenticación en esta fase.

## Criterios de revisión (rúbrica)

Comprobar semántica, jerarquía de títulos, controles accesibles y teclado, CSS adaptable, navegación y regreso explícito a Cartelera, DOM, eventos, funciones, arreglos/objetos, selección y mensajes. Los requisitos de API REST, persistencia, CRUD, video y despliegue real siguen pendientes según roadmap. No se acredita el 100% de la rúbrica por publicar una interfaz.

Mantener versión v0.4.0 hasta la aprobación local de la quinta pantalla. No integrar Asientos, Administración ni reemplazar las pantallas de Iván.

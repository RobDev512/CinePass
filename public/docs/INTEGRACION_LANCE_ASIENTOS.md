# Integración de Selección de asientos — Lance

Base: CinePass v0.5.0, `main` (14117d0). Preparación de v0.6.0, sin cambiar todavía la versión publicada.

## Aportación original

- Soto López Lance Gianni: `asientos.html`, sección de Asientos de `estilosLance.css` e iconos de la entrega `CambiosLance.rar`.
- Se conserva la composición ficha + mapa a la izquierda y resumen a la derecha, pantalla curva, 80 butacas (A–H, 1–10), leyenda, máximo de seis, desglose y acciones. Los controles se generan con botones accesibles y eventos JS.
- Robert: homologación con identidad de CinePass, conexión y validaciones DEMO. Se mantienen el diseño, formularios, QR y descarga de Iván Vladimir.

## Datos y navegación

`catalogo-demo.js` aporta películas y precios; `funciones-demo.js` es la fuente única de funciones, cargada antes de `reserva-datos.js`. No se duplican horarios entre módulos. Se conservan los IDs históricos de Sombras del Faro y se diferencian salas ficticias de otros títulos para evitar superposición. La fecha acompaña al ID para detectar enlaces DEMO obsoletos.

- Detalle: `detalle-pelicula.html?pelicula=aventura-pixel`
- Asientos: `asientos.html?pelicula=...&funcion=...&fecha=AAAA-MM-DD`
- Confirmación: mismos parámetros y `asientos=D5,D6`. No se pasan datos personales por URL.
- Mis boletos: `mis-boletos.html?folio=...`.

Selección de uno a seis asientos distintos, válidos y disponibles. El precio se toma del catálogo y no de la URL. Se permite regresar a Detalle con la función seleccionada y volver de Confirmación con las butacas previamente elegidas que sigan libres. La URL inválida muestra un aviso, nunca sustituye silenciosamente la película. El enlace Reservar ahora y las tarjetas apuntan al recorrido desde Cartelera; se elimina el atajo de reserva directa.

## Límites de la demostración

La disponibilidad base es ficticia. Los asientos de reservas confirmadas creadas en esta pestaña se agregan a los ocupados de su misma función (incluida fecha). Las reservas semilla de ejemplo no bloquean butacas. Se conserva la clave histórica de sessionStorage y los folios previos; no se recortan las reservas a 30 para evitar liberar ocupaciones inadvertidamente. Los IDs y fechas de funciones de ejemplo se regeneran según el día; los boletos guardan sus propios datos de fecha y hora. No existe bloqueo de diez minutos, sincronización entre usuarios, pago real ni garantía de disponibilidad fuera de la sesión. En v0.8.0–v0.9.0 deberán sustituirse estas operaciones por la API, restricciones y transacciones de servidor.

## Validación

- Sintaxis JS verificada con Node.js.
- Pruebas aisladas de las seis películas con Chromium: 80 butacas, máximo seis, limpieza, total, paso de parámetros a Confirmación, formulario, boleto y QR, y ocupación en la misma sesión simulada.
- Rechazo de película/función incompatibles, función pasada y acceso directo a Confirmación sin datos; ausencia del atajo en Cartelera.
- Anchos 1440, 900, 390 y 320 px comprobados sin desbordamiento horizontal en Asientos (prueba aislada).
- El entorno bloqueó navegación por HTTP. En las pruebas aisladas se insertaron los scripts y CSS y se simularon el almacenamiento y el destino de navegación; queda por probar el flujo real desde el servidor local de Robert, la carga de recursos y la descarga de boletos en Edge.

No se modifica Administración, la API, la base de datos, las dependencias de npm ni la versión. Tras la aprobación, actualizar README, ROADMAP, version.json, npm e indicadores HTML antes de abrir el Pull Request de v0.6.0. Mantener los diez criterios de la rúbrica y verificar la persistencia real en etapas posteriores.

## Separación de base y mejoras opcionales

- Base de integración: `public/asientos.html`, `public/css/asientos.css` y `public/js/asientos.js`. Incluye el mapa, los identificadores completos A1–H10, sus estados, accesibilidad, selección, resumen, validaciones y diseño adaptable.
- Extra visual opcional: `public/css/extras/asientos-extras.css`. Contiene únicamente las luminarias laterales y su resplandor. Los dos elementos vacíos decorativos del HTML están marcados con `aria-hidden` y permanecen ocultos si no se carga esta hoja.
- Para desactivar el extra, retirar o comentar exclusivamente el enlace a `css/extras/asientos-extras.css` del encabezado de `asientos.html`. El flujo de reservación y el estilo base se mantienen.
- Convención para futuras mejoras opcionales: `public/css/extras/`, `public/js/extras/` y `public/img/extras/` según el tipo de recurso; crear las carpetas cuando sean necesarias. No colocar allí dependencias necesarias para cumplir la rúbrica.
- Esta separación no modifica la lógica de reservación, la versión ni el despliegue.

# Integración de Administración — Jorge / Robert

Base: CinePass v0.6.0, `main` 843ea9e. Aportación original: Jorge Emilio Echeagaray Ortiz, [PR #6](https://github.com/RobDev512/CinePass/pull/6), commit `1a9387c14e9ee19e1a7c53469e1ec029a9615929`.

## Conservado y adaptado
- Layout de Jorge: cabecera, cuatro tarjetas estadísticas, pestañas, tabla, búsqueda, paginación, formulario de alta y lista de reservaciones recientes.
- Identidad compartida, iconos lineales y tipografías de CinePass, diseño responsivo y componentes semánticos. Se mantienen los campos originales de título, género, duración, clasificación y estreno.
- Consulta de seis películas desde `catalogo-demo.js`, funciones próximas desde `funciones-demo.js`, salas derivadas de funciones y reservaciones desde `reserva-datos.js` (incluye los ejemplos iniciales).
- Búsqueda, paginación, navegación de pestañas y validación del formulario con JavaScript; la edición solo precarga campos y eliminar informa de que está pendiente. No hay persistencia administrativa, pagos, autenticación ni permisos reales. El importe DEMO excluye canceladas e incluye ejemplos usados y confirmados; no es ingreso real.
- Navegación hacia `admin.html` desde las ocho páginas existentes. No se usa el `cartelera.html` antiguo del PR de Jorge ni se cambian scripts de reservaciones.

## Alcance de esta entrega
- Estilos de Administración base en `css/admin.css`; mejoras visuales opcionales en `css/extras/admin-extras.css`, con ilustraciones SVG originales en `img/extras/admin/` (rollo, butacas, boletos y palomitas). Quitar el enlace a la hoja extra desactiva la ambientación e iconos decorativos sin afectar la tabla ni las funciones. Los extras de Asientos se conservan intactos.
- Los datos de reservación son propios de la sesión/pestaña y no se muestran datos personales. Las salas son ejemplos derivados y no un inventario real.
- Los requisitos de API REST, CRUD persistente, autenticación, validación del servidor y despliegue funcional quedan para los hitos v0.8.0–v1.0.0. La interfaz no acredita por sí sola esos criterios.
- Se mantiene v0.6.0 hasta la aprobación de Robert. Después se actualizarán README, ROADMAP, version.json, package.json y package-lock.json.

## Segunda adaptación — tabla y edición de consulta
- Base: tabla semántica de reservaciones recientes (folio, película, función, boletos); conserva estado y distintivo de ejemplos.
- Base: ordenamiento ascendente y descendente de películas por título, género, duración numérica y estado (todos los títulos actuales están en cartelera); búsqueda y paginación permanecen.
- Base: formularios de edición DEMO de funciones (película, fecha, horario, sala), salas (nombre; capacidad y conteo de funciones informativos), reservaciones (estado; folio, película y asientos informativos). Validan campos pero no guardan ni eliminan registros. Las reglas de disponibilidad, referencias, transiciones y persistencia se implementarán en el servidor.
- Extra: fondos cinematográficos, acabados de paneles e iconos de boleto junto a las reservaciones recientes.

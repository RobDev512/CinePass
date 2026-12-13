# CinePass — avance 1 de v0.9.0

La API usa arreglos en memoria y no introduce dependencias. El frontend todavía conserva su flujo DEMO de v0.8.0; no conectar este avance a usuarios reales. No hay pagos reales.

## Pruebas

`node --test` debe ejecutar las cuatro pruebas existentes y las dos nuevas.

Para probar las rutas administrativas de reservaciones localmente, antes de `npm start` define una clave de prueba mediante `$env:CINEPASS_ADMIN_TOKEN = [guid]::NewGuid().ToString('N')`. No guardar la clave en Git. Las rutas de películas, salas y funciones de v0.8.0 todavía carecen de autenticación.

| Método | Ruta | Acceso |
|---|---|---|
| GET | /api/reservaciones/disponibilidad/:id | Público, sin datos personales |
| POST | /api/reservaciones | Encabezado X-CinePass-Cliente (64 caracteres hexadecimales) |
| GET | /api/reservaciones/mias | Misma clave de cliente |
| GET | /api/reservaciones/:folio | Misma clave de cliente |
| GET | /api/reservaciones | Encabezado X-CinePass-Admin |
| PUT | /api/reservaciones/:folio/cancelacion | Encabezado X-CinePass-Admin |

El cliente debe generar una clave aleatoria privada (32 bytes) y conservarla en el navegador. No es una cuenta autenticada. No incluir claves en URLs o en los archivos del repositorio. El servidor valida el correo y teléfono, pero no los guarda ni envía notificaciones. La consulta administrativa no devuelve el nombre del cliente.

La creación valida función vigente, película, fecha, precio, términos, método de pago simulado y entre uno y seis asientos válidos. El importe se calcula en el servidor. La comprobación e inserción son síncronas dentro de un único proceso. La cancelación libera los asientos; las funciones con reservas registradas quedan protegidas frente a modificación y eliminación. Se mantienen las protecciones de datos DEMO originales durante la transición. La nueva lista de reservaciones inicia vacía.

Los datos se pierden al reiniciar y no se comparten entre instancias. Esto no garantiza exclusión mutua entre instancias de Vercel. La integración con frontend, el catálogo real y la colección Postman se realizarán en el siguiente avance; no incrementar aún la versión.

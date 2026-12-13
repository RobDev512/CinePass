# CinePass — avance 1 de v0.9.0

La API usa arreglos en memoria y no introduce dependencias. El frontend consulta las reservaciones mediante la API cuando se ejecuta en Express. GitHub Pages conserva el DEMO estático; no usar con clientes reales. No hay pagos reales.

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

El cliente genera una clave aleatoria privada (32 bytes) y la conserva en sessionStorage, separada de los datos DEMO. La clave no se incluye en enlaces. Al cerrar la pestaña puede perderse el acceso a los boletos. No es una cuenta autenticada. No incluir claves en URLs o en los archivos del repositorio. El servidor valida el correo y teléfono, pero no los guarda ni envía notificaciones. La consulta administrativa no devuelve el nombre del cliente.

La creación valida función vigente, película, fecha, precio, términos, método de pago simulado y entre uno y seis asientos válidos. El importe se calcula en el servidor. La comprobación e inserción son síncronas dentro de un único proceso. La cancelación libera los asientos; las funciones con reservas registradas quedan protegidas frente a modificación y eliminación. Se mantienen las protecciones de datos DEMO originales durante la transición. La nueva lista de reservaciones inicia vacía.

Los datos se pierden al reiniciar y no se comparten entre instancias. Esto no garantiza exclusión mutua entre instancias de Vercel. El catálogo real y la actualización de la colección Postman quedan pendientes; no incrementar aún la versión.

## Comprobación desde las pantallas

1. Detén Express. En PowerShell establece `$env:CINEPASS_ADMIN_TOKEN = [guid]::NewGuid().ToString('N')` y consulta su valor con `$env:CINEPASS_ADMIN_TOKEN`. Inicia Express con `npm start` desde esa misma terminal. No compartas el valor ni lo guardes en Git.
2. En Cartelera elige una película, función vigente y dos asientos. Confirma con datos ficticios y verifica Mis boletos.
3. En otra ventana privada, abre la misma función: los asientos reservados deben aparecer ocupados.
4. Abre Administración, introduce la clave administrativa en el campo de contraseña y consulta Reservaciones. Cancela el folio recién creado. El panel debe actualizar sus importes.
5. Vuelve a Mis boletos en la pestaña original y recarga. El boleto debe aparecer en Historial como cancelado. Recarga Asientos y comprueba que las butacas están libres.

La clave administrativa se mantiene en memoria de la página; al recargar hay que introducirla otra vez. Solo protege las rutas de reservaciones; las rutas de administración de películas, salas y funciones aún no tienen control de acceso. La aplicación no debe exponerse como servicio de producción. El QR y el pago siguen siendo ilustrativos.

Se incluyen dos pruebas del adaptador frontend con respuestas fetch simuladas; con Express instalado `node --test` debe ejecutar ocho pruebas.

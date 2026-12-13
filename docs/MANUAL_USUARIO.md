# CinePass v1.0.0 — Manual de usuario

CinePass es una demostración académica de reservación de entradas de cine. No procesa pagos ni emite boletos válidos comercialmente. Utiliza datos ficticios.

## Acceso

- Aplicación conectada: https://cinepass-zeta.vercel.app/ (una vez publicada la versión en Production).
- Desarrollo local: http://localhost:3000/ después de `npm ci` y `npm start` desde la raíz. Consulta [README](../README.md) para configurar Administración.
- GitHub Pages: https://robdev512.github.io/CinePass/ (DEMO estático independiente, sin cuentas de servidor).

## Cliente

1. Abre Inicio y selecciona **Explorar cartelera**. Busca por título o filtra por género.
2. Abre el detalle de una película, revisa la clasificación y elige una fecha y una función vigente.
3. Selecciona de uno a seis asientos disponibles. Comprueba sala, horario y total.
4. Continúa a Confirmación. Inicia sesión o crea una cuenta ficticia cuando se solicite.
5. Revisa el resumen, completa los campos requeridos, acepta los términos y selecciona el método de pago simulado. Confirma una sola vez.
6. Abre **Mis boletos**. Selecciona el boleto para consultar fecha, horario, asientos y folio. El QR es demostrativo. Las pestañas separan activos, próximos e historial.
7. Cierra sesión desde el perfil. En Vercel, al entrar nuevamente con la misma cuenta y entorno, las reservas persistentes se consultan desde el servidor.

Si un asiento ya no está disponible, vuelve a elegir otro. Si falla la red o el almacenamiento tras confirmar, consulta Mis boletos antes de reintentar. La reserva puede haberse guardado aunque la respuesta no haya llegado al navegador.

## Administración

Inicia sesión con la cuenta administrativa configurada para ese entorno. No se comparte su contraseña en esta guía.

| Módulo | Operaciones |
|---|---|
| Películas | Consultar, buscar, crear, modificar y eliminar registros sin relaciones que lo impidan. |
| Salas | Consultar, crear, editar y eliminar salas sin funciones asociadas. Cada sala tiene 80 butacas en esta versión. |
| Funciones | Programar una película en cartelera para una fecha futura, sala existente y horario sin cruces. Modificar o eliminar funciones sin reservas que lo impidan. |
| Reservaciones | Consultar y cancelar una reserva confirmada de una función vigente; se libera la ocupación y se conserva el historial. |

Las reservas no se borran físicamente ni se modifican libremente. No alteres datos de producción durante pruebas de clase. En local se pierde el estado al reiniciar Express; en Vercel permanece en Blob privado. Cuando finalicen las fechas iniciales, programa funciones futuras desde el panel.

## Solución de problemas

| Situación | Acción |
|---|---|
| No hay funciones disponibles | Selecciona otra película o fecha; el administrador puede programar funciones nuevas. |
| No aparecen boletos | Confirma la cuenta y el dominio del entorno; recarga. No repitas una reserva sin comprobar su estado. |
| Error de conflicto | Actualiza los datos e inténtalo de nuevo si la operación no se guardó. |
| Error de almacenamiento | Intenta más tarde; revisa los logs de Vercel si administras el despliegue. |
| Sesión vencida | Inicia sesión nuevamente. |

Para detalles técnicos, consulta [API](RESERVACIONES_API.md) y [almacenamiento](ALMACENAMIENTO.md).

# CinePass — API de reservaciones y cuentas (v1.0.0 — Estreno oficial)

La aplicación utiliza Node.js, Express, memoria local y un archivo JSON privado persistente en Vercel Blob. El pago y QR son demostrativos. No hay motor de base de datos. No usar datos personales reales. GitHub Pages sigue mostrando el DEMO local, sin cuentas de servidor.

## Iniciar Express con administrador

En PowerShell, desde la raíz del proyecto:

```powershell
$env:CINEPASS_ADMIN_EMAIL = 'admin@cinepass.test'
$env:CINEPASS_ADMIN_PASSWORD = Read-Host 'Contraseña administrativa (mínimo 8 caracteres)' -MaskInput
npm start
```

Iniciar sesión desde el icono de perfil. No compartir ni guardar contraseñas en Git. La cuenta administrativa se inicializa al iniciar sesión con las credenciales configuradas. Sin una contraseña válida no es posible iniciar sesión como administrador; el correo reservado no se puede registrar como cliente. Para cambiar la contraseña, detener y reiniciar Express con otra configuración (o actualizar la variable en Vercel y redesplegar). Se conserva el identificador administrativo cuando el correo permanece igual. La antigua variable CINEPASS_ADMIN_TOKEN ya no se utiliza.

## Rutas y permisos

| Método | Ruta | Acceso |
|---|---|---|
| POST | /api/usuarios/registro | Público, crea cuenta cliente y abre sesión |
| POST | /api/usuarios/login | Público, valida correo y contraseña |
| GET | /api/usuarios/sesion | Devuelve usuario actual o null; 503 si la configuración de sesión es inválida |
| POST | /api/usuarios/logout | Cierra la sesión |
| GET | /api/reservaciones/disponibilidad/:id | Público |
| POST | /api/reservaciones | Usuario autenticado |
| GET | /api/reservaciones/mias | Usuario autenticado, solo boletos propios |
| GET | /api/reservaciones/:folio | Propietario de la reservación |
| GET | /api/reservaciones | Administrador |
| PUT | /api/reservaciones/:folio/cancelacion | Administrador |
| GET | /api/peliculas, /api/salas, /api/funciones | Público |
| POST, PUT, DELETE | /api/peliculas, /api/salas, /api/funciones | Administrador |

Registro recibe nombre, correo y contrasena. Login recibe correo y contrasena. Las contraseñas se protegen mediante scrypt y salt aleatorio. El servidor entrega una cookie de sesión HttpOnly, SameSite=Strict y Secure en producción HTTPS; caduca en ocho horas en desarrollo sin secreto, o en una hora cuando se configura la firma. En Vercel es obligatorio configurar `CINEPASS_SESSION_SECRET` (64 caracteres hexadecimales aleatorios), común a las instancias del mismo entorno. El token contiene identidad, rol, identificador interno y expiración, pero no contraseña ni hash; se autentica mediante HMAC-SHA256, no se cifra. Cerrar sesión elimina la cookie y la revoca localmente; no hay revocación global de copias del token. Cambiar el secreto invalida todas las sesiones firmadas. No se utilizan los encabezados anteriores X-CinePass-Cliente y X-CinePass-Admin. No se aceptan roles proporcionados por el formulario de registro. Se limita la frecuencia de registro y login por IP para la demostración.

Los boletos pertenecen a la cuenta, no a la pestaña. El servidor toma nombre y correo de la cuenta; no confía en esos campos del cuerpo de la reservación. Teléfono opcional se valida pero no se guarda; no hay notificaciones. Los folios son aleatorios, más cortos y no sustituyen el control de acceso. La consulta administrativa no expone los datos privados del cliente. Los importes se calculan en Express y se verifica la disponibilidad antes de insertar. Cancelar libera butacas y conserva historial. Las funciones con reservas registradas siguen protegidas de modificación/eliminación.

## Pruebas

`node --test` debe ejecutar 16 pruebas: cinco de catálogo/programación (incluida la semilla de películas reales), dos de modelo/API de reservaciones, dos del cliente y tres de cuentas/permisos, incluida la verificación de sesiones firmadas entre instancias, y cuatro de almacenamiento Blob simulado.

1. Crear una cuenta cliente desde el perfil usando datos ficticios; confirmar una función con dos asientos.
2. Consultar Mis boletos, cerrar sesión e iniciar con la misma cuenta en otra ventana: debe aparecer el mismo boleto mientras Express no se reinicie en local; también tras un redespliegue en Vercel dentro del mismo entorno.
3. Comprobar que un cliente no pueda abrir Administración y que las escrituras directas a la API devuelvan 403. Sin iniciar sesión deben devolver 401.
4. Iniciar sesión como administrador en otra ventana, cancelar el folio y comprobar el historial del cliente y la disponibilidad de los asientos. No debe aparecer Cancelar en una fila ya cancelada.

La colección Postman actual contiene 26 peticiones en seis carpetas, incluidas cuentas y reservaciones. No ejecutar como lote. Para hacer escrituras manuales, primero iniciar sesión administrativa mediante POST /api/usuarios/login en Postman y conservar la cookie en el mismo host. No guardar contraseñas ni cookies en la colección exportada.

No hay recuperación de contraseña ni verificación de correo. En Vercel los estados se comparten mediante Blob privado y escrituras condicionales; las cuentas antiguas en memoria no se migran. Los conflictos de escritura se reintentan hasta tres veces y, si persisten, devuelven 409 y los errores de almacenamiento 503. Las cookies anteriores al cambio se invalidan: volver a iniciar sesión y recrear las cuentas ficticias. No publicar credenciales reales ni usar la demostración como servicio de venta. Véase [ALMACENAMIENTO.md](ALMACENAMIENTO.md).

### Diagnóstico de sesión en Vercel

`GET /api/usuarios/sesion` incluye `X-CinePass-Auth-Mode` (`firmada`, `local`, `invalida`) y `X-CinePass-Session` (`activa`, `sin-cookie`, `cookie-no-valida`, `configuracion-invalida`). No exponen valores de credenciales o cookies. Consultar el mismo dominio del despliegue en el que se inició sesión. Si login devuelve 401, revisar la contraseña administrativa de ese entorno; si devuelve 503, revisar el secreto y desplegar nuevamente. Se toleran espacios exteriores accidentales en el secreto hexadecimal y un desfase de reloj de hasta 60 s al validar el límite máximo de expiración (no se amplía la caducidad). El cliente confirma la cookie antes de redirigir tras el login y no trata un error de conexión como un cierre de sesión.

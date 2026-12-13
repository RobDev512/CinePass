# CinePass — Almacenamiento en Vercel Blob

## Configuración

1. Crear `cinepass-storage` privado (región iad1 si las funciones se ejecutan allí).
2. Conectarlo al proyecto para Preview y Production. Habilitar `BLOB_READ_WRITE_TOKEN` y las variables de sistema de Vercel. No publicar ni copiar tokens a GitHub. El SDK utilizado es `@vercel/blob` 2.9.0 (instalación del equipo; conservar package.json y package-lock.json).
3. Mantener el secreto de sesiones y las credenciales administrativas configuradas por entorno. No cambiar la clave de sesión sin necesidad. Volver a iniciar sesión tras la migración; recrear las cuentas ficticias que antes vivían en memoria.
4. Desplegar la rama de prueba. Al consultar una ruta de datos se crea automáticamente `cinepass/preview/datos.json`. Producción utiliza `cinepass/production/datos.json`. Ambos archivos son privados y no se deben editar manualmente. La separación es lógica: el mismo token tiene acceso al almacén.

## Funcionamiento

- `src/almacenamiento/estado.js` captura la semilla y ejecuta las operaciones síncronas sobre una copia del estado, restaurando la memoria original antes de cualquier espera de red.
- `src/almacenamiento/blob.js` lee sin caché con `useCache: false`, inicializa sin sobrescritura, y guarda con `ifMatch` (ETag) cuando hay cambios. Si dos escrituras concurrentes parten de la misma versión, solo una se confirma; la otra vuelve a leer y validar hasta tres intentos en total; si persiste el conflicto devuelve 409. Solo se reintenta el rechazo explícito de la precondición, nunca un fallo ambiguo de conexión. Se solicita una representación sin compresión para conservar la etiqueta de versión. Si persiste, los logs indican si el ETag de lectura coincide con los metadatos de Blob, sin mostrar su valor. Ante un fallo de proveedor devuelve 503; no se guarda silenciosamente en memoria ni se devuelve éxito antes de confirmar. Un fallo de conexión después de una escritura puede ser ambiguo: consultar Mis boletos antes de repetir.
- `src/almacenamiento/ruta.js` adapta las respuestas de las rutas síncronas existentes y aplica la verificación de propiedad. En local, sin configuración de producción, conserva la memoria. Las rutas de sesión y salud no consultan Blob; se siguen utilizando cookies firmadas, con expiración de una hora en Vercel. Las firmas se separan por entorno. Las cuentas y hashes scrypt, las películas, las salas, las funciones y las reservaciones se guardan en el JSON. No se almacenan contraseñas en texto plano. Los asientos ocupados se calculan de las reservas confirmadas.

## Verificación

- `npm test`: 16 pruebas esperadas, incluidas cuatro de Blob simulado sin credenciales. La prueba real en Vercel debe hacerse con cuentas ficticias.
- En Preview, consultar `/api/peliculas`: respuesta 200, encabezado `X-CinePass-Storage: blob`, y archivo de Preview visible en Manage Blobs.
- Crear una cuenta ficticia; reservar dos asientos, guardar el folio, abrir Mis boletos, cerrar sesión e iniciar de nuevo. Verificar desde otra ventana con la misma cuenta y después de un nuevo despliegue del mismo entorno. Intentar reservar un asiento ocupado: debe rechazarse.
- En otra ventana iniciar sesión como administrador y cancelar el folio; verificar historial y liberación de asientos. Comprobar que un cliente distinto no vea boletos ajenos. No compartir cookies ni tokens.
- Verificar los cambios CRUD de una película y de una sala de prueba. No modificar datos de producción durante la prueba.

## Comprobación de entrega

Sobre el commit `0c3b3a3`, el equipo reportó 16/16 pruebas locales, auditoría de producción sin alertas, aparición inmediata de boletos en Preview, presencia de `cinepass/preview/datos.json` en Manage Blobs y conservación de registros tras Redeploy. La comprobación de Production y las pruebas concurrentes en el proveedor real se realizan por separado.

## Límites

Esto es almacenamiento de archivos para una demostración académica, no una base de datos transaccional de propósito general. Se limita el archivo a 2 MiB y el rendimiento depende de las cuotas de Blob. Las lecturas frescas requieren conexión y pueden ser más lentas. Los datos que ya se perdieron en memoria no se recuperan. Las funciones iniciales de tres días se crean solo al inicializar el archivo; al vencer, programar nuevas funciones desde Administración. La revocación de sesiones copiadas y los límites de intentos siguen siendo locales a cada instancia. No usar datos personales reales ni ofrecer venta de entradas real. No borrar el archivo para corregir un error de almacenamiento.

Documentación oficial: https://vercel.com/docs/vercel-blob/using-blob-sdk y https://vercel.com/changelog/vercel-blob-now-supports-consistent-reads-on-private-storage

# CinePass

**Versión vigente: v1.0.0 — Estreno oficial** · Transición al desarrollo personal.

Proyecto personal mantenido por **Robert**, originalmente desarrollado como proyecto final de **Programación Web** por el Equipo 5, Los HTTPepes, del Instituto Tecnológico de Tepic. La versión académica se conserva mediante la etiqueta v1.0.0.

CinePass es una aplicación web para consultar películas, elegir funciones, seleccionar asientos y gestionar reservaciones y boletos digitales. Actualmente se han integrado las siete interfaces previstas: Inicio, Cartelera, Confirmación, Mis boletos, Detalle de película, Selección de asientos y Administración. Con Express, catálogo, salas, funciones, disponibilidad, cuentas y reservaciones se conectan a la API REST. En desarrollo local los datos se conservan en memoria; en Vercel se utiliza un archivo JSON en Blob privado. GitHub Pages ofrece una demostración estática independiente.

## Tecnologías

- HTML, CSS y JavaScript (frontend).
- Node.js y Express (servidor).
- Git y GitHub (trabajo colaborativo).
- Postman (pruebas de API REST).
- JSON, arreglos y objetos JavaScript (memoria local y Vercel Blob privado).

## Instalación y ejecución en Windows

Sigue estos pasos **en tu propia computadora**. Los comandos se pueden ejecutar desde **PowerShell** o desde la terminal de Visual Studio Code.

### 1. Comprobar Node.js y npm

Para ejecutar CinePass necesitas **Node.js**, que incluye npm. Comprueba que ya los tienes instalados:

```powershell
node --version
npm --version
```

Ambos comandos deben mostrar un número de versión. Si te falta Node.js, instala la versión LTS desde https://nodejs.org/ y vuelve a abrir la terminal.

### 2. Descargar el proyecto con Git

Abre PowerShell en la carpeta donde quieras guardar el proyecto (por ejemplo, Documentos) y ejecuta:

```powershell
git clone https://github.com/RobDev512/CinePass.git
cd CinePass
```

> **Importante:** `git clone` crea una carpeta llamada `CinePass` y la conecta con el repositorio de GitHub. Para trabajar en equipo, **no uses «Download ZIP»**, porque perderías esa conexión.

Si ya clonaste el proyecto anteriormente, **no vuelvas a clonarlo**. Entra a tu carpeta existente y ejecuta `git pull origin main` estando en `main` y sin cambios locales pendientes.

### 3. Abrir el proyecto en VS Code (opcional)

Si tienes el comando `code` disponible, desde la carpeta `CinePass` ejecuta:

```powershell
code .
```

También puedes abrir VS Code y usar **Archivo → Abrir carpeta → CinePass**.

### 4. Instalar las dependencias

En la terminal, asegúrate de estar **dentro de la carpeta CinePass**, donde se encuentran `package.json` y `package-lock.json`.

Ejecuta:

```powershell
npm ci
```

Esto instala las dependencias indicadas en el proyecto. Puede crear una carpeta `node_modules`; **es normal y no debes subirla a GitHub**.

> Si PowerShell muestra un error relacionado con la ejecución de `npm.ps1`, utiliza `npm.cmd ci`. No necesitas cambiar las políticas de seguridad de Windows.

### 5. Iniciar CinePass

En la misma carpeta, ejecuta:

```powershell
npm start
```

El servidor debe mostrar algo similar a:

```text
CinePass funcionando en http://localhost:3000
```

**Deja esa terminal abierta** mientras utilizas la página. Abre en tu navegador:

- **Inicio:** http://localhost:3000/
- **Cartelera:** http://localhost:3000/cartelera.html
- **Detalle:** http://localhost:3000/detalle-pelicula.html?pelicula=intensamente-2
- **Confirmación (requiere iniciar el recorrido desde Cartelera):** http://localhost:3000/confirmacion.html
- **Mis boletos (requiere cuenta):** http://localhost:3000/mis-boletos.html
- **Administración (requiere rol administrador):** http://localhost:3000/admin.html
- **Prueba del servidor (JSON):** http://localhost:3000/api/salud

La última dirección debe mostrar un objeto JSON con `"estado": "Funcionando"`.

Para detener el servidor, regresa a la terminal y presiona **Ctrl + C**.

### Acceso a cuentas y Administración

Registra una cuenta ficticia desde el icono de perfil. Para Administración, detén Express y configura las credenciales en la misma terminal antes de iniciarlo:

```powershell
$env:CINEPASS_ADMIN_EMAIL = 'admin@cinepass.test'
$env:CINEPASS_ADMIN_PASSWORD = Read-Host 'Contraseña administrativa (8 a 128 caracteres)' -MaskInput
npm start
```

Usa el correo configurado y la contraseña elegida en el formulario de acceso. No guardes credenciales en Git. Consulta [API de reservaciones y cuentas](docs/RESERVACIONES_API.md).

### 6. ¿Cómo volver a abrirlo otro día?

No hace falta reinstalar las dependencias cada vez. Solo:

1. Abre la carpeta `CinePass` en VS Code.
2. Abre una terminal en esa carpeta.
3. Ejecuta `npm start`.
4. Visita http://localhost:3000/.

Vuelve a ejecutar `npm ci` cuando cambien las dependencias del proyecto.

## Solución de problemas frecuentes

| Problema | Qué revisar |
| --- | --- |
| `node`, `npm` o `git` no se reconoce | Instala el programa correspondiente y reinicia la terminal. |
| PowerShell bloquea `npm.ps1` | Usa `npm.cmd ci` y `npm.cmd start`. |
| `npm start` indica que no encuentra `package.json` | Estás en otra carpeta: abre la carpeta raíz de `CinePass`. |
| Aparece un error de módulo faltante | Ejecuta `npm ci` desde la raíz del proyecto. |
| El puerto 3000 está ocupado | Cierra el otro servidor que esté usando ese puerto. |
| El navegador no abre `localhost:3000` | Comprueba que `npm start` siga ejecutándose y que la terminal no muestre errores. |

## Colaboración en GitHub

Para subir cambios al repositorio, pide primero que te agreguen como colaborador y **acepta la invitación**.

Las nuevas funcionalidades y correcciones se desarrollan en ramas independientes, sin modificar directamente `main`. Por ejemplo:

```powershell
git switch main
git pull origin main
git switch -c feat/nombre-del-modulo
```

Después de hacer y probar tus cambios:

```powershell
git add .
git commit -m "Agregar avances de mi modulo"
git push -u origin feat/nombre-del-modulo
```

En GitHub, crea un **Pull Request** desde tu rama hacia `main` para revisar e integrar el trabajo. Sustituye `nombre-del-modulo` por un nombre descriptivo de la actualización.

> **No ejecutes `git init` dentro de la copia clonada**, porque ya es un repositorio Git. Tampoco subas `node_modules`, credenciales ni contraseñas.

## Versiones y roadmap

CinePass utiliza versiones con nombre. La versión de cierre académico y base del desarrollo personal es **v1.0.0 — Estreno oficial**. Cada versión hasta v0.7.0 representa la integración de una pantalla; las versiones v0.3.0 y v0.4.0 se publicaron juntas. Las versiones v0.8.0 y v0.9.0 incorporaron la API y las reservaciones; v1.0.0 añade el despliegue persistente y el cierre.

| Versión | Nombre | Alcance | Estado |
| --- | --- | --- | --- |
| v0.1.0 | Encendido de cabina | Inicio y estructura base | Publicada |
| v0.2.0 | Primera proyección | Cartelera | Publicada |
| v0.3.0 | Reserva confirmada | Confirmación DEMO | Publicada |
| v0.4.0 | Boleto en mano | Mis boletos DEMO | Publicada |
| v0.5.0 | Elige tu función | Detalle | Publicada |
| v0.6.0 | Tu asiento | Selección de asientos | Publicada |
| v0.7.0 | Tras bambalinas | Administración (interfaz) | Publicada |
| v0.8.0 | Sistema conectado | API REST y CRUD administrativo | Publicada |
| v0.9.0 | Reservación conectada | Reservaciones, boletos, cuentas y catálogo real | Publicada |
| v1.0.0 | Estreno oficial | Persistencia, pruebas y entrega | Versión de entrega |

- 🗺️ [Roadmap visual interactivo](https://cinepass-zeta.vercel.app/roadmap.html) — etapas, filtros y responsables.
- 📝 [ROADMAP.md](public/docs/ROADMAP.md) — documento editable que alimenta la visualización e incluye el control completo de la rúbrica.
- 🎞️ [Ver la demostración conceptual en la web](https://cinepass-zeta.vercel.app/demo.html) — reproductor y enlace alternativo de descarga.

La versión se muestra en las páginas mediante `public/data/version.json`. Cuando se publique una actualización, hay que cambiar ese archivo, `package.json`, `package-lock.json`, los indicadores HTML, el nombre de versión aquí y la etapa correspondiente del roadmap.


### Desarrollo personal

| Versión | Nombre | Enfoque |
| --- | --- | --- |
| v1.1.0 | Nueva identidad | Identidad visual y experiencia |
| v1.2.0 | A tu manera | Personalización |
| v1.3.0 | Nuevos cimientos | Arquitectura y persistencia |
| v1.4.0 | Tu entrada inteligente | Boletos verificables |
| v1.5.0 | Control de cabina | Administración avanzada |
| v1.6.0 | Juntos al cine | Reservaciones grupales |
| v1.7.0 | Más que una película | Servicios complementarios |
| v1.8.0 | Cine en tu bolsillo | PWA y CinePass Assistant |
| v1.9.0 | Nuevos horizontes | Múltiples cines y CinePass Connect |
| v2.0.0 | La gran función | Consolidación del ecosistema |

Las versiones futuras son propuestas sujetas a revisión técnica.

Consulta el [CHANGELOG](CHANGELOG.md) para conocer los cambios realizados y el [ROADMAP](public/docs/ROADMAP.md) para consultar la planificación.

## Material de referencia histórico

Los siguientes materiales ayudan a organizar el trabajo y visualizar el resultado esperado:

- 📄 **[Guía de trabajo en equipo (PDF)](docs/Guia_Equipo_CinePass.pdf):** documento histórico de planificación inicial (noviembre de 2026); conserva la rúbrica. Consulta la [guía actualizada de cierre](docs/CIERRE_V1.0.0.md) para el estado vigente.
- 🎬 **[Demostración conceptual de CinePass (MP4)](https://github.com/RobDev512/CinePass/releases/tag/demo-conceptual-v1):** video conceptual que ilustra cómo se espera que funcione la aplicación completa.

> **Nota:** el video conceptual no sustituye el video de demostración funcional de 12 a 15 minutos con participación de todos los integrantes, exigido para la entrega.

## Estado actual

- **Inicio y Cartelera (Robert):** ocho películas reales, carteles externos, búsqueda y filtros.
- **Detalle y Asientos (Lance, integración de Robert):** fichas, tráileres integrados, funciones y disponibilidad por API, selección múltiple y cálculo del importe.
- **Confirmación y Mis boletos (Iván Vladimir, integración de Robert):** validaciones, creación y consulta de reservas propias con cuenta, folio y QR demostrativo.
- **Administración (Jorge, integración de Robert):** CRUD de películas, salas y funciones; consulta y cancelación de reservas con rol administrador.
- **Backend e integración (Robert):** API REST, validación de precios y ocupación, rechazo de duplicados, registro, login, cookies y permisos. Datos en memoria local o Blob privado en Vercel; sesiones locales o firmadas según el entorno.
- **Cuenta:** pantalla de acceso y registro adicional a los siete módulos originales.

La rúbrica de la entrega académica contempló las siete pantallas funcionales (la rúbrica exige cinco o más), HTML semántico, CSS consistente, navegación, JavaScript/DOM y fetch, formularios validados, API REST GET/POST/PUT/DELETE, CRUD desde la interfaz (persistencia en JSON privado en Vercel, comprobada en Preview), colaboración en GitHub y video funcional de 12 a 15 minutos. La lista de control de los diez criterios y sus 100 puntos se encuentra en [ROADMAP.md](public/docs/ROADMAP.md).

### Aplicación en línea

- **Aplicación conectada (Vercel):** https://cinepass-zeta.vercel.app/ — rama de producción `main`.
- **Demostración estática (GitHub Pages):** https://robdev512.github.io/CinePass/ — modo DEMO, sin cuentas ni reservaciones de servidor.

Los despliegues Preview tienen su propia URL y sus propios datos.


## Mejoras adicionales

Los recursos opcionales se organizan en subcarpetas extras.
Actualmente, public/css/extras/asientos-extras.css contiene
la iluminación cinematográfica decorativa de la sala.

Estas mejoras no sustituyen los requisitos de la rúbrica.
El funcionamiento base no depende de ellas.


### Extras de Administración

- public/css/extras/admin-extras.css
- public/img/extras/admin/

Ilustraciones cinematográficas e iconos decorativos independientes
del funcionamiento base del panel administrativo.



## API REST y pruebas

| Recurso | Ruta |
| --- | --- |
| Estado del servidor | /api/salud |
| Películas | /api/peliculas |
| Salas | /api/salas |
| Funciones | /api/funciones |
| Usuarios | /api/usuarios |
| Reservaciones | /api/reservaciones |

Los tres recursos administrativos permiten operaciones GET, POST,
PUT y DELETE mediante Express; las escrituras requieren rol administrador. Las reservaciones se crean, consultan y cancelan; no se eliminan físicamente. Consulta los contratos en [RESERVACIONES_API.md](docs/RESERVACIONES_API.md).

### Pruebas automatizadas

Ejecutar desde la raíz del proyecto:

    npm test

La suite contiene 16 pruebas, incluidas cuatro de almacenamiento simulado. Ejecuta también `npm audit --omit=dev`. También puede ejecutarse con `node --test`.

### Postman

Importar postman/CinePass.postman_collection.json.

La colección contiene 26 peticiones en seis carpetas. La variable de colección `baseUrl` apunta por defecto a `http://localhost:3000`; para probar Vercel, cambia su valor por la URL HTTPS del despliegue sin barra final. Inicia sesión con el rol requerido y conserva la cookie en Postman; no uses Runner ni exportes credenciales.
Los identificadores se introducen manualmente, siguiendo la metodología
de Filmoteca de la Unidad 5.

## Despliegue en Vercel

1. Importa el repositorio de GitHub en Vercel y selecciona Express como framework (la configuración `vercel.json` lo declara). Mantén la raíz del repositorio y los valores predeterminados de compilación y salida; no selecciones `public/` como raíz del proyecto.
2. Configura las variables `CINEPASS_ADMIN_EMAIL`, `CINEPASS_ADMIN_PASSWORD` y `CINEPASS_SESSION_SECRET` desde el panel de Vercel para Preview y Production. Usa una contraseña distinta y fuerte para el despliegue público, no la de desarrollo local. Nunca incluyas secretos en Git, Postman exportado o capturas.
   Genera un secreto independiente de 32 bytes (`node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`) y guarda los 64 caracteres hexadecimales en `CINEPASS_SESSION_SECRET`. El mismo secreto debe estar disponible en todas las instancias del entorno. No lo compartas.
   Conecta el almacén privado `cinepass-storage` con el token `BLOB_READ_WRITE_TOKEN` para Preview y Production. Mantén disponibles las variables de sistema `VERCEL` y `VERCEL_ENV`. No descargues el token al entorno local si quieres usar la memoria.
3. Conserva `main` como rama de producción. Prueba cada rama de actualización mediante un Preview, sin fusionar hasta verificar el funcionamiento.
4. Abre la URL HTTPS del Preview y comprueba Inicio, Cartelera, `/api/salud`, `/api/peliculas` y `/api/funciones`. Después verifica cuentas, reservaciones y CRUD desde la interfaz y Postman. Si el Preview requiere autenticación de Vercel, utiliza el acceso autorizado del proyecto; no publiques credenciales de acceso.
5. Fusiona el Pull Request a `main` cuando las verificaciones de Preview estén completas. Comprueba Production con sus propios datos y publica la Release correspondiente cuando se trate de una nueva versión.

El punto de entrada es `src/server.js`, que exporta Express. Vercel sirve los recursos de `public/` mediante su infraestructura estática; Express conserva `express.static` para el entorno local. No se requiere una base de datos externa para el alcance de demostración seleccionado por el equipo.

Documentación oficial: https://vercel.com/docs/frameworks/backend/express

### Limitaciones actuales

- Localmente las modificaciones se pierden al reiniciar Express. En Vercel, `cinepass/preview/datos.json` y `cinepass/production/datos.json` contienen estados independientes de películas, salas, funciones, usuarios y reservaciones. Se inicializan automáticamente; los datos perdidos del sistema anterior no se recuperan. Es una separación lógica de rutas dentro del mismo almacén, no de permisos.
- Las lecturas privadas omiten la caché de Blob y las escrituras usan ETag (`ifMatch`) para detectar cambios concurrentes. Se reintenta hasta tres veces ante conflictos de versión; si persisten se responde 409, y 503 si el almacenamiento falla; no se confirma una escritura antes de guardarla ni se vuelve silenciosamente a memoria. Si hay un fallo de red después de confirmar la escritura en el proveedor, consulta el estado antes de repetir.
- `sessionStorage` se utiliza para el flujo temporal del navegador y la demostración estática, no como fuente de reservas del servidor. El nombre y correo de las cuentas de prueba y sus hashes se almacenan en el archivo privado; no usar datos personales reales.
- El JSON completo se lee y reescribe cuando corresponde. Diseño de demostración, limitado a 2 MiB por archivo y a las cuotas de Blob. Las funciones iniciales se crean una sola vez; administra nuevas fechas desde el panel al vencer la programación.
- Las sesiones firmadas caducan en una hora; cerrar sesión elimina la cookie del navegador, pero una copia robada podría seguir siendo válida en otra instancia hasta caducar. La revocación es local. Cambiar el secreto invalida todas las cookies firmadas; vuelve a desplegar si lo cambias. En desarrollo sin secreto se conserva la sesión local de ocho horas.
- Hay autenticación y roles de demostración; no hay pagos reales, recuperación de contraseña ni verificación de correo.
- GitHub Pages conserva una vista estática de demostración.
- Persistencia verificada en Preview: los boletos se consultaron inmediatamente y se conservaron tras un redespliegue (comprobación manual del equipo). Production se valida de forma independiente. Consulta [ALMACENAMIENTO.md](docs/ALMACENAMIENTO.md).


## Documentación técnica e histórica

- [Cierre v1.0.0 y rúbrica](docs/CIERRE_V1.0.0.md): evidencias, pruebas y publicación.
- [Manual de usuario](docs/MANUAL_USUARIO.md): recorridos del cliente y administrador.
- [Arquitectura y correspondencia con el temario](docs/ARQUITECTURA.md): componentes y límites.
- [Almacenamiento](docs/ALMACENAMIENTO.md) y [API de cuentas y reservaciones](docs/RESERVACIONES_API.md).
- [Historial de versiones](public/docs/ROADMAP.md) y [cierre histórico v0.9.0](docs/CIERRE_V0.9.0.md).

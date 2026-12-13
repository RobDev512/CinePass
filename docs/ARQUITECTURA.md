# CinePass v1.0.0 — Arquitectura y temario

Proyecto integrador de Programación Web, AEB-1055 · Equipo 5, Los HTTPepes.

## Estructura

```text
public/                 HTML, CSS, JavaScript, imágenes y versión
  js/                   DOM, fetch, cuentas, catálogo y reservaciones
  css/extras/           mejoras visuales opcionales
src/server.js           entrada de Express y archivos estáticos
src/rutas/              contratos HTTP, roles y validaciones
src/datos/              modelos, reglas de negocio y datos iniciales
src/almacenamiento/     estado, transacciones y adaptador de Blob
postman/                colección de 26 peticiones
tests/                 pruebas de Node.js (16 casos)
docs/                   manuales, guía original y cierre
```

El navegador solicita datos JSON mediante `fetch`. Express valida permisos, entradas y relaciones, ejecuta las operaciones del modelo y devuelve códigos HTTP. En modo local, los modelos conservan sus datos en memoria. En Vercel, el adaptador lee el estado privado sin caché, ejecuta la operación y confirma escrituras con ETag; ante conflictos explícitos reintenta con un estado nuevo. La respuesta de éxito se entrega después de guardar. Las reservas confirmadas determinan la ocupación; no se almacena una segunda tabla de asientos. La cookie firmada identifica la cuenta, y las rutas de datos verifican su existencia y propiedad. La separación de Preview y Production se hace por ruta de archivo, no constituye aislamiento de credenciales del almacén.

## Correspondencia con el programa oficial

Fuente: TecNM, *Programación Web*, clave AEB-1055, mayo de 2016, apartados 4 y 6, pp. 3–4 del programa facilitado en la materia. La siguiente tabla documenta aplicaciones del temario, no afirma que todos sus subtemas se implementen.

| Tema del programa | Aplicación en CinePass | Evidencia |
|---|---|---|
| 1. Introducción a las aplicaciones web | Arquitectura cliente-servidor, tecnologías y planificación por módulos | README, guía inicial, roadmap, Express |
| 2. HTML, XML y CSS | Documentos HTML, formularios, tablas, imágenes, selectores, modelo de caja y diseño adaptable | `public/*.html`, `public/css/` |
| 3. Programación del lado del cliente | JavaScript, estructuras de control, objetos, eventos, DOM y peticiones asíncronas | `public/js/` |
| 4. Programación del lado del servidor | Express, tratamiento de formularios, estructuras de control, objetos y acceso a datos | `src/rutas/`, `src/datos/`, `src/almacenamiento/` |
| 5. Cómputo en la nube y servicios | Vercel, almacenamiento privado, servicios REST, JSON, control de roles y separación de entornos | `vercel.json`, `postman/`, `docs/ALMACENAMIENTO.md` |

No se exige que un proyecto demuestre por sí solo cada subtema: no se utiliza XML como formato de intercambio ni un framework de cliente; se usa JavaScript sin framework. No se incorpora un motor SQL ni NoSQL. El diseño modular separa responsabilidades, sin afirmar que se implementa un patrón formal específico. La calificación depende de las evidencias y de la rúbrica del profesor.

## Límites y seguridad

Aplicación de demostración, sin pagos reales, recuperación de contraseña ni validación de correo. Usa cuentas ficticias. No publicar archivos JSON de usuarios, claves, cookies ni capturas con credenciales. El almacenamiento compartido tiene límites de cuota y 2 MiB por archivo. La revocación de sesiones copiadas y los límites de frecuencia no se sincronizan globalmente. Las funciones iniciales caducan: deben programarse nuevas fechas en Administración. Véase [ALMACENAMIENTO.md](ALMACENAMIENTO.md) y [RESERVACIONES_API.md](RESERVACIONES_API.md).
